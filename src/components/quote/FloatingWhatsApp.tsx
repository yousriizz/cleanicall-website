'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { contact } from '@/lib/contact';
import { Icon } from '@/components/ui/Icon';

export function FloatingWhatsApp() {
  const pathname = usePathname();
  const [hiddenOn, setHiddenOn] = useState<string | null>(null);

  useEffect(() => {
    const form = document.getElementById('devis');
    const targets = document.querySelectorAll(
      'main .comparison-images, main .gallery-arrows, main .service-quote, main .trust-departments, main summary, ' +
      'main .detail-guide li, main.quote-result p, main.quote-result a, main .pro-service-link, main .pro-actions a, .site-footer a',
    );
    const covered = new Set<Element>();
    let nearForm = false;
    const update = () => setHiddenOn(nearForm || covered.size ? pathname : null);
    const formObserver = new IntersectionObserver(([entry]) => {
      nearForm = entry.isIntersecting;
      update();
    }, { rootMargin: '64px' });
    if (form) formObserver.observe(form);

    // Observer uniquement le coin occupé par le raccourci, sans écouteur de scroll.
    let controls: IntersectionObserver;
    function observeCorner() {
      controls?.disconnect();
      covered.clear();
      const top = Math.max(0, window.innerHeight - 64);
      const left = Math.max(0, document.documentElement.clientWidth - 64);
      controls = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) covered.add(entry.target);
          else covered.delete(entry.target);
        }
        update();
      }, { rootMargin: `-${top}px 0px 0px -${left}px` });
      targets.forEach(target => controls.observe(target));
    }
    if (targets.length) {
      observeCorner();
      window.addEventListener('resize', observeCorner);
    }
    return () => {
      formObserver.disconnect();
      controls?.disconnect();
      window.removeEventListener('resize', observeCorner);
    };
  }, [pathname]);

  const hidden = hiddenOn === pathname;
  return <aside aria-label="Contact WhatsApp" hidden={hidden}>
    <a className="floating-whatsapp" href={contact.whatsapp} hidden={hidden}
      aria-label="Contacter Cleanic’All sur WhatsApp pour un devis"><Icon name="whatsapp" /></a>
  </aside>;
}
