'use client';

import { useEffect, useRef, type ReactNode } from 'react';

// Une seule progression pilote l’image, le texte et les repères, dans les deux sens.
export function StoryTrack({ children }: { children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = track.current;
    const scene = element?.firstElementChild;
    if (!element || !(scene instanceof HTMLElement)) return;
    const layout = matchMedia('(min-width: 900px) and (min-height: 620px)');
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    const animated = () => layout.matches && motion.matches;
    let frame = 0;
    let visible = false;

    function update() {
      frame = 0;
      if (!element || !(scene instanceof HTMLElement) || !animated()) return;
      const top = parseFloat(getComputedStyle(scene).top);
      const distance = element.offsetHeight - scene.offsetHeight;
      if (!Number.isFinite(top) || distance <= 0) return;
      const progress = (top - element.getBoundingClientRect().top) / distance;
      const step = progress < 1 / 3 ? '1' : progress < 2 / 3 ? '2' : '3';
      if (element.dataset.step !== step) element.dataset.step = step;
    }

    function schedule() {
      if (!frame && visible && animated()) frame = requestAnimationFrame(update);
    }

    function onMediaChange() {
      if (!element) return;
      if (!animated()) delete element.dataset.step;
      else {
        if (!element.dataset.step) element.dataset.step = '1';
        update();
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    const resize = new ResizeObserver(schedule);
    observer.observe(element);
    resize.observe(element);
    layout.addEventListener('change', onMediaChange);
    motion.addEventListener('change', onMediaChange);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    onMediaChange();

    return () => {
      observer.disconnect();
      resize.disconnect();
      layout.removeEventListener('change', onMediaChange);
      motion.removeEventListener('change', onMediaChange);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
      delete element.dataset.step;
    };
  }, []);

  return <div ref={track} className="trust-story-track">{children}</div>;
}
