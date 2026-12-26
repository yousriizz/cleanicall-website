'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { GoogleReview } from '@/lib/google-reviews';

function ReviewCard({ review }: { review?: GoogleReview }) {
  if (!review) return <article className="review-card review-placeholder" aria-hidden="true">
    <span className="review-placeholder-label">Avis sur Google</span>
    <div className="review-skeleton" aria-hidden="true"><span /><span /><span /></div>
    <p>Consultez la fiche Cleanic’All.</p>
  </article>;

  return <article className="review-card">
    <p className="review-stars" aria-label={`Note de ${review.rating} sur 5`}>
      <span aria-hidden="true">{'★'.repeat(review.rating)}<span className="review-stars-empty">{'☆'.repeat(5 - review.rating)}</span></span>
    </p>
    {review.text && <blockquote lang={review.languageCode}>{review.text}</blockquote>}
    <div className="review-author">
      <span className="review-author-identity">
        {review.author.photoUri && <Image src={review.author.photoUri} alt="" width={28} height={28} unoptimized loading="lazy" />}
        {review.author.uri
          ? <a href={review.author.uri}>{review.author.displayName}</a>
          : <span>{review.author.displayName}</span>}
      </span>
      {review.publishedAt && <time dateTime={review.publishedAt}>Publié le {new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeZone: 'Europe/Paris' }).format(new Date(review.publishedAt))}</time>}
      {review.visitDate && <span className="review-visit">Visite en <time dateTime={`${String(review.visitDate.year).padStart(4, '0')}-${String(review.visitDate.month).padStart(2, '0')}`}>{new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(review.visitDate.year, review.visitDate.month - 1, 1)))}</time></span>}
    </div>
    {review.googleMapsUri && <a className="review-original" href={review.googleMapsUri}>Lire sur Google</a>}
  </article>;
}

export function ReviewCloud({ reviews, demonstration = false }: { reviews: readonly GoogleReview[]; demonstration?: boolean }) {
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const rows: readonly (readonly (GoogleReview | undefined)[])[] = demonstration
    ? [Array.from({ length: 4 }), Array.from({ length: 4 })]
    : [reviews.filter((_, i) => i % 2 === 0), reviews.filter((_, i) => i % 2 === 1)]
      .map(row => row.length ? row : Array.from({ length: 4 }));

  return <div ref={ref} className="review-cloud" data-paused={paused} data-in-view={inView}>
    <div className="reviews-motion-control">
      <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>
        {paused ? 'Reprendre le défilement' : 'Mettre le défilement en pause'}
      </button>
    </div>
    <div className="review-rows">
      {rows.map((row, rowIndex) => {
        const hasReviews = row.some(Boolean);
        const interactive = hasReviews || demonstration;
        return <div className="review-row" role={interactive ? 'region' : undefined} aria-label={interactive ? `Rangée d’avis ${rowIndex + 1}` : undefined} aria-hidden={!interactive || undefined} tabIndex={interactive ? 0 : undefined} key={rowIndex}>
          <div className={`review-track${hasReviews ? ' review-track-verified' : ''}`} style={{ animationDuration: `${hasReviews ? 28 : 72}s` }}>
            {(hasReviews ? [false] : [false, true]).map(copy => <ul className={`review-group${copy ? ' review-copy' : ''}`} aria-hidden={copy || undefined} inert={copy || undefined} key={String(copy)}>
              {Array.from(row, (review, index) => <li key={review?.id ?? index}><ReviewCard review={review} /></li>)}
            </ul>)}
          </div>
        </div>;
      })}
    </div>
  </div>;
}
