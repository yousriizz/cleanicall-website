import { notFound } from 'next/navigation';
import { GoogleReviews } from '@/components/home/trust/GoogleReviews';
import '@/components/home/trust/trust.css';

export default function ReviewsPreview() {
  if (process.env.NODE_ENV !== 'development') notFound();
  return <main className="cleanicall"><GoogleReviews preview /></main>;
}
