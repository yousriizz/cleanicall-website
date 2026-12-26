import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Header } from '@/components/layout/Header';
import { serviceQuoteUrl } from '@/lib/contact';
import { buildingMaintenance, professionalQuoteUrl } from '@/lib/professional-services';
import './professionnels.css';

export const metadata: Metadata = {
  title: 'Entretien de bâtiments et nettoyage professionnel | Cleanic’All',
  description: 'Parlons de l’entretien de vos bâtiments, bureaux et espaces professionnels en Île-de-France.',
};

const professionalServices = [
  { title: 'Fin de chantier', description: 'Remise en état après travaux. Précisez les pièces, les surfaces et la date de remise des clés.', image: '/images/appartement/chantier.webp', href: '/?prestation=chantier&profil=professionnel#devis' },
  { title: 'Bureaux et locaux', description: 'Espaces de travail, salles de réunion et accueil. Indiquez les surfaces et les horaires d’accès.', image: '/images/professionnels/bureaux.webp', href: professionalQuoteUrl },
  { title: 'Hôtels', description: 'Chambres et espaces communs. Décrivez les textiles et les espaces concernés par votre demande.', image: '/images/appartement/matelas-sans-personnes.webp', href: professionalQuoteUrl },
  { title: 'Conciergeries', description: 'Entretien des logements et des textiles. Précisez vos besoins et les contraintes entre deux séjours.', image: '/images/appartement/selection-salon.webp', href: professionalQuoteUrl },
  { title: 'Syndics', description: 'Parties communes, halls et couloirs. Indiquez les zones de passage et le nombre d’étages concernés.', image: '/images/professionnels/immeuble.webp', href: professionalQuoteUrl },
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
            <h1 id="pro-title">Entretien de bâtiments.</h1>
            <p>Vous gérez un immeuble ou des bureaux en Île-de-France ? Précisez les espaces à entretenir et le rythme souhaité, ponctuel ou régulier.</p>
            <Link className="action-primary action-quote pro-quote-action" href={professionalQuoteUrl}>Demander un devis professionnel <span aria-hidden="true">↗</span></Link>
          </div>
          <figure className="pro-image pro-hero-image">
            <Image src={buildingMaintenance.image} alt="Façade contemporaine d’un immeuble professionnel." fill sizes="(max-width: 1280px) calc(100vw - 48px), 1230px" fetchPriority="high" loading="eager" />
          </figure>
        </div>
      </section>

      <section className="pro-scope" aria-labelledby="pro-scope-title">
        <div className="pro-width pro-scope-inner">
          <div className="pro-scope-heading">
            <h2 id="pro-scope-title">Quels espaces entretenir ?</h2>
            <p className="pro-copy">Décrivez les espaces à entretenir et les contraintes de votre bâtiment pour obtenir un devis adapté.</p>
          </div>
          <div className="pro-services-grid">
            {professionalServices.map(service => (
              <article className="pro-service-card" key={service.title}>
                <figure className="pro-image pro-service-image media-reveal">
                  <Image src={service.image} alt="" fill sizes="(max-width: 600px) calc(100vw - 40px), (max-width: 900px) 46vw, 400px" />
                </figure>
                <div className="pro-service-copy">
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                  <Link className="pro-service-link" href={service.href} aria-label={`Demander un devis — ${service.title}`}>Demander un devis <span aria-hidden="true">↗</span></Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="pro-contact pro-width" aria-labelledby="pro-contact-title">
        <div className="pro-conversion">
          <div><h2 id="pro-contact-title">Parlons de votre bâtiment.</h2><p>Indiquez la commune et le type de locaux. Vous pouvez joindre des photos des espaces à entretenir et préciser vos disponibilités.</p></div>
          <div className="pro-actions">
            <Link className="action-primary action-quote pro-quote-action" href={professionalQuoteUrl}>Préparer mon devis <span aria-hidden="true">↗</span></Link>
            <a className="action-secondary pro-outline-action" href={serviceQuoteUrl(buildingMaintenance.message)}>Échanger sur WhatsApp</a>
            <Link className="pro-card-link" href="/carte">Notre carte de visite <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </section>
    </main>
  </div>;
}
