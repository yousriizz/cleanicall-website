import Link from 'next/link';
import { servicePages } from '@/lib/service-pages';
import Image from 'next/image';
import { services, type Service } from '@/lib/services';
import { quoteFor } from '@/lib/quote';

function ServiceCard({ service }: { service: Service }) {
  const featured = service.id === 'canapes';
  const sizes = featured
    ? '(max-width: 700px) 92vw, (max-width: 1100px) 90vw, 700px'
    : service.id === 'chantier'
      ? '(max-width: 1100px) 90vw, 395px'
      : '(max-width: 700px) 90vw, (max-width: 1100px) 50vw, 500px';
  return <article className={`service-card service-${service.id}`} aria-labelledby={`service-${service.id}`}>
    <div className="service-image media-reveal">
      <Image src={service.image} alt="" fill sizes={sizes} loading="lazy" />
    </div>
    <div className="service-copy">
      <h3 id={`service-${service.id}`}>
        <Link href={servicePages[service.id]}>{service.title}<span aria-hidden="true"> ↗</span></Link>
      </h3>
      <p>{service.description}</p>
      <div className="service-action">
        <p className="service-price">{service.price}</p>
        <Link className={`action-secondary service-quote${featured ? ' action-quote' : ''}`} href={quoteFor(service)} aria-label={`Demander un devis — ${service.title}`}>Demander un devis</Link>
      </div>
    </div>
  </article>;
}

export function PremiumServices() {
  return <section id="prestations" className="premium-services" aria-labelledby="services-title">
    <div className="section-heading">
      <h2 id="services-title">Des solutions sur mesure<br />pour votre intérieur.</h2>
      <p>Du canapé aux espaces extérieurs, un soin adapté à chaque surface.</p>
    </div>
    <div className="services-grid">{services.map((service) => <ServiceCard key={service.id} service={service} />)}</div>
  </section>;
}
