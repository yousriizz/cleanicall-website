import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Icon } from '@/components/ui/Icon';
import { professionalQuoteUrl } from '@/lib/professional-services';
import { contact } from '@/lib/contact';
import { photoLimit } from '@/lib/quote';
import './faq.css';

const questions = [
  {
    question: 'Que faut-il préciser pour obtenir un devis ?',
    answer: <>Indiquez votre commune, la surface à nettoyer et son état. Pour un canapé, précisez le nombre de places. Pour un tapis, indiquez ses dimensions. Les <Link href="/#prestations">fiches des prestations</Link> vous guident selon votre besoin.</>,
  },
  {
    question: 'Comment transmettre mes photos ?',
    answer: <>Vous pouvez joindre jusqu’à {photoLimit} photos au formulaire, au format JPEG, PNG ou WebP, de 1 Mo maximum chacune. Une vue d’ensemble et un détail de la zone à traiter sont utiles. Évitez les visages et les documents personnels. Vous pouvez aussi envoyer vos photos sur <a href={contact.whatsapp}>WhatsApp</a>.</>,
  },
  {
    question: 'Comment savoir si ma commune est desservie ?',
    answer: <>Sur la <Link href="/#zone-intervention">carte d’Île-de-France</Link>, sélectionnez votre département puis « Vérifier ma commune ». Ajoutez le nom de votre commune au message WhatsApp pour demander confirmation.</>,
  },
  {
    question: 'Comment demander un devis pour un bâtiment ?',
    answer: <>Le <Link href={professionalQuoteUrl}>formulaire professionnel</Link> présélectionne l’entretien de bâtiments. Précisez les locaux concernés, les contraintes d’accès et la fréquence souhaitée.</>,
  },
  {
    question: 'Ma demande réserve-t-elle une date ?',
    answer: <>Non. Les disponibilités indiquées dans le formulaire servent à préparer l’intervention. Le créneau est à convenir avec Cleanic’All après validation du devis.</>,
  },
];

export default function FAQ() {
  return <div className="cleanicall">
    <a className="skip-link" href="#contenu">Aller au contenu</a>
    <Header />
    <main className="faq" id="contenu" tabIndex={-1}>
      <h1>Questions fréquentes.</h1>
      {questions.map(({ question, answer }) => (
        <details key={question}>
          <summary>{question}<Icon name="chevron" /></summary>
          <p>{answer}</p>
        </details>
      ))}
      <Link href="/#devis" className="action-primary action-quote">Demander un devis</Link>
    </main>
  </div>;
}
