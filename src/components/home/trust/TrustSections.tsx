import Link from 'next/link';
import Image from 'next/image';
import { contact, serviceQuoteUrl } from '@/lib/contact';
import { GoogleReviews } from './GoogleReviews';
import { InterventionMap } from './InterventionMap';
import { StoryTrack } from './StoryTrack';
import './trust.css';

const steps = [
  { title: 'Envoyez-nous vos photos.', description: 'Quelques photos de la surface à nettoyer et votre commune nous aident à préparer votre devis.' },
  { title: 'Choisissez votre date.', description: 'Une fois le devis validé, convenons ensemble d’un créneau qui vous convient.' },
  { title: 'Profitez du résultat.', description: 'Nous intervenons sur place, avec le matériel adapté à la prestation convenue.' },
];

const audiences = ['Hôtels', 'Conciergeries Airbnb', 'Bureaux', 'Syndics et gestionnaires de biens', 'Entreprises du BTP'];

const storyImages = [
  '/images/appartement/envoyer-photo-sans-personnes.webp',
  '/images/appartement/rendez-vous-sans-personnes.webp',
  '/images/appartement/resultat.webp',
] as const;
const machineSizes = '(min-width: 1280px) 700px, (min-width: 900px) 58vw, 92vw';

function CleaningStory() {
  return (
    <section id="comment-ca-marche" className="trust-story" aria-labelledby="story-title">
      <div className="trust-section">
        <p className="trust-label">Comment ça marche</p>
        <h2 id="story-title">Trois étapes.<br />Un intérieur transformé.</h2>
        <StoryTrack>
          <div className="trust-story-scene">
            <figure className="trust-machine">
              <div className="trust-machine-frame">
                <Image className="trust-shot trust-shot-wide" src={storyImages[0]} alt="" fill sizes={machineSizes} />
                <Image className="trust-shot trust-shot-calendar" src={storyImages[1]} alt="" fill sizes={machineSizes} />
                <Image className="trust-shot trust-shot-result" src={storyImages[2]} alt="" fill sizes={machineSizes} />
              </div>
            </figure>
            <div className="trust-story-narrative">
              <div className="trust-story-progress" aria-hidden="true">
                <span>01</span><span>02</span><span>03</span>
              </div>
              <ol className="trust-story-steps" role="list">
                {steps.map((step, index) => (
                  <li className="trust-story-step" key={step.title}>
                    <div className="trust-story-copy">
                      <span className="trust-step-number" aria-hidden="true">0{index + 1}</span>
                      <h3>{step.title}</h3>
                      <p>{step.description}</p>
                      <figure className="trust-static-shot">
                        <Image src={storyImages[index]} alt="" fill sizes="(min-width: 1280px) 395px, (min-width: 900px) 32vw, 92vw" />
                      </figure>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </StoryTrack>
        <a className="action-primary action-quote trust-story-action" href={contact.whatsapp}>Envoyer mes photos sur WhatsApp</a>
      </div>
    </section>
  );
}

function ProfessionalPartnership() {
  return (
    <section id="partenariats" className="trust-section" aria-labelledby="partnership-title">
      <div className="trust-partnership">
        <div>
          <p className="trust-label">Professionnels</p>
          <h2 id="partnership-title">Entretien de bâtiments.</h2>
          <p>Bureaux, locaux et parties communes. Définissons ensemble les espaces à entretenir, la fréquence et les contraintes d’accès. Périmètre à confirmer au devis.</p>
          <div className="partnership-actions">
            <Link className="action-secondary" href="/professionnels">Découvrir l’offre professionnelle</Link>
            <a className="action-secondary" href={serviceQuoteUrl('un partenariat professionnel en nettoyage')}>Discuter d’un partenariat</a>
          </div>
        </div>
        <ul aria-label="Professionnels concernés">
          {audiences.map(audience => <li key={audience}>{audience}</li>)}
        </ul>
      </div>
    </section>
  );
}

export function TrustSections() {
  return (
    <>
      <GoogleReviews />
      <CleaningStory />
      <InterventionMap />
      <ProfessionalPartnership />
    </>
  );
}
