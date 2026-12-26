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

  const { alt, introduction, tips } = details[service.id];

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

        <section className="detail-guide" aria-labelledby="guide-title">
          <h2 id="guide-title">Préparer votre demande</h2>
          <ul>
            {tips.map(({ title, text }) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
