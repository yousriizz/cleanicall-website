'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { professionalQuoteUrl } from '@/lib/professional-services';
import { servicePages } from '@/lib/service-pages';
import { services } from '@/lib/services';
import { quoteFor } from '@/lib/quote';

export function QuoteLink({ className, children }: { className: string; children: ReactNode }) {
  const pathname = usePathname();
  const service = services.find(item => servicePages[item.id] === pathname);
  const href = pathname === '/professionnels' ? professionalQuoteUrl
    : service ? `/${quoteFor(service)}` : pathname === '/' ? '#devis' : '/#devis';

  return <Link className={className} href={href}>{children}</Link>;
}
