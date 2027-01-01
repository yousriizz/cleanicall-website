import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Header } from '@/components/layout/Header';
import { serviceQuoteUrl } from '@/lib/contact';
import { buildingMaintenance, professionalOffers, professionalOfferQuoteUrl } from '@/lib/professional-services';
import './professionnels.css';

export const metadata: Metadata = {
  title: 'Entretien de bâtiments et nettoyage professionnel | Cleanic’All',
  description: 'Parlons de l’entretien de vos bâtiments, bureaux et espaces professionnels en Île-de-France.',
};

const professionalServices = [
  { title: 'Nettoyage de chantier', description: 'Remise en état après travaux. Précisez les pièces, les surfaces et la date de remise des clés.', image: '/images/appartement/chantier.webp', href: '/?prestation=chantier&profil=professionnel#devis' },
  { title: 'Bureaux et locaux', description: 'Espaces de travail, salles de réunion et accueil. Indiquez les surfaces et les horaires d’accès.', image: '/images/professionnels/bureaux.webp', href: '/?profil=professionnel&prestation=batiments#devis' },
  { title: 'Hôtels', description: 'Chambres et espaces communs. Décrivez les textiles et les espaces concernés par votre demande.', image: '/images/appartement/matelas-sans-personnes.webp', href: '/?profil=professionnel&prestation=batiments#devis' },
  { title: 'Conciergeries', description: 'Entretien des logements et des textiles. Précisez vos besoins et les contraintes entre deux séjours.', image: '/images/appartement/selection-salon.webp', href: '/?profil=professionnel&prestation=batiments#devis' },
  { title: 'Syndics', description: 'Parties communes, halls et couloirs. Indiquez les zones de passage et le nombre d’étages concernés.', image: '/images/professionnels/immeuble.webp', href: '/?profil=professionnel&prestation=batiments#devis' },
  { title: 'Textile mobilier', description: 'Assises et mobilier en tissu. Précisez les matières, les quantités et les zones à nettoyer.', image: '/images/appartement/selection-fauteuil.webp', href: '/?profil=professionnel#devis' },
] as const;

export default function ProfessionalsPage() {
  return <div className="cleanicall professionals-page">
    <a className="skip-link" href="#contenu">Aller au contenu</a>
    <Header />
    <main id="contenu" tabIndex={-1}>
      <section className="pro-hero" aria-labelledby="pro-title">
        <div className="pro-width pro-hero-inner">
          <div className="pro-intro">
            <p className="pro-eyebrow">Cleanic’All pour les professionnels</p>
            <h1 id="pro-title">Professionnel ? On s’adapte à vous.</h1>
            <p>Hôtels, bureaux et biens immobiliers en Île-de-France. Décrivez les espaces à nettoyer et le rythme qui convient à votre activité.</p>
            <Link className="action-primary action-quote pro-quote-action" href="/?profil=professionnel#devis">Demander un devis professionnel</Link>
          </div>
          <figure className="pro-image pro-hero-image">
            <Image src={buildingMaintenance.image} alt="Façade contemporaine d’un immeuble professionnel." fill sizes="(max-width: 1280px) calc(100vw - 48px), 1230px" fetchPriority="high" loading="eager" />
          </figure>
        </div>
      </section>

      <section className="pro-scope" aria-labelledby="pro-scope-title">
        <div className="pro-width pro-scope-inner">
          <div className="pro-scope-heading">
            <h2 id="pro-scope-title">Une offre adaptée à votre activité.</h2>
            <p className="pro-copy">Choisissez l’offre qui correspond à vos espaces et précisez vos besoins dans le devis.</p>
          </div>
          <div className="pro-services-grid">
            {professionalOffers.map(offer => (
              <article className="pro-service-card" key={offer.id}>
                <figure className="pro-image pro-service-image media-reveal">
                  <Image src={offer.image} alt="" fill sizes="(max-width: 600px) calc(100vw - 40px), (max-width: 900px) 46vw, 400px" />
                </figure>
                <div className="pro-service-copy">
                  <h3>{offer.title}</h3>
                  <p>{offer.description}</p>
                  <Link className="pro-service-link" href={professionalOfferQuoteUrl(offer)} aria-label={`Demander un devis professionnel — ${offer.title}`}>Demander un devis professionnel</Link>
                </div>
              </article>
            ))}
          </div>
          <div className="pro-terms">
            <h3>Les modalités se définissent avec vous</h3>
            <p>Un devis personnalisé précise les tarifs dégressifs possibles selon la prestation ou le volume, les horaires envisageables et la fréquence, ponctuelle ou récurrente.</p>
          </div>
          <details className="pro-all-services">
            <summary>Voir les six services professionnels</summary>
            <div className="pro-services-grid">
            {professionalServices.map(service => (
              <article className="pro-service-card" key={service.title}>
                <figure className="pro-image pro-service-image media-reveal">
                  <Image src={service.image} alt="" fill sizes="(max-width: 600px) calc(100vw - 40px), (max-width: 900px) 46vw, 400px" />
                </figure>
                <div className="pro-service-copy">
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                  <Link className="pro-service-link" href={service.href} aria-label={`Demander un devis — ${service.title}`}>Demander un devis</Link>
                </div>
              </article>
            ))}
            </div>
          </details>
        </div>
      </section>

      <section className="pro-contact pro-width" aria-labelledby="pro-contact-title">
        <div className="pro-conversion">
          <div><h2 id="pro-contact-title">Parlons de vos locaux.</h2><p>Indiquez la commune et le type de locaux. Vous pouvez joindre des photos des espaces à entretenir et préciser vos disponibilités.</p></div>
          <div className="pro-actions">
            <Link className="action-primary action-quote pro-quote-action" href="/?profil=professionnel#devis">Préparer mon devis</Link>
            <a className="action-secondary pro-outline-action" href={serviceQuoteUrl(buildingMaintenance.message)}>Échanger sur WhatsApp</a>
            <Link className="pro-card-link" href="/carte">Notre carte de visite</Link>
          </div>
        </div>
      </section>
    </main>
  </div>;
}
