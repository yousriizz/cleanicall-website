import { Icon } from '@/components/ui/Icon';
import { contact } from '@/lib/contact';
import { HeroMedia } from './HeroMedia';
export function Hero() {
  return <section aria-labelledby="hero-title" className="hero">
    <HeroMedia src="/images/appartement/hero-sans-personnes.webp" alt="Une buse d’injection-extraction est posée sur le bouclé bleu d’un canapé." />
    <div className="hero-content">
      <h1 id="hero-title"><span>Vos textiles et</span><span>vos chantiers,</span><span className="title-muted">impeccables.</span></h1>
      <p className="hero-description">Nettoyage professionnel de canapés, matelas et tapis à domicile, et nettoyage de chantier en Île‑de‑France.</p>
      <div className="hero-actions">
        <a href={contact.whatsapp} target="_blank" rel="noopener noreferrer" className="action-primary"><Icon name="whatsapp" />Devis sur WhatsApp<span className="sr-only"> (nouvel onglet)</span></a>
        <a href="#devis" className="action-secondary action-quote">Demander un devis</a>
      </div>
      <ul className="hero-reassurance">
        <li><Icon name="bolt" /><p><strong>À domicile</strong><span>en Île-de-France</span></p></li>
        <li><Icon name="leaf" /><p><strong>Produits adaptés</strong><span>à chaque textile</span></p></li>
        <li><Icon name="shield" /><p><strong>Nettoyage</strong><span>en profondeur</span></p></li>
      </ul>
    </div>
    <a href="#transformation" className="discover">Découvrir<Icon name="chevron" /></a>
  </section>;
}
