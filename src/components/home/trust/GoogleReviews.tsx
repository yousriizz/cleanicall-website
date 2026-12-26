import { Suspense } from 'react';
import { connection } from 'next/server';
import type { ReviewSnapshot } from '@/lib/google-reviews';
import Image from 'next/image';
import { getVerifiedGoogleReviews, googleReviewsLinks } from '@/lib/google-reviews';
import { ReviewCloud } from './ReviewCloud';
import './reviews.css';

function ReviewsContent({ snapshot, preview = false, pending = false }: { snapshot: ReviewSnapshot | null; preview?: boolean; pending?: boolean }) {
  const demonstration = !snapshot && preview && process.env.NODE_ENV === 'development';

  return <section id={pending ? undefined : "avis"} className="trust-section reviews-section" aria-labelledby={pending ? undefined : "reviews-title"} aria-hidden={pending || undefined} inert={pending || undefined}>
    <div className="reviews-heading">
      <div>
        <p className="trust-label">Avis Google</p>
        <h2 id={pending ? undefined : "reviews-title"}>L’expérience de nos clients.</h2>
      </div>
      <div className="reviews-summary">
        {snapshot ? <>
          <p className="reviews-rating">
            <strong>{new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }).format(snapshot.rating)} / 5</strong>
            <span className="reviews-rating-stars" aria-hidden="true">
              <span>★★★★★</span>
              <span className="reviews-rating-stars-fill" style={{ width: `${snapshot.rating * 20}%` }}>★★★★★</span>
            </span>
            <span>{new Intl.NumberFormat('fr-FR').format(snapshot.count)} avis sur Google</span>
          </p>
          <p className="reviews-date">Données consultées le <time dateTime={snapshot.fetchedAt}>{new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'Europe/Paris' }).format(new Date(snapshot.fetchedAt))}</time>.</p>
          <p className="reviews-date">{snapshot.reviews.length
            ? 'Avis sélectionnés et classés par pertinence par Google. Les textes sont présentés dans leur langue d’origine lorsque disponible.'
            : 'Les avis détaillés sont consultables sur la fiche Google de Cleanic’All.'}</p>
          <Image className="reviews-attribution" src="/images/google/google-maps-attribution.png" alt="Google Maps" width={196} height={36} unoptimized />
          {snapshot.attributions.map(item => <a className="reviews-provider" key={item.uri} href={item.uri}>{item.label}</a>)}
        </> : <>
          <p className="trust-review-status">Retrouvez les avis sur Google</p>
          <p className="reviews-date">Consultez la fiche Cleanic’All pour lire les avis ou partager votre expérience.</p>
        </>}
        <div className="trust-actions">
          <a className="action-primary action-quote" href={snapshot?.listingUri ?? googleReviewsLinks.listing}>Voir tous les avis</a>
          <a className="action-secondary" href={googleReviewsLinks.write}>Laisser un avis</a>
        </div>
      </div>
    </div>
    {demonstration && <p className="reviews-preview-note">Aperçu de développement. Cartes de mise en page sans avis, note ni témoignage.</p>}
    <ReviewCloud reviews={snapshot?.reviews ?? []} demonstration={demonstration} />
  </section>;
}


async function GoogleReviewsData({ preview }: { preview: boolean }) {
  await connection();
  const snapshot = await getVerifiedGoogleReviews();
  return <ReviewsContent snapshot={snapshot} preview={preview} />;
}

export function GoogleReviews({ preview = false }: { preview?: boolean }) {
  return <Suspense fallback={<ReviewsContent snapshot={null} pending />}>
    <GoogleReviewsData preview={preview} />
  </Suspense>;
}
