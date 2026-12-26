import { afterEach, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import ts from 'typescript';
import sharp from 'sharp';

const require = createRequire(import.meta.url);
const { NextRequest } = require('next/server');
const root = path.resolve(import.meta.dirname, '../..');
const loadedFiles = new Map();

function loadSource(file) {
  if (loadedFiles.has(file)) return loadedFiles.get(file).exports;
  const compiled = ts.transpileModule(readFileSync(path.join(root, file), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  const loaded = { exports: {} };
  loadedFiles.set(file, loaded);
  const localRequire = name => {
    if (name === 'server-only') return {};
    if (name.startsWith('@/')) return loadSource('src/' + name.slice(2) + '.ts');
    if (name.startsWith('.')) return loadSource(path.join(path.dirname(file), name + '.ts'));
    return require(name);
  };
  new Function('require', 'module', 'exports', compiled)(localRequire, loaded, loaded.exports);
  return loaded.exports;
}

const { POST } = loadSource('src/app/api/devis/route.ts');
const { readReceipt } = loadSource('src/lib/quote-server.ts');
const testEnv = {
  QUOTE_MODE: 'resend',
  QUOTE_ORIGIN: 'https://cleanicall.test',
  QUOTE_SECRET: 'test-only-unused-outside-the-test-file',
  QUOTE_CLIENT_IP_HEADER: 'x-test-client-ip',
  QUOTE_REDIS_URL: 'https://redis.example.test/',
  QUOTE_REDIS_TOKEN: 'test-only-redis',
  QUOTE_FROM: 'CleanicAll <devis@cleanicall.test>',
  RESEND_API_KEY: 'test-only-resend',
};
const previousEnv = Object.fromEntries(Object.keys(testEnv).map(name => [name, process.env[name]]));
const originalFetch = globalThis.fetch;
const submission = 'ce0dd583-3019-4c80-a54e-a5a32c7f87ab';
const providerUrl = 'https://api.resend.com/emails';

beforeEach(() => {
  Object.assign(process.env, testEnv);
  // Même si un test oublie de configurer son fournisseur, aucun réseau n’est utilisé.
  globalThis.fetch = async () => { throw Error('Réseau bloqué par le test'); };
});
afterEach(() => {
  globalThis.fetch = originalFetch;
  for (const [name, value] of Object.entries(previousEnv)) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
});

function validForm() {
  const form = new FormData();
  for (const [key, value] of Object.entries({
    prestation: 'batiments', profil: 'professionnel', nom: 'Recette interne',
    telephone: '0600000000', ville: '75001', email: 'personne@example.test',
    entreprise: 'Société de test', locaux: 'Bureaux', frequence: 'recurrente',
    information: 'on', submission,
  })) form.set(key, value);
  return form;
}

function request(form = validForm(), headers = {}) {
  return new NextRequest('https://cleanicall.test/api/devis', {
    method: 'POST', body: form,
    headers: { origin: testEnv.QUOTE_ORIGIN, host: 'cleanicall.test', 'x-test-client-ip': '192.0.2.1', ...headers },
  });
}

function providers({ count = 1, send = () => Response.json({ id: 'local-provider-receipt' }) } = {}) {
  const sent = [];
  let rateCalls = 0;
  globalThis.fetch = async (url, options) => {
    assert.equal(options.redirect, 'error');
    if (String(url) === testEnv.QUOTE_REDIS_URL) {
      rateCalls++;
      assert.equal(options.headers.Authorization, 'Bearer test-only-redis');
      const command = JSON.parse(options.body);
      assert.equal(command[0], 'EVAL');
      assert.equal(command[2], 1);
      assert.match(command[3], /^quote:[a-f0-9]{64}$/);
      assert.equal(command[4], 600);
      return Response.json({ result: count });
    }
    assert.equal(String(url), providerUrl);
    assert.equal(options.headers.Authorization, 'Bearer test-only-resend');
    sent.push({ key: options.headers['Idempotency-Key'], body: JSON.parse(options.body) });
    return send();
  };
  return { sent, rateCalls: () => rateCalls };
}

test('Acceptation Resend et pièce jointe recodée vers le destinataire officiel', async () => {
  const mock = providers();
  const form = validForm();
  const photo = await sharp({ create: { width: 1800, height: 900, channels: 3, background: '#315fae' } })
    .withMetadata({ orientation: 1 }).jpeg().toBuffer();
  form.append('photos', new File([photo], 'nom-prive.jpeg', { type: 'image/jpeg' }));
  const response = await POST(request(form));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { redirect: '/merci' });
  assert.equal(mock.sent.length, 1);
  const [{ key, body }] = mock.sent;
  assert.equal(key, 'cleanicall-quote/' + submission);
  assert.deepEqual(body.to, ['contact@cleanicall.com']);
  assert.equal(body.from, testEnv.QUOTE_FROM);
  assert.match(body.text, /Société de test[\s\S]*récurrente/);
  assert.equal(body.attachments[0].filename, 'photo-1.webp');
  const actual = await sharp(Buffer.from(body.attachments[0].content, 'base64')).metadata();
  assert.equal(actual.format, 'webp');
  assert.equal(actual.width, 1600);
  assert.equal(actual.exif, undefined);
  const receipt = response.cookies.get('cleanicall-quote');
  assert.equal(readReceipt(receipt.value), 'sent');
  const cookie = response.headers.get('set-cookie');
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /Secure/i);
  assert.match(cookie, /Path=\/merci/i);
  assert.equal(response.headers.get('cache-control'), 'no-store');
});

test('Fournisseur refusé, réponse vide ou panne — aucun reçu ni succès', async () => {
  for (const send of [
    () => Response.json({ message: 'Détail privé fournisseur' }, { status: 429 }),
    () => Response.json({ id: '' }),
    () => new Response('format inattendu'),
    () => { throw new DOMException('timeout', 'TimeoutError'); },
  ]) {
    providers({ send });
    const response = await POST(request());
    assert.equal(response.status, 502);
    assert.equal(response.headers.get('set-cookie'), null);
    const body = await response.json();
    assert.equal(body.redirect, undefined);
    assert.ok(!body.message.includes('Détail privé'));
  }
});

test('Nouvelle tentative après un délai réseau — même clé et même contenu', async () => {
  let calls = 0;
  const mock = providers({ send: () => {
    if (++calls === 1) throw Error('Réponse perdue');
    return Response.json({ id: 'same-local-receipt' });
  } });
  assert.equal((await POST(request())).status, 502);
  assert.equal((await POST(request())).status, 200);
  assert.equal(mock.sent.length, 2);
  assert.deepEqual(mock.sent[0], mock.sent[1]);
});

test('Garde-fous de configuration, origine, IP et quota', async () => {
  const mock = providers({ count: 9 });
  assert.equal((await POST(request(validForm(), { origin: 'https://elsewhere.test' }))).status, 403);
  assert.equal((await POST(request(validForm(), { 'x-test-client-ip': '192.0.2.1, 192.0.2.2' }))).status, 503);
  assert.equal(mock.rateCalls(), 0);
  const blocked = await POST(request());
  assert.equal(blocked.status, 429);
  assert.equal(blocked.headers.get('retry-after'), '600');
  delete process.env.RESEND_API_KEY;
  assert.equal((await POST(request())).status, 503);
  assert.equal(mock.sent.length, 0);
});

test('Redis indisponible — envoi fermé', async () => {
  globalThis.fetch = async url => {
    assert.equal(String(url), testEnv.QUOTE_REDIS_URL);
    return Response.json({ error: 'À ne pas exposer' }, { status: 503 });
  };
  const response = await POST(request());
  assert.equal(response.status, 503);
  assert.equal(response.headers.get('set-cookie'), null);
});

test('Validation, honeypot, identifiant et fichiers invalides bloquent l’envoi', async () => {
  const mock = providers();
  const incomplete = validForm();
  incomplete.delete('nom');
  assert.equal((await POST(request(incomplete))).status, 422);
  const spam = validForm();
  spam.set('site', 'champ leurre rempli');
  assert.equal((await POST(request(spam))).status, 400);
  const invalidId = validForm();
  invalidId.set('submission', '-'.repeat(36));
  assert.equal((await POST(request(invalidId))).status, 400);
  const corrupt = validForm();
  corrupt.append('photos', new File(['fichier invalide'], 'faux.jpeg', { type: 'image/jpeg' }));
  assert.equal((await POST(request(corrupt))).status, 422);
  const oversize = validForm();
  oversize.append('photos', new File([Buffer.alloc(1024 * 1024 + 1)], 'grand.webp', { type: 'image/webp' }));
  assert.equal((await POST(request(oversize))).status, 422);
  assert.equal((await POST(request(validForm(), { 'content-length': '9999999' }))).status, 413);
  assert.equal(mock.sent.length, 0);
});

test('Mode test limité à la boucle locale et marqué comme tel', async () => {
  process.env.QUOTE_MODE = 'test';
  const mock = providers();
  assert.equal((await POST(request())).status, 503);
  const local = new NextRequest('http://127.0.0.1:3100/api/devis', {
    method: 'POST', body: validForm(),
    headers: { origin: 'http://127.0.0.1:3100', host: '127.0.0.1:3100' },
  });
  const result = await POST(local);
  assert.equal(result.status, 200);
  assert.equal(readReceipt(result.cookies.get('cleanicall-quote').value), 'test');
  assert.equal(mock.sent.length, 0);
  assert.equal(mock.rateCalls(), 0);
});
