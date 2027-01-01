import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Icon } from '@/components/ui/Icon';
import { professionalQuoteUrl } from '@/lib/professional-services';
import { contact } from '@/lib/contact';
import { photoLimit, photoSourceLimitMb } from '@/lib/quote';
import './faq.css';

const questions = [
  {
    question: 'Combien de temps faut-il pour qu’un canapé ou un matelas sèche ?',
    answer: <>Le séchage dépend du textile, de la ventilation et de l’humidité de la pièce. Aérez et attendez que la surface soit sèche au toucher avant de la recouvrir ou de l’utiliser.</>,
  },
  {
    question: 'Les produits sont-ils adaptés aux environnements avec enfants et animaux ?',
    answer: <>Nous privilégions des produits à moindre impact lorsque la surface et son état le permettent. Signalez la présence d’enfants, d’animaux ou une sensibilité particulière. Suivez les précautions communiquées et gardez la zone hors d’accès pendant l’intervention et le séchage.</>,
  },
  {
    question: 'Que faut-il préparer avant une intervention ?',
    answer: <>Dégagez l’accès aux surfaces, retirez les petits objets et précisez les contraintes d’accès ou les zones fragiles. Les <Link href="/#prestations">fiches des prestations</Link> indiquent quoi préparer selon la surface.</>,
  },
  {
    question: 'Combien de temps dure une prestation ?',
    answer: <>La durée de référence est de 1 h 30. Le temps nécessaire varie selon la surface, son état et le périmètre convenu au devis.</>,
  },
  {
    question: 'Comment obtenir un devis ?',
    answer: <>Remplissez le <Link href="/#devis">formulaire de devis</Link> ou écrivez-nous sur <a href={contact.whatsapp}>WhatsApp</a>. Indiquez votre commune, la surface à nettoyer et son état. Pour un canapé, précisez le nombre de places. Pour un tapis, indiquez ses dimensions. Les <Link href="/#prestations">fiches des prestations</Link> vous guident selon votre besoin.</>,
  },
  {
    question: 'Comment transmettre mes photos ?',
    answer: <>Vous pouvez joindre jusqu’à {photoLimit} photos au formulaire, au format JPEG, PNG ou WebP, jusqu’à {photoSourceLimitMb} Mo chacune, avec compression avant l’envoi. Une vue d’ensemble et un détail de la zone à traiter sont utiles. Évitez les visages et les documents personnels. Vous pouvez aussi envoyer vos photos sur <a href={contact.whatsapp}>WhatsApp</a>.</>,
  },
  {
    question: 'Quelles zones sont desservies ?',
    answer: <>Nous intervenons en Île-de-France. Sur la <Link href="/#zone-intervention">carte d’Île-de-France</Link>, sélectionnez votre département puis « Vérifier ma commune ». Ajoutez le nom de votre commune au message WhatsApp pour demander confirmation.</>,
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
