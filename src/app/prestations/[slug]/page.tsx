import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Icon } from '@/components/ui/Icon';
import { serviceQuoteUrl } from '@/lib/contact';
import { quoteFor } from '@/lib/quote';
import { servicePages } from '@/lib/service-pages';
import { services } from '@/lib/services';
import { details } from './details';
import './prestation.css';

export function generateStaticParams() {
  return Object.values(servicePages).map(path => ({ slug: path.slice('/prestations/'.length) }));
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = services.find(item => servicePages[item.id] === `/prestations/${slug}`);
  if (!service) notFound();

  const { alt, introduction, outcome, preparation, tips } = details[service.id];

  return (
    <div className="cleanicall">
      <a className="skip-link" href="#contenu">Aller au contenu</a>
      <Header />
      <main className="service-detail" id="contenu" tabIndex={-1}>
        <div className="detail-intro">
          <div>
            <Link className="detail-back" href="/#prestations">
              <span aria-hidden="true">←</span> Toutes les prestations
            </Link>
            <h1>{service.title}</h1>
            <p>{introduction}</p>
            <p className="detail-price">{service.price}</p>
            <div className="detail-actions">
              <Link className="action-primary action-quote" href={`/${quoteFor(service)}`}>Demander un devis</Link>
              <a className="action-primary" href={serviceQuoteUrl(service.message)}><Icon name="whatsapp" /> WhatsApp</a>
            </div>
          </div>
          <figure>
            <Image src={service.image} alt={alt} fill loading="eager" fetchPriority="high"
              sizes="(max-width: 800px) 94vw, (max-width: 1300px) 52vw, 648px" />
          </figure>
        </div>

        <section className="detail-guide" aria-labelledby="intervention-title">
          <h2 id="intervention-title">Comment se déroule l’intervention ?</h2>
          <ul>
            <li><h3>Vérifier la surface</h3><p>Nous faisons le point sur le support, son état et les zones à traiter avant de commencer.</p></li>
            <li><h3>Nettoyer les zones convenues</h3><p>Le nettoyage suit le périmètre du devis et tient compte des précautions propres à la surface.</p></li>
            <li><h3>Faire le point sur le résultat</h3><p>{outcome}</p></li>
          </ul>
          <p className="detail-note">La durée de référence est de 1 h 30. Elle varie selon la surface, son état et les conditions d’accès.</p>
        </section>

        <section className="detail-guide" aria-labelledby="guide-title">
          <h2 id="guide-title">Avant notre passage</h2>
          <p className="detail-note">{preparation}</p>
          <ul>
            {tips.map(({ title, text }) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
          <Link className="action-primary action-quote detail-final-cta" href={`/${quoteFor(service)}`}>Demander un devis</Link>
        </section>
      </main>
    </div>
  );
}
