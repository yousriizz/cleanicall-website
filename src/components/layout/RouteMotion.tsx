'use client';

import { usePathname } from 'next/navigation';
import { useLayoutEffect, useRef } from 'react';

export function RouteMotion() {
  const pathname = usePathname();
  const lastPathname = useRef(pathname);

  useLayoutEffect(() => {
    if (lastPathname.current === pathname) return;
    lastPathname.current = pathname;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const main = Array.from(document.querySelectorAll('main')).find(element => element.getClientRects().length);
    if (!main?.animate || motion.matches || document.documentElement.dataset.cleanReveal) return;

    // Animer la page déjà rendue, sans retarder la navigation ni déplacer le cadre de défilement.
    const animation = main.animate([{ opacity: .94 }, { opacity: 1 }], {
      duration: 260,
      easing: 'cubic-bezier(.2,.7,.2,1)',
    });
    const cancel = () => animation.cancel();
    motion.addEventListener('change', cancel);
    return () => {
      motion.removeEventListener('change', cancel);
      cancel();
    };
  }, [pathname]);

  return null;
}
