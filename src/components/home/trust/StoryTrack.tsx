'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

// Une seule progression pilote l’image, le texte et les repères, dans les deux sens.
export function StoryTrack({ children, media }: { children: ReactNode; media: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(1);
  const stepCount = 3;

  function move(direction: number) {
    const next = step + direction;
    if (next < 1 || next > stepCount) return;
    const element = track.current;
    const scene = sceneRef.current;
    if (!element || !scene) return;
    if (element.dataset.step) {
      const top = parseFloat(getComputedStyle(scene).top);
      const distance = element.offsetHeight - scene.offsetHeight;
      if (Number.isFinite(top) && distance > 0) {
        window.scrollTo({ top: window.scrollY + element.getBoundingClientRect().top - top + distance * (next - .5) / stepCount, behavior: 'instant' });
      }
    }
    setStep(next);
  }

  useEffect(() => {
    const element = track.current;
    const scene = sceneRef.current;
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
      const current = Math.max(1, Math.min(stepCount, Math.floor(progress * stepCount) + 1));
      element.dataset.step = String(current);
      setStep(current);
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
    setReady(true);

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

  return <div ref={track} className="trust-story-track" data-ready={ready || undefined} data-current={step}>
    <div ref={sceneRef} className="trust-story-scene">
      {media}
      <div className="trust-story-narrative">
        <div className="trust-story-controls">
          <div className="trust-story-progress" aria-hidden="true"><span>01</span><span>02</span><span>03</span></div>
          <div className="trust-story-buttons">
            <button type="button" aria-label="Étape précédente" aria-disabled={step === 1} onClick={() => move(-1)}>←</button>
            <button type="button" aria-label="Étape suivante" aria-disabled={step === stepCount} onClick={() => move(1)}>→</button>
          </div>
          <span className="sr-only" role="status">Étape {step} sur {stepCount}</span>
        </div>
        {children}
      </div>
    </div>
  </div>;
}
