'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from 'react';
import { contact, serviceQuoteUrl } from '@/lib/contact';
import { findService, photoError, photoLimit, photoSourceLimitMb, photoTypes, quoteServices } from '@/lib/quote';
import { prepareQuotePhoto } from './quote-photos';
import { buildingMaintenance, findProfessionalOffer, professionalOffers } from '@/lib/professional-services';

type Photo = { file: File; url: string };
type Errors = Record<string, string>;
const inputs = [
  { name: 'nom', label: 'Nom', autoComplete: 'name', type: 'text', maxLength: 100, required: true },
  { name: 'telephone', label: 'Téléphone', autoComplete: 'tel', type: 'tel', maxLength: 30, required: true },
  { name: 'ville', label: 'Ville ou code postal', autoComplete: 'address-level2', type: 'text', maxLength: 100, required: true },
  { name: 'email', label: 'E-mail', autoComplete: 'email', type: 'email', maxLength: 254, required: false },
] as const;

type Choice = { serviceId?: string; profile?: string; offerId?: string };

// Seule la lecture de l’URL dépend de la navigation. Le formulaire reste pré-rendu.
function QuotePreset({ onSelect }: { onSelect: (choice: Choice) => void }) {
  const query = useSearchParams();
  const serviceId = findService(query.get('prestation'))?.id;
  const offerId = findProfessionalOffer(query.get('offre'))?.id;
  const profile = query.get('profil');
  useEffect(() => {
    if (!serviceId && profile !== 'professionnel' && !offerId) return;
    onSelect({ serviceId, offerId, profile: offerId || profile === 'professionnel' || serviceId === buildingMaintenance.id ? 'professionnel' : 'particulier' });
    if (window.location.hash === '#devis') document.getElementById('devis')?.focus({ preventScroll: true });
  }, [serviceId, profile, offerId, onSelect]);
  return null;
}

function validate(data: FormData) {
  const value = (name: string) => String(data.get(name) ?? '').trim();
  const issues: Errors = {};
  if (!findService(value('prestation'))) issues.prestation = 'Choisissez une prestation.';
  if (value('nom').length < 2) issues.nom = 'Indiquez votre nom (2 caractères minimum).';
  const phone = value('telephone');
  if (!/^[+\d().\s-]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g, ''))) {
    issues.telephone = 'Indiquez un numéro de téléphone de 7 à 15 chiffres.';
  }
  if (value('ville').length < 2) issues.ville = 'Indiquez votre ville ou votre code postal.';
  const email = value('email');
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) issues.email = 'Vérifiez votre adresse e-mail.';
  if (!data.has('information')) issues.information = 'Confirmez avoir lu l’information sur vos données.';
  return issues;
}

const subscribeToHost = () => () => {};
const isLoopback = () => ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
const serverIsLoopback = () => false;

export function QuoteForm({ mode }: { mode: 'test' | 'resend' | undefined }) {
  const router = useRouter();
  const loopback = useSyncExternalStore(subscribeToHost, isLoopback, serverIsLoopback);
  const test = mode === 'test' && loopback;
  const enabled = test || mode === 'resend';
  const [choice, setChoice] = useState<Choice>({});
  const service = findService(choice.serviceId ?? null);
  const audience = choice.profile ?? 'particulier';
  const professional = audience === 'professionnel';
  const offer = professional ? findProfessionalOffer(choice.offerId) : undefined;
  const whatsapp = offer ? serviceQuoteUrl(`l’offre « ${offer.title} »`)
    : service ? serviceQuoteUrl(service.message) : contact.whatsapp;
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [preparing, setPreparing] = useState(false);
  const preparingRef = useRef(false);
  const [photoMessage, setPhotoMessage] = useState('');
  const photoUrls = useRef(new Set<string>());
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const sending = useRef(false);
  const submission = useRef<{ id: string; version: number } | null>(null);
  const version = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const applyChoice = useCallback((next: Choice) => {
    setChoice(next);
    setMessage('');
    setErrors(previous => ({ ...previous, prestation: '', profil: '' }));
    version.current++;
  }, []);

  function choose(next: Choice) {
    applyChoice(next);
    // Un lien de prestation doit pouvoir être réutilisé après un changement manuel.
    const url = new URL(window.location.href);
    if (url.searchParams.has('prestation') || url.searchParams.has('profil') || url.searchParams.has('offre')) {
      url.searchParams.delete('prestation');
      url.searchParams.delete('profil');
      url.searchParams.delete('offre');
      window.history.replaceState(null, '', url);
    }
  }

  useEffect(() => {
    const urls = photoUrls.current;
    return () => urls.forEach(url => URL.revokeObjectURL(url));
  }, []);
  useEffect(() => {
    if (!message) return;
    const form = formRef.current;
    const firstError = form?.querySelector<HTMLElement>('[aria-invalid="true"]');
    (firstError ?? form?.querySelector<HTMLElement>('.quote-summary'))?.focus();
  }, [message, errors]);

  async function addPhotos(files: File[]) {
    if (!files.length || preparingRef.current || sending.current) return;
    preparingRef.current = true;
    setPreparing(true);
    const next = [...photos];
    const issues = new Set<string>();
    for (const original of files) {
      const issue = photoError(original, photoSourceLimitMb);
      if (issue) { issues.add(issue); continue; }
      if (next.length >= photoLimit) { issues.add(`Ajoutez jusqu’à ${photoLimit} photos.`); break; }
      try {
        const file = await prepareQuotePhoto(original);
        const url = URL.createObjectURL(file);
        photoUrls.current.add(url);
        next.push({ file, url });
      } catch {
        issues.add('Impossible de préparer une photo. Réessayez avec un JPEG, PNG ou WebP plus léger.');
      }
    }
    setPhotos(next);
    preparingRef.current = false;
    setPreparing(false);
    setPhotoMessage([...issues].join(' '));
    setErrors(previous => ({ ...previous, photos: '' }));
    version.current++;
  }

  function removePhoto(photo: Photo) {
    URL.revokeObjectURL(photo.url);
    photoUrls.current.delete(photo.url);
    setPhotos(photos.filter(item => item !== photo));
    setPhotoMessage('');
    setMessage('');
    setErrors(previous => ({ ...previous, photos: '' }));
    picker.current?.focus();
    version.current++;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!enabled || preparingRef.current || sending.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const issues = validate(data);
    if (Object.keys(issues).length) {
      setErrors(issues);
      setMessage('Vérifiez les champs indiqués.');
      return;
    }
    for (const photo of photos) data.append('photos', photo.file);
    sending.current = true;
    setPending(true);
    setMessage('');
    setErrors({});
    try {
      if (submission.current?.version !== version.current) {
        submission.current = { id: crypto.randomUUID(), version: version.current };
      }
      data.set('submission', submission.current.id);
      const response = await fetch('/api/devis', { method: 'POST', body: data, signal: AbortSignal.timeout(25000) });
      const result = await response.json();
      if (response.ok && result.redirect === '/merci') {
        // Next conserve la page dans Activity lors du retour en arrière.
        form.reset();
        submission.current = null;
        photoUrls.current.forEach(url => URL.revokeObjectURL(url));
        photoUrls.current.clear();
        setPhotos([]);
        setPhotoMessage('');
        setChoice({});
        router.push('/merci');
        return;
      }
      setErrors(result.fields ?? {});
      setMessage(result.message ?? 'L’envoi n’a pas pu être confirmé. Réessayez ou utilisez WhatsApp.');
    } catch {
      setMessage('L’envoi n’a pas pu être confirmé. Réessayez ou utilisez WhatsApp.');
    } finally {
      sending.current = false;
      setPending(false);
    }
  }

  function fieldError(name: string) {
    return errors[name] ? <span id={`erreur-${name}`} className="quote-error">{errors[name]}</span> : null;
  }

  function fieldState(name: string) {
    return { 'aria-invalid': Boolean(errors[name]), 'aria-describedby': errors[name] ? `erreur-${name}` : undefined };
  }

  if (!enabled) return <div className="quote-form" aria-labelledby="quote-form-title">
    <Suspense fallback={null}><QuotePreset onSelect={applyChoice} /></Suspense>
    <h3 id="quote-form-title" tabIndex={-1}>Votre demande de devis</h3>
    <p className="quote-muted">Le formulaire en ligne est indisponible. Envoyez votre demande et vos photos sur WhatsApp ou contactez-nous par téléphone.</p>
    <div className="quote-whatsapp-actions">
      <a className="action-primary action-quote" href={whatsapp}>Continuer sur WhatsApp</a>
      <a className="quote-phone" href={contact.telephone}>{contact.phone}</a>
    </div>
  </div>;

  return <form ref={formRef} className="quote-form" onSubmit={submit} aria-labelledby="quote-form-title" noValidate
    onChange={event => {
      version.current++;
      setMessage('');
      const target = event.target;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) {
        if (errors[target.name]) setErrors(previous => ({ ...previous, [target.name]: '' }));
      }
    }} action="/api/devis" method="post" encType="multipart/form-data">
    <Suspense fallback={null}><QuotePreset onSelect={applyChoice} /></Suspense>
    <h3 id="quote-form-title" tabIndex={-1}>Votre demande de devis</h3>
    <p className="quote-muted">Les champs suivis d’un astérisque sont obligatoires.</p>
    {test && <p className="quote-test">Mode test local. Utilisez des données fictives. Aucun e-mail ne sera envoyé.</p>}
    {message && <p className="quote-error quote-summary" role="alert" tabIndex={-1}>{message}</p>}
    <fieldset disabled={pending} className="quote-fields" aria-busy={pending}>
      <label className="quote-field">Vous êtes
        <select name="profil" value={audience} onChange={event => choose({ ...choice, profile: event.target.value })} {...fieldState('profil')}>
          <option value="particulier">Particulier</option>
          <option value="professionnel">Professionnel</option>
        </select>
        {fieldError('profil')}
      </label>
      <fieldset className="quote-services" aria-describedby={errors.prestation ? 'erreur-prestation' : undefined}>
        <legend>Prestation souhaitée *</legend>
        <div className="quote-options">
          {quoteServices.map(item => <label key={item.id} className="quote-option">
            <input className="sr-only" type="radio" name="prestation" value={item.id} required checked={service?.id === item.id}
              onChange={() => choose({ ...choice, serviceId: item.id, profile: item.id === buildingMaintenance.id ? 'professionnel' : audience })} {...fieldState('prestation')} />
            <span><Image src={item.image} alt="" width={160} height={88} sizes="160px" /><span>{item.title}</span></span>
          </label>)}
        </div>
        {fieldError('prestation')}
        {service && <p className="quote-muted">{'price' in service ? service.price : 'Sur devis'}</p>}
      </fieldset>
      <div className="quote-grid">
        {inputs.map(input => <label className="quote-field" key={input.name}>
          <span>{input.label}{input.required ? ' *' : ''}</span>
          <input name={input.name} type={input.type} autoComplete={input.autoComplete} required={input.required}
            maxLength={input.maxLength} minLength={input.required ? 2 : undefined} {...fieldState(input.name)} />
          {fieldError(input.name)}
        </label>)}
      </div>
      {professional && <div className="quote-grid">
        <label className="quote-field">Offre professionnelle
          <select name="offre" value={choice.offerId ?? ''} onChange={event => choose({ ...choice, offerId: event.target.value })} {...fieldState('offre')}>
            <option value="">À préciser</option>
            {professionalOffers.map(offer => <option key={offer.id} value={offer.id}>{offer.title}</option>)}
          </select>
          {fieldError('offre')}
        </label>
        <label className="quote-field">Entreprise ou organisation
          <input name="entreprise" autoComplete="organization" maxLength={150} {...fieldState('entreprise')} />
          {fieldError('entreprise')}
        </label>
        <label className="quote-field">Type de locaux
          <input name="locaux" maxLength={150} placeholder="Bureaux, immeuble, commerce…" {...fieldState('locaux')} />
          {fieldError('locaux')}
        </label>
        <label className="quote-field">Fréquence souhaitée
          <select name="frequence" {...fieldState('frequence')}>
            <option value="">À convenir</option>
            <option value="ponctuelle">Ponctuelle</option>
            <option value="recurrente">Récurrente</option>
          </select>
          {fieldError('frequence')}
        </label>
      </div>}
      <label className="quote-field">Description du besoin
        <textarea name="description" rows={3} maxLength={3000} {...fieldState('description')} />
        {fieldError('description')}
      </label>
      <label className="quote-field">Disponibilités
        <input name="disponibilites" maxLength={150} {...fieldState('disponibilites')}
          aria-describedby={errors.disponibilites ? 'disponibilites-note erreur-disponibilites' : 'disponibilites-note'} />
        <span id="disponibilites-note" className="quote-muted font-normal">Durée de référence de 1 h 30, à confirmer selon la prestation. Le créneau sera convenu avec Cleanic’All.</span>
        {fieldError('disponibilites')}
      </label>
      <div className="quote-photos">
        <label htmlFor="quote-photos">Photos de la surface</label>
        <p id="quote-photo-help" className="quote-muted">Jusqu’à {photoLimit} photos JPEG, PNG ou WebP de {photoSourceLimitMb} Mo chacune. Les photos volumineuses sont compressées avant l’envoi. Évitez les visages et documents personnels.</p>
        <div className="quote-picker">
          <input ref={picker} id="quote-photos" type="file" accept={photoTypes.join(',')} multiple aria-labelledby="quote-picker-label"
            aria-invalid={Boolean(errors.photos)}
            aria-describedby={errors.photos ? 'quote-photo-help erreur-photos' : 'quote-photo-help'}
            disabled={preparing} onChange={event => { void addPhotos(Array.from(event.currentTarget.files ?? [])); event.currentTarget.value = ''; }} />
          <span id="quote-picker-label">Ajouter des photos</span>
        </div>
        <p className="quote-error" aria-live="polite">{photoMessage}</p>
        <p className="sr-only" role="status">{photos.length > 0 && `${photos.length} photo${photos.length > 1 ? 's' : ''} sur ${photoLimit}`}</p>
        {fieldError('photos')}
        {photos.length > 0 && <ul className="quote-previews">
          {photos.map(photo => <li key={photo.url}>
            <Image src={photo.url} alt="" width={68} height={54} unoptimized />
            <span>{photo.file.name}</span>
            <button type="button" disabled={preparing} onClick={() => removePhoto(photo)} aria-label={`Supprimer ${photo.file.name}`}>×</button>
          </li>)}
        </ul>}
      </div>
      <div hidden><label>Site web<input name="site" tabIndex={-1} autoComplete="off" /></label></div>
      <p className="quote-muted">Cleanic’All utilise ces informations pour traiter votre demande et vous recontacter. Consultez la <Link href="/confidentialite" target="_blank">notice de confidentialité.<span className="sr-only"> (nouvel onglet)</span></Link></p>
      <label className="quote-consent"><input type="checkbox" name="information" required {...fieldState('information')} /> <span>J’ai lu l’information sur le traitement de mes données. *</span></label>
      {fieldError('information')}
      <button className="action-primary action-quote" type="submit" disabled={pending || preparing}>{pending ? 'Envoi en cours…' : 'Envoyer ma demande'}</button>
    </fieldset>
    <p className="sr-only" role="status">{pending ? 'Envoi de votre demande en cours.' : preparing ? 'Préparation des photos en cours.' : ''}</p>
    <a className="quote-alternative" href={whatsapp}>Continuer sur WhatsApp</a>
  </form>;
}
