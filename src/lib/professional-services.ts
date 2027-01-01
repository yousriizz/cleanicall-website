export const buildingMaintenance = {
  id: 'batiments',
  title: 'Entretien de bâtiments',
  image: '/images/professionnels/immeuble.webp',
  message: 'l’entretien de bâtiments pour mon entreprise',
} as const;

export const professionalQuoteUrl = '/?prestation=batiments&profil=professionnel#devis';

export const professionalOffers = [
  { id: 'hotellerie', title: 'Hôtels et conciergeries', description: 'Nettoyage des canapés, matelas, fauteuils et textiles dans vos chambres et logements.', image: '/images/appartement/matelas-sans-personnes.webp', service: undefined },
  { id: 'bureaux', title: 'Entreprises et bureaux', description: 'Entretien des sièges, moquettes et espaces professionnels, selon les zones à traiter.', image: '/images/professionnels/bureaux.webp', service: buildingMaintenance.id },
  { id: 'immobilier', title: 'Immobilier et nettoyage de chantier', description: 'Nettoyage avant livraison, location ou commercialisation d’un bien.', image: '/images/appartement/chantier.webp', service: 'chantier' },
] as const;

export function findProfessionalOffer(id: unknown) {
  return professionalOffers.find(offer => offer.id === id);
}

export function professionalOfferQuoteUrl(offer: (typeof professionalOffers)[number]) {
  const params = new URLSearchParams({ profil: 'professionnel', offre: offer.id });
  if (offer.service) params.set('prestation', offer.service);
  return `/?${params}#devis`;
}
