import type { Metadata } from 'next';
import Link from 'next/link';
import { contact } from '@/lib/contact';

export const metadata: Metadata = {
  title: 'Mentions légales | Cleanic’All',
  robots: { index: false, follow: false },
};

export default function LegalNotices() {
  return <main className="quote-result">
    <h1>Mentions légales</h1>
    <p>Pour toute question relative à l’édition de ce site ou à son hébergement, contactez Cleanic’All.</p>
    <p>Pour contacter Cleanic’All, écrivez à <a href={`mailto:${contact.email}`}>{contact.email}</a> ou appelez le <a href={contact.telephone}>{contact.phone}</a>.</p>
    <Link className="action-primary action-quote" href="/">Retour à l’accueil</Link>
  </main>;
}
