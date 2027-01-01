import type { Service } from '@/lib/services';

type Details = {
  alt: string;
  introduction: string;
  outcome: string;
  preparation: string;
  tips: { title: string; text: string }[];
};

export const details = {
  canapes: {
    alt: 'Canapé en tissu beige à deux larges assises dans un salon lumineux.',
    introduction: 'Une tache sur un accoudoir ou l’ensemble du canapé à nettoyer ? Précisez les parties à traiter, du dossier aux assises.',
    outcome: 'Un aspect visuellement plus net sur les zones traitées. Certaines marques peuvent rester visibles selon leur ancienneté et le tissu.',
    preparation: 'Retirez plaids et coussins amovibles, dégagez l’accès aux assises et gardez l’étiquette d’entretien à portée de main.',
    tips: [
      { title: 'La forme du canapé', text: 'Indiquez le nombre de places et précisez si votre canapé comporte un angle ou une méridienne.' },
      { title: 'Le tissu', text: 'Si vous avez l’étiquette d’entretien, une photo permet de lire la composition du revêtement.' },
      { title: 'Les zones à traiter', text: 'Joignez une vue du canapé entier et un gros plan des marques sur le tissu.' },
    ],
  },
  matelas: {
    alt: 'Buse de nettoyage posée sur un matelas blanc matelassé.',
    introduction: 'Pour un lit simple ou double, indiquez si le nettoyage concerne une face du matelas, les deux faces ou une zone précise.',
    outcome: 'Un matelas visuellement plus propre sur les faces convenues, avec un temps de séchage à prévoir avant de remettre la literie.',
    preparation: 'Enlevez draps, protège-matelas et alèse. Prévoyez de laisser le matelas à l’air après l’intervention.',
    tips: [
      { title: 'Les dimensions', text: 'Donnez la largeur et la longueur de chaque matelas en centimètres, même approximatives.' },
      { title: 'La surface', text: 'Précisez si le matelas a une housse amovible ou si les marques se trouvent sur un surmatelas.' },
      { title: 'Les traces', text: 'Une photo en lumière naturelle aide à distinguer les contours et l’étendue des taches.' },
    ],
  },
  tapis: {
    alt: 'Buse de nettoyage sur un tapis clair à motifs discrets au pied d’une table basse.',
    introduction: 'La taille, la matière et le relief de votre tapis aident à préciser votre demande, pour une tache isolée comme pour toute la surface.',
    outcome: 'Un tapis plus net sur les zones convenues. Les traces anciennes et la réaction des fibres dépendent de la matière et de l’état du tapis.',
    preparation: 'Libérez les bords et signalez les meubles lourds, les fibres délicates ou les zones fragilisées.',
    tips: [
      { title: 'Le format', text: 'Pour un tapis rectangulaire, indiquez la longueur et la largeur. Pour un modèle rond, donnez son diamètre.' },
      { title: 'Les fibres', text: 'Si la composition est inconnue, photographiez l’étiquette au dos ou le bord du tapis pour montrer son épaisseur.' },
      { title: 'L’emplacement', text: 'Précisez si le tapis est sous un meuble lourd et quelles parties sont accessibles.' },
    ],
  },
  moquettes: {
    alt: 'Moquette claire dans un bureau avec un embout de nettoyage au premier plan.',
    introduction: 'Pour une chambre, un couloir ou des bureaux, distinguez les passages les plus marqués des surfaces à nettoyer dans leur ensemble.',
    outcome: 'Une moquette visuellement plus nette, notamment dans les passages les plus sollicités. Certains signes d’usure peuvent rester visibles.',
    preparation: 'Dégagez les allées et les zones à traiter. Convenez à l’avance du mobilier qui doit rester en place.',
    tips: [
      { title: 'Les pièces', text: 'Indiquez le nombre de pièces et la surface approximative de moquette en mètres carrés.' },
      { title: 'Les passages', text: 'Signalez les endroits les plus sollicités, par exemple les entrées, les seuils ou le dessous des sièges.' },
      { title: 'Le mobilier', text: 'Une vue de la pièce permet de voir les surfaces libres et les meubles qui resteront en place.' },
    ],
  },
  terrasses: {
    alt: 'Terrasse lumineuse en dalles claires ouverte sur un salon.',
    introduction: 'Du seuil de la baie vitrée aux bords de la terrasse, précisez le type de sol extérieur et les surfaces concernées.',
    outcome: 'Une surface extérieure plus nette, en tenant compte de l’état du revêtement et de ses joints.',
    preparation: 'Déplacez les petits objets et, si possible, les meubles légers. Signalez les dalles abîmées et les contraintes d’accès.',
    tips: [
      { title: 'Le revêtement', text: 'Indiquez le matériau du sol si vous le connaissez. Une photo de près montre le relief et les joints.' },
      { title: 'La surface', text: 'Donnez une estimation en mètres carrés et signalez les zones où les traces sont les plus visibles.' },
      { title: 'L’accès', text: 'Précisez l’étage, le passage disponible pour le matériel et la présence éventuelle d’un point d’eau.' },
    ],
  },
  chantier: {
    alt: 'Pièce vide et lumineuse avec parquet clair et murs blancs après rénovation.',
    introduction: 'Après des travaux, précisez les pièces à remettre en état et les surfaces sur lesquelles il reste de la poussière ou des traces.',
    outcome: 'Des pièces plus propres avant la remise des clés, dans la limite des surfaces et des résidus prévus au devis.',
    preparation: 'Précisez la date de fin des travaux et signalez les matériaux, gravats ou produits encore sur place.',
    tips: [
      { title: 'Les travaux', text: 'Décrivez les travaux réalisés et précisez s’ils sont terminés ou à quelle date ils devraient l’être.' },
      { title: 'Les surfaces', text: 'Indiquez la superficie des pièces, les matériaux et la nature des résidus visibles.' },
      { title: 'L’état des lieux', text: 'Une vue d’ensemble et une photo des traces aident à comprendre la demande. Signalez les matériaux encore sur place.' },
    ],
  },
} satisfies Record<Service['id'], Details>;
