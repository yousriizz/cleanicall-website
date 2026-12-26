import type { Metadata } from 'next';
import Image from 'next/image';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { Icon } from '@/components/ui/Icon';
import { contact, serviceQuoteUrl } from '@/lib/contact';
import { ContactActions } from './ContactActions';
import './carte.css';

export const metadata: Metadata = {
  title: 'Carte de visite | Cleanic’All',
  description: 'Les coordonnées et l’offre professionnelle de Cleanic’All en Île-de-France.',
};

const whatsapp = serviceQuoteUrl('un nettoyage professionnel en Île-de-France');
const instagram = 'https://www.instagram.com/cleanic.all1/';
const phone = '+33 7 49 81 60 82';

const contacts = [
  { label: 'Téléphone', value: phone, href: contact.telephone, icon: 'phone' },
  { label: 'WhatsApp', value: phone, href: whatsapp, icon: 'whatsapp' },
  { label: 'Mail', value: contact.email, href: `mailto:${contact.email}`, icon: 'mail' },
  { label: 'Site web', value: 'cleanicall.com', href: 'https://cleanicall.com', icon: 'web' },
  { label: 'Instagram', value: '@cleanic.all1', href: instagram, icon: 'instagram' },
] as const;

const services = ['Fin de chantier', 'Bureaux et locaux', 'Hôtels', 'Conciergeries', 'Syndics', 'Textile mobilier'];

const departments = [
  ['75', 'Paris'], ['77', 'Seine-et-Marne'], ['78', 'Yvelines'], ['91', 'Essonne'],
  ['92', 'Hauts-de-Seine'], ['93', 'Seine-Saint-Denis'], ['94', 'Val-de-Marne'], ['95', 'Val-d’Oise'],
];

function ContactIcon({ name }: { name: typeof contacts[number]['icon'] }) {
  if (name === 'whatsapp') return <Icon name="whatsapp" />;
  const paths = {
    phone: <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" fill="currentColor" stroke="none" />,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,
    web: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></>,
    instagram: <><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></>,
  };
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export default function BusinessCardPage() {
  return (
    <main className="business-card-page">
      <article className="business-card" aria-labelledby="card-title">
        <header className="card-header">
          <Image src="/images/brand/cleanicall-official.png" alt="Cleanic’All" width={980} height={360} sizes="136px" />
          <span className="card-region">Île-de-France</span><ThemeToggle />
        </header>
        <section className="card-section card-hero">
          <h1 id="card-title">Le soin de vos espaces, <span>au rythme de votre activité.</span></h1>
          <p>Nettoyage de fin de chantier, de locaux et de textiles pour les professionnels d’Île-de-France. Ponctuel ou récurrent.</p>
          <Image className="card-illustration" src="/images/carte/immeuble.svg" alt="Coupe d’un immeuble avec chantier, bureau, parties communes, chambre d’hôtel, salon et logement de location." width={420} height={300} unoptimized />
          <div className="card-cta">
            <a className="action-primary" href={whatsapp}><ContactIcon name="whatsapp" />Devis WhatsApp</a>
            <a className="action-primary action-quote" href={contact.telephone}><ContactIcon name="phone" />Appeler</a>
          </div>
        </section>

        <section className="card-section" aria-labelledby="card-contact">
          <p className="card-label">Contact</p>
          <h2 id="card-contact">Parlons de votre projet.</h2>
          <div className="card-contacts">
            {contacts.map(item => (
              <a key={item.label} href={item.href}>
                <span className="card-contact-icon"><ContactIcon name={item.icon} /></span>
                <span><span className="card-contact-label">{item.label}</span><strong>{item.value}</strong></span>
                <span className="card-link-arrow" aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
          <ContactActions />
        </section>

        <section className="card-section" aria-labelledby="card-services">
          <p className="card-label">Prestations</p>
          <h2 id="card-services">Pour les pros, du chantier aux locaux.</h2>
          <ul className="card-services">{services.map(service => <li key={service}>{service}</li>)}</ul>
          <p className="card-note">Périmètre des prestations à confirmer au devis.</p>
        </section>

        <section className="card-section card-coverage" aria-labelledby="card-coverage-title">
          <p className="card-label">Zone d’intervention</p>
          <h2 id="card-coverage-title">L’Île-de-France, département par département.</h2>
          <Image className="card-map" src="/images/carte/ile-de-france.svg" alt="Carte des huit départements d’Île-de-France." width={560} height={439} unoptimized />
          <ul className="card-departments">
            {departments.map(([code, name]) => <li key={code}><b>{code}</b>{name}</li>)}
          </ul>
          <p className="card-note">Confirmez votre commune auprès de Cleanic’All.</p>
        </section>
        <div className="card-signoff"><strong>Cleanic’All</strong><span>Partenaire des professionnels</span></div>
      </article>
    </main>
  );
}
