import 'server-only';
import { cache } from 'react';
import { contact } from './contact';

/** Données Google limitées au rendu serveur courant. */
export type GoogleReview = {
  id: string;
  author: { displayName: string; uri?: string; photoUri?: string };
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  publishedAt?: string;
  visitDate?: { year: number; month: number };
  languageCode?: string;
  googleMapsUri?: string;
};

export type ReviewSnapshot = {
  source: 'google';
  placeId: string;
  rating: number;
  /** Nombre global fourni par Google, distinct du nombre de cartes disponibles. */
  count: number;
  fetchedAt: string;
  listingUri: string;
  reviews: readonly GoogleReview[];
  attributions: readonly { label: string; uri: string }[];
};

export const googleReviewsLinks = {
  listing: 'https://www.google.com/maps/place/Cleanic%27All/@48.6807825,2.5026637,9z/data=!3m1!4b1!4m6!3m5!1s0x80852271b41f62c1:0x1d90372ab875c9a9!8m2!3d48.6807824!4d2.5026636!16s%2Fg%2F11z8mdw5v1',
  write: 'https://g.page/r/CanJdbgqN5AdEAE/review',
};

type JsonObject = Record<string, unknown>;

function object(value: unknown): JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? value as JsonObject : {};
}

function text(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value : undefined;
}

function httpsUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return;
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password) return value;
  } catch {
    return;
  }
}

function reviewFromGoogle(value: unknown): GoogleReview | null {
  const review = object(value);
  const author = object(review.authorAttribution);
  const displayName = text(author.displayName);
  const id = text(review.name);
  const rating = review.rating;
  const googleMapsUri = httpsUrl(review.googleMapsUri);
  if (!id || !displayName || !googleMapsUri || typeof rating !== 'number' ||
      !Number.isInteger(rating) || rating < 1 || rating > 5) return null;

  const original = object(review.originalText);
  const localized = object(review.text);
  const originalText = text(original.text);
  const language = originalText ? original.languageCode : localized.languageCode;
  const date = object(review.visitDate);
  let visitDate: GoogleReview['visitDate'];
  if (review.visitDate !== undefined) {
    if (typeof date.year !== 'number' || !Number.isInteger(date.year) || date.year < 1 || date.year > 9999 ||
        typeof date.month !== 'number' || !Number.isInteger(date.month) || date.month < 1 || date.month > 12) return null;
    visitDate = { year: date.year, month: date.month };
  }
  const publishedAt = text(review.publishTime);
  return {
    id,
    author: { displayName, uri: httpsUrl(author.uri), photoUri: httpsUrl(author.photoUri) },
    rating: rating as GoogleReview['rating'],
    text: originalText ?? text(localized.text) ?? '',
    languageCode: typeof language === 'string' && /^[a-z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/.test(language) ? language : undefined,
    publishedAt: publishedAt && Number.isFinite(Date.parse(publishedAt)) ? publishedAt : undefined,
    visitDate,
    googleMapsUri,
  };
}

function matchesCleanicAll(place: JsonObject) {
  const name = text(object(place.displayName).text)?.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!name?.startsWith('cleanicall')) return false;
  const phone = text(place.internationalPhoneNumber)?.replace(/\D/g, '').replace(/^00/, '');
  const website = httpsUrl(place.websiteUri);
  const domain = website && new URL(website).hostname.replace(/^www\./, '');
  return phone === contact.telephone.replace(/\D/g, '') || domain === 'cleanicall.com';
}

// Limite par processus. Le quota du projet Google Cloud couvre toutes les instances.
let minute = -1;
let requests = 0;
let retryAfter = 0;
function canRequest(now: number) {
  if (now < retryAfter) return false;
  const currentMinute = Math.floor(now / 60_000);
  if (currentMinute !== minute) {
    minute = currentMinute;
    requests = 0;
  }
  const configured = Number(process.env.GOOGLE_PLACES_MAX_REQUESTS_PER_MINUTE);
  const limit = Number.isSafeInteger(configured) && configured > 0 ? Math.min(configured, 120) : 10;
  if (requests >= limit) return false;
  requests++;
  return true;
}

/** React.cache déduplique uniquement dans le rendu serveur courant. */
export const getVerifiedGoogleReviews = cache(async (): Promise<ReviewSnapshot | null> => {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY?.trim();
  const placeId = process.env.GOOGLE_PLACE_ID?.trim();
  if (!apiKey || !placeId || !/^[a-zA-Z0-9_-]{1,256}$/.test(placeId) || !canRequest(Date.now())) return null;

  try {
    const url = new URL(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`);
    url.searchParams.set('languageCode', 'fr');
    url.searchParams.set('regionCode', 'FR');
    const response = await fetch(url, {
      headers: {
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'id,displayName,internationalPhoneNumber,websiteUri,rating,userRatingCount,googleMapsUri,attributions,reviews',
      },
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) {
      if ([401, 403, 429].includes(response.status) || response.status >= 500) retryAfter = Date.now() + 60_000;
      return null;
    }
    const data = object(await response.json());
    if (data.id !== placeId || !matchesCleanicAll(data) || typeof data.rating !== 'number' || !Number.isFinite(data.rating) ||
        data.rating < 1 || data.rating > 5 || typeof data.userRatingCount !== 'number' ||
        !Number.isSafeInteger(data.userRatingCount) || data.userRatingCount < 1) return null;

    const reviews: GoogleReview[] = [];
    const ids = new Set<string>();
    for (const item of Array.isArray(data.reviews) ? data.reviews : []) {
      const review = reviewFromGoogle(item);
      if (review && !ids.has(review.id)) {
        ids.add(review.id);
        reviews.push(review);
      }
    }

    const attributions: ReviewSnapshot['attributions'][number][] = [];
    for (const item of Array.isArray(data.attributions) ? data.attributions : []) {
      const provider = object(item);
      const label = text(provider.provider);
      const uri = httpsUrl(provider.providerUri);
      // Une attribution fournie doit pouvoir être affichée intégralement.
      if (!label || !uri) return null;
      attributions.push({ label, uri });
    }

    return {
      source: 'google',
      placeId,
      rating: data.rating,
      count: data.userRatingCount,
      fetchedAt: new Date().toISOString(),
      listingUri: httpsUrl(data.googleMapsUri) ?? googleReviewsLinks.listing,
      reviews,
      attributions,
    };
  } catch {
    retryAfter = Date.now() + 60_000;
    return null;
  }
});
