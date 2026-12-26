import { afterEach, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const root = path.resolve(import.meta.dirname, '../..');
const initialFetch = globalThis.fetch;
const initialKey = process.env.GOOGLE_PLACES_API_KEY;
const initialId = process.env.GOOGLE_PLACE_ID;
const initialLimit = process.env.GOOGLE_PLACES_MAX_REQUESTS_PER_MINUTE;

function loadSource(file) {
  const source = readFileSync(path.join(root, file), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const loaded = { exports: {} };
  const localRequire = name => {
    if (name === 'server-only') return {};
    if (name === './contact') return loadSource('src/lib/contact.ts');
    if (name === 'next/image') return { __esModule: true, default: (props) => React.createElement('img', { src: props.src, alt: props.alt, width: props.width, height: props.height, loading: props.loading }) };
    return require(name);
  };
  new Function('require', 'module', 'exports', compiled)(localRequire, loaded, loaded.exports);
  return loaded.exports;
}

let getVerifiedGoogleReviews;
const { ReviewCloud } = loadSource('src/components/home/trust/ReviewCloud.tsx');

// Réponses synthétiques confinées aux tests, jamais importées par l’application.
function payload() {
  return {
    id: 'TEST_ONLY_PLACE_ID',
    displayName: { text: 'Cleanic’All' },
    internationalPhoneNumber: '+33 7 49 81 60 82',
    websiteUri: 'https://cleanicall.com/',
    rating: 4.2,
    userRatingCount: 123,
    googleMapsUri: 'https://maps.google.com/?cid=123',
    attributions: [{ provider: 'Fournisseur de test', providerUri: 'https://example.test/attribution' }],
    reviews: [{
      name: 'places/TEST_ONLY_PLACE_ID/reviews/test',
      rating: 4,
      text: { text: 'Traduction synthétique réservée aux tests.', languageCode: 'fr' },
      originalText: { text: 'Original synthetic text — tests only.', languageCode: 'en' },
      authorAttribution: { displayName: 'Auteur de test', uri: 'https://www.google.com/maps/contrib/test', photoUri: 'https://lh3.googleusercontent.com/test' },
      publishTime: '2026-12-01T10:00:00Z',
      visitDate: { year: 2026, month: 11 },
      googleMapsUri: 'https://www.google.com/maps/reviews/test',
    }],
  };
}

function mock(data = payload(), status = 200) {
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url: String(url), options });
    return new Response(JSON.stringify(data), { status });
  };
  return calls;
}

beforeEach(() => {
  ({ getVerifiedGoogleReviews } = loadSource('src/lib/google-reviews.ts'));
  delete process.env.GOOGLE_PLACES_MAX_REQUESTS_PER_MINUTE;
  process.env.GOOGLE_PLACES_API_KEY = 'test-only-secret';
  process.env.GOOGLE_PLACE_ID = 'TEST_ONLY_PLACE_ID';
});
afterEach(() => {
  globalThis.fetch = initialFetch;
  for (const [name, value] of [['GOOGLE_PLACES_API_KEY', initialKey], ['GOOGLE_PLACE_ID', initialId], ['GOOGLE_PLACES_MAX_REQUESTS_PER_MINUTE', initialLimit]]) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
});

test('Configuration absente — aucun appel', async () => {
  const calls = mock();
  delete process.env.GOOGLE_PLACES_API_KEY;
  assert.equal(await getVerifiedGoogleReviews(), null);
  process.env.GOOGLE_PLACES_API_KEY = 'test-only-secret';
  delete process.env.GOOGLE_PLACE_ID;
  assert.equal(await getVerifiedGoogleReviews(), null);
  assert.equal(calls.length, 0);
});

test('Identifiant invalide — aucune requête', async () => {
  const calls = mock();
  process.env.GOOGLE_PLACE_ID = '../autre?key=secret';
  assert.equal(await getVerifiedGoogleReviews(), null);
  assert.equal(calls.length, 0);
});

test('Requête serveur française, masque complet et absence de cache persistant', async () => {
  const calls = mock();
  const result = await getVerifiedGoogleReviews();
  const { url, options } = calls[0];
  assert.equal(calls.length, 1);
  assert.equal(new URL(url).hostname, 'places.googleapis.com');
  assert.equal(new URL(url).pathname, '/v1/places/TEST_ONLY_PLACE_ID');
  assert.equal(new URL(url).searchParams.get('languageCode'), 'fr');
  assert.equal(new URL(url).searchParams.get('regionCode'), 'FR');
  assert.equal(options.cache, 'no-store');
  assert.equal(options.headers['X-Goog-Api-Key'], 'test-only-secret');
  for (const field of ['id', 'rating', 'userRatingCount', 'googleMapsUri', 'attributions', 'reviews']) {
    assert.ok(options.headers['X-Goog-FieldMask'].split(',').includes(field));
  }
  assert.ok(options.signal instanceof AbortSignal);
  assert.ok(!url.includes('test-only-secret'));
  assert.ok(!JSON.stringify(result).includes('test-only-secret'));
});

test('Notes, nombre global, auteur, texte original et ordre préservés', async () => {
  const data = payload();
  data.reviews.push({ ...data.reviews[0], name: 'places/TEST_ONLY_PLACE_ID/reviews/second', rating: 2 });
  mock(data);
  const result = await getVerifiedGoogleReviews();
  assert.equal(result.rating, data.rating);
  assert.equal(result.count, 123);
  assert.deepEqual(result.reviews.map(r => r.rating), [4, 2]);
  assert.equal(result.reviews[0].author.displayName, data.reviews[0].authorAttribution.displayName);
  assert.equal(result.reviews[0].text, data.reviews[0].originalText.text);
  assert.equal(result.reviews[0].languageCode, 'en');
  assert.deepEqual(result.reviews[0].visitDate, { year: 2026, month: 11 });
});

test('Liens d’attribution et d’avis conservés', async () => {
  mock();
  const result = await getVerifiedGoogleReviews();
  assert.equal(result.attributions[0].uri, 'https://example.test/attribution');
  assert.equal(result.reviews[0].googleMapsUri, 'https://www.google.com/maps/reviews/test');
  assert.equal(result.reviews[0].author.uri, 'https://www.google.com/maps/contrib/test');
  assert.equal(result.reviews[0].author.photoUri, 'https://lh3.googleusercontent.com/test');
});

test('Visite française affichée distinctement de la publication, sans jour inventé', async () => {
  mock();
  const result = await getVerifiedGoogleReviews();
  const html = renderToStaticMarkup(React.createElement(ReviewCloud, { reviews: result.reviews }));
  assert.match(html, /Visite en/);
  assert.match(html, /datetime="2026-11"/i);
  assert.match(html, /novembre 2026/);
  assert.match(html, /Publié le/);
  assert.match(html, /datetime="2026-12-01T10:00:00Z"/i);
  assert.match(html, /Auteur de test/);
  assert.match(html, /lang="en"/);
  assert.match(html, /Lire sur Google/);
});

test('Visite absente — aucun mois inventé', async () => {
  const data = payload();
  delete data.reviews[0].visitDate;
  mock(data);
  const result = await getVerifiedGoogleReviews();
  assert.equal(result.reviews[0].visitDate, undefined);
  const html = renderToStaticMarkup(React.createElement(ReviewCloud, { reviews: result.reviews }));
  assert.ok(!html.includes('Visite en'));
});

test('Visite fournie mais invalide — carte écartée', async () => {
  const data = payload();
  data.reviews[0].visitDate.month = 13;
  mock(data);
  assert.deepEqual((await getVerifiedGoogleReviews()).reviews, []);
});

test('Absence de texte original — texte Google disponible conservé', async () => {
  const data = payload();
  delete data.reviews[0].originalText;
  mock(data);
  const result = await getVerifiedGoogleReviews();
  assert.equal(result.reviews[0].text, data.reviews[0].text.text);
});

test('Avis sans texte — sa note authentique reste disponible', async () => {
  const data = payload();
  delete data.reviews[0].originalText;
  delete data.reviews[0].text;
  mock(data);
  assert.equal((await getVerifiedGoogleReviews()).reviews[0].text, '');
});

test('Absence de liste — statistiques globales conservées', async () => {
  const data = payload();
  delete data.reviews;
  mock(data);
  const result = await getVerifiedGoogleReviews();
  assert.equal(result.count, 123);
  assert.deepEqual(result.reviews, []);
});

test('Statistiques absentes, non valides ou lieu incorrect — état vide', async () => {
  for (const values of [{ rating: null }, { rating: 6 }, { userRatingCount: -1 }, { userRatingCount: 2.5 }, { id: 'OTHER_PLACE' }, { rating: undefined }, { userRatingCount: 0 }]) {
    mock({ ...payload(), ...values });
    assert.equal(await getVerifiedGoogleReviews(), null);
  }
});

test('Auteur ou source manquante et note invalide — aucune carte fabriquée', async () => {
  for (const values of [{ authorAttribution: null }, { googleMapsUri: undefined }, { rating: 0 }, { name: undefined }]) {
    const data = payload();
    Object.assign(data.reviews[0], values);
    mock(data);
    assert.deepEqual((await getVerifiedGoogleReviews()).reviews, []);
  }
});

test('URLs non HTTPS écartées et lien de fiche de secours', async () => {
  const data = payload();
  data.googleMapsUri = 'javascript:alert(1)';
  data.reviews[0].authorAttribution.uri = 'javascript:alert(1)';
  data.reviews[0].authorAttribution.photoUri = 'http://example.test/photo.png';
  mock(data);
  const result = await getVerifiedGoogleReviews();
  assert.ok(result.listingUri.startsWith('https://www.google.com/maps/'));
  assert.equal(result.reviews[0].author.uri, undefined);
  assert.equal(result.reviews[0].author.photoUri, undefined);
});

test('Attribution fournisseur incomplète — retour vide', async () => {
  const data = payload();
  data.attributions[0].providerUri = 'javascript:alert(1)';
  mock(data);
  assert.equal(await getVerifiedGoogleReviews(), null);
});

test('Date de publication invalide — aucune erreur de rendu', async () => {
  const data = payload();
  data.reviews[0].publishTime = 'incorrect';
  mock(data);
  const result = await getVerifiedGoogleReviews();
  assert.equal(result.reviews[0].publishedAt, undefined);
  assert.doesNotThrow(() => renderToStaticMarkup(React.createElement(ReviewCloud, { reviews: result.reviews })));
});

test('Avis dupliqués par la source dédupliqués sans changer le nombre global', async () => {
  const data = payload();
  data.reviews.push(data.reviews[0]);
  mock(data);
  const result = await getVerifiedGoogleReviews();
  assert.equal(result.reviews.length, 1);
  assert.equal(result.count, 123);
  const html = renderToStaticMarkup(React.createElement(ReviewCloud, { reviews: result.reviews }));
  assert.equal((html.match(/class="review-original"/g) ?? []).length, 1);
});

test('Refus, quota dépassé et panne Google — retour vide', async () => {
  for (const status of [400, 403, 404, 429, 500, 503]) {
    mock({ error: { message: 'Erreur synthétique de test' } }, status);
    assert.equal(await getVerifiedGoogleReviews(), null);
  }
});

test('JSON invalide — retour vide', async () => {
  globalThis.fetch = async () => new Response('JSON invalide');
  assert.equal(await getVerifiedGoogleReviews(), null);
});

test('Panne réseau et expiration — retour vide', async () => {
  for (const name of ['TypeError', 'TimeoutError', 'AbortError']) {
    globalThis.fetch = async () => { throw Object.assign(new Error('Test'), { name }); };
    assert.equal(await getVerifiedGoogleReviews(), null);
  }
});

test('Aucune réutilisation persistante entre deux rendus indépendants', async () => {
  const calls = mock();
  await getVerifiedGoogleReviews();
  await getVerifiedGoogleReviews();
  assert.equal(calls.length, 2);
});

test('Le renderer de cartes ne déclenche aucun appel Google', () => {
  const calls = mock();
  renderToStaticMarkup(React.createElement(ReviewCloud, { reviews: [] }));
  renderToStaticMarkup(React.createElement(ReviewCloud, { reviews: [], demonstration: true }));
  assert.equal(calls.length, 0);
});

test('Identifiant présent mais établissement différent — aucune donnée affichée', async () => {
  mock({ ...payload(), displayName: { text: 'Autre société' } });
  assert.equal(await getVerifiedGoogleReviews(), null);
  mock({ ...payload(), internationalPhoneNumber: '+33 1 11 11 11 11', websiteUri: 'https://example.test/' });
  assert.equal(await getVerifiedGoogleReviews(), null);
});

test('Vérification par domaine officiel si le téléphone est absent', async () => {
  mock({ ...payload(), internationalPhoneNumber: undefined });
  assert.equal((await getVerifiedGoogleReviews()).placeId, 'TEST_ONLY_PLACE_ID');
});

test('Budget local épuisé — aucun appel supplémentaire ni ancien avis réaffiché', async () => {
  process.env.GOOGLE_PLACES_MAX_REQUESTS_PER_MINUTE = '1';
  const calls = mock();
  assert.ok(await getVerifiedGoogleReviews());
  assert.equal(await getVerifiedGoogleReviews(), null);
  assert.equal(calls.length, 1);
});

test('Quota dépassé — pause des appels sur le processus', async () => {
  const calls = mock({}, 429);
  assert.equal(await getVerifiedGoogleReviews(), null);
  assert.equal(await getVerifiedGoogleReviews(), null);
  assert.equal(calls.length, 1);
});
