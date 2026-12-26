import type { Service } from './services';

export const servicePages = {
  canapes: '/prestations/canape',
  matelas: '/prestations/matelas',
  tapis: '/prestations/tapis',
  moquettes: '/prestations/moquette',
  terrasses: '/prestations/terrasse',
  chantier: '/prestations/fin-de-chantier',
} as const satisfies Record<Service['id'], `/prestations/${string}`>;
