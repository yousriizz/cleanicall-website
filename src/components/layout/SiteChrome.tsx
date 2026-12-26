'use client';

import { usePathname } from 'next/navigation';
import { ThemeToggle } from './ThemeToggle';
import type { ReactNode } from 'react';

/** La carte de visite possède déjà ses propres coordonnées et sa signature. */
export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === '/carte') return null;
  const hasHeader = pathname === '/' || pathname === '/professionnels' || pathname === '/faq' || pathname.startsWith('/prestations/');
  return <>{!hasHeader && <div className="standalone-theme"><ThemeToggle /></div>}{children}</>;
}
