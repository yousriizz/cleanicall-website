import Image from 'next/image';
import Link from 'next/link';
import { contact } from '@/lib/contact';
import { QuoteLink } from '../QuoteLink';
import { CopyrightYear } from './CopyrightYear';
import './footer.css';

const navigation = [
  { href: '/', label: 'Accueil' },
  { href: '/#prestations', label: 'Prestations' },
  { href: '/professionnels', label: 'Professionnels' },
  { href: '/faq', label: 'FAQ' },
];

export function Footer() {
  return (
    <footer className="site-footer" aria-labelledby="footer-title">
      <div className="footer-inner">
        <div className="footer-columns">
          <div className="footer-lead">
            <Link className="footer-logo" href="/" aria-label="Cleanic’All — accueil">
              <Image src="/images/brand/cleanicall-official.png" alt="" width={980} height={360} sizes="136px" />
            </Link>
            <h2 id="footer-title">Prenons soin de vos espaces.</h2>
            <QuoteLink className="action-secondary footer-quote">Demander un devis<span aria-hidden="true">↗</span></QuoteLink>
          </div>
          <nav className="footer-links" aria-labelledby="footer-explore">
            <h3 id="footer-explore">Explorer</h3>
            <ul>{navigation.map(item => <li key={item.href}><Link href={item.href}>{item.label}</Link></li>)}</ul>
          </nav>
          <div className="footer-links">
            <h3>Contact</h3>
            <address>
              <ul>
                <li><a href={contact.telephone}>{contact.phone}</a></li>
                <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>
                <li><a href={contact.whatsapp}>WhatsApp</a></li>
              </ul>
            </address>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© <CopyrightYear />Cleanic’All</p>
          <nav aria-label="Informations légales">
            <Link href="/mentions-legales">Mentions légales</Link>
            <Link href="/confidentialite">Confidentialité</Link>
          </nav>
          <a href="#site-top">Retour en haut <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
  );
}
