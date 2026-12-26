'use client';

import { useState } from 'react';
import { contact } from '@/lib/contact';

const website = 'https://cleanicall.com';
const coordinates = [
  'Cleanic’All, nettoyage de fin de chantier, de locaux et de textiles pour les professionnels en Île-de-France',
  'Tél / WhatsApp : +33 7 49 81 60 82',
  `Mail : ${contact.email}`,
  `Site : ${website}`,
  'Instagram : https://www.instagram.com/cleanic.all1/',
].join('\n');

export function ContactActions() {
  const [message, setMessage] = useState('');
  const [manualCopy, setManualCopy] = useState(false);

  async function copyCoordinates() {
    try {
      await navigator.clipboard.writeText(coordinates);
      setManualCopy(false);
      setMessage('Coordonnées copiées.');
    } catch {
      setManualCopy(true);
      setMessage('Vous pouvez sélectionner et copier les coordonnées ci-dessous.');
    }
  }

  return (
    <div className="card-contact-actions">
      <button type="button" className="action-secondary" onClick={copyCoordinates}>
        Copier les coordonnées
      </button>
      <a className="action-secondary" href="/carte/cleanicall.vcf" download="CleanicAll.vcf">
        Ajouter à mes contacts
      </a>
      <p role="status">{message}</p>
      {manualCopy && (
        <textarea
          className="w-full rounded-lg border border-border p-3 text-sm"
          aria-label="Coordonnées à copier"
          value={coordinates}
          rows={4}
          readOnly
          onFocus={event => event.currentTarget.select()}
        />
      )}
    </div>
  );
}
