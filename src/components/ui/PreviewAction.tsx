'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { services } from '@/lib/services';
import { servicePages } from '@/lib/service-pages';
import { createPortal } from 'react-dom';
import { contact } from '@/lib/contact';
import { Icon } from './Icon';

const destinations = {
  prestations: { title: 'Nos prestations', description: 'Choisissez la surface à nettoyer pour préparer votre demande.' },
  presentation: { title: 'Le soin de vos espaces.', description: 'Cleanic’All est une entreprise de nettoyage à domicile en Île-de-France. Notre technique : l’injection-extraction, avec du matériel professionnel et des produits adaptés.' },
};

type PreviewActionProps = {
  children: React.ReactNode;
  destination: keyof typeof destinations;
  className?: string;
};

export function PreviewAction({ children, destination, className }: PreviewActionProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const content = destinations[destination];
  const menu = destination === 'prestations';

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  function close() {
    setOpen(false);
    // Le déclencheur peut être masqué après un changement de breakpoint.
    const target = trigger.current?.getClientRects().length
      ? trigger.current
      : trigger.current?.closest('header')?.querySelector<HTMLAnchorElement>('.header-quote');
    target?.focus({ preventScroll: true });
  }

  return (
    <>
      <button ref={trigger} type="button" className={className} aria-haspopup="dialog" aria-current={menu && pathname.startsWith('/prestations/') ? 'location' : undefined} onClick={() => setOpen(true)}>
        {children}
      </button>
      {open ? createPortal(
        <dialog ref={dialog} aria-labelledby={titleId} aria-describedby={descriptionId} className="preview-dialog" onClose={close}>
          <form method="dialog"><button className="dialog-close" aria-label="Fermer la fenêtre" autoFocus>×</button></form>
          <h2 id={titleId}>{content.title}</h2>
          <p id={descriptionId}>{content.description}</p>
          {menu && (
            <ul className="service-directory">
              {services.map(service => (
                <li key={service.id}>
                  <Link href={servicePages[service.id]} aria-current={pathname === servicePages[service.id] ? 'page' : undefined}
                    onNavigate={() => dialog.current?.close()}>
                    {service.title}<span aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
              <li><Link href="/#prestations" onNavigate={() => dialog.current?.close()}>Toutes les prestations</Link></li>
            </ul>
          )}
          <a className="action-primary" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
            <Icon name="whatsapp" /> Contacter Cleanic’All
            <span className="sr-only"> (nouvel onglet)</span>
          </a>
          <div className="contact-links">
            <a href={contact.telephone}>{contact.phone}</a>
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
          </div>
        </dialog>,
        document.body,
      ) : null}
    </>
  );
}
