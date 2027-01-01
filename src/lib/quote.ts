import { buildingMaintenance } from './professional-services';
import { services, type Service } from './services';

export const quoteServices = [...services, buildingMaintenance];
export const photoLimit = 3;
export const photoSourceLimitMb = 10;
export const photoBytes = 1024 * 1024;
export const bodyBytes = photoLimit * photoBytes + 64 * 1024;
export const photoTypes = ['image/jpeg', 'image/png', 'image/webp'];
export const receiptName = 'cleanicall-quote';
export const quotePath = '#devis';

export function findService(id: string | null) {
  return quoteServices.find(service => service.id === id);
}

export function quoteFor(service: Service) {
  return `?prestation=${service.id}${quotePath}`;
}

export function photoError(file: File, maxMb = 1) {
  if (!photoTypes.includes(file.type) || !file.size) return 'Choisissez une image JPEG, PNG ou WebP.';
  if (file.size > maxMb * photoBytes) return `Chaque photo doit faire ${maxMb} Mo maximum.`;
}
