export const services = [
  { id: 'canapes', title: 'Nettoyage de canapés', description: 'Assises, dossiers et accoudoirs en tissu.', price: 'À partir de 60 €', image: '/images/appartement/selection-canape.webp', message: 'un nettoyage de canapé' },
  { id: 'matelas', title: 'Nettoyage de matelas', description: 'Pour les matelas simples et doubles.', price: 'À partir de 60 €', image: '/images/appartement/matelas-sans-personnes.webp', message: 'un nettoyage de matelas' },
  { id: 'tapis', title: 'Nettoyage de tapis', description: 'Tapis de petite et grande taille.', price: 'À partir de 30 €', image: '/images/appartement/selection-tapis.webp', message: 'un nettoyage de tapis' },
  { id: 'moquettes', title: 'Nettoyage de moquettes', description: 'Revêtements textiles au sol.', price: 'Sur devis', image: '/images/appartement/moquette-sans-personnes.webp', message: 'un nettoyage de moquette' },
  { id: 'terrasses', title: 'Nettoyage de terrasses', description: 'Surfaces extérieures.', price: 'Sur devis', image: '/images/appartement/terrasse.webp', message: 'un nettoyage de terrasse' },
  { id: 'chantier', title: 'Nettoyage de chantier', description: 'Remise en état après travaux.', price: 'Sur devis', image: '/images/appartement/chantier.webp', message: 'un nettoyage de chantier' },
] as const;

export type Service = (typeof services)[number];

export const galleryMedia = [
  { id: 'salon', title: 'Le soin des assises', detail: 'Un fauteuil en lin et son matériel d’extraction.', image: '/images/appartement/selection-fauteuil.webp' },
  { id: 'fibres', title: 'Le soin des textiles', detail: 'Le grain du bouclé bleu en lumière naturelle.', image: '/images/appartement/galerie-boucle.webp' },
  { id: 'geste', title: 'Le geste de nettoyage', detail: 'Une microfibre posée sur l’accoudoir en bouclé.', image: '/images/appartement/galerie-geste-sans-personnes.webp' },
  { id: 'tapis', title: 'Le soin du mobilier', detail: 'Des fauteuils en laine olive, dans un salon lumineux.', image: '/images/appartement/selection-salon.webp' },
] as const;
