import './clean-reveal.css';

const source = `(() => {
  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  try {
    if (sessionStorage.getItem('cleanicall-reveal')) return;
    sessionStorage.setItem('cleanicall-reveal', 'seen');
  } catch {
    return;
  }
  if (motion.matches) return;

  const controller = new AbortController();
  const options = { signal: controller.signal, capture: true };
  const finish = () => {
    delete root.dataset.cleanReveal;
    controller.abort();
    clearTimeout(deadline);
  };
  const deadline = setTimeout(finish, 1450);
  document.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest('#clean-reveal')) finish();
  }, options);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') finish();
  }, options);
  document.addEventListener('focusin', event => {
    if (event.target instanceof Element && !event.target.closest('#clean-reveal')) finish();
  }, options);
  document.addEventListener('animationend', event => {
    if (event.animationName === 'clean-reveal-sweep') finish();
  }, options);
  motion.addEventListener('change', finish, options);
  window.addEventListener('pagehide', finish, options);
  root.dataset.cleanReveal = 'active';
})();`;

export function CleanRevealInit() {
  return <script dangerouslySetInnerHTML={{ __html: source }} />;
}

export function CleanReveal() {
  return <div id="clean-reveal" className="clean-reveal">
    <div className="clean-reveal-veil" aria-hidden="true" />
    <button className="clean-reveal-skip" type="button" aria-label="Passer l’animation d’ouverture">Passer</button>
  </div>;
}
