// Exécuté dans le head avant le premier affichage, y compris pour les pages statiques.
const source = `(() => {
  const root = document.documentElement;
  const preference = window.matchMedia('(prefers-color-scheme: dark)');
  const stored = () => {
    try { return localStorage.getItem('cleanicall-theme'); }
    catch { return null; }
  };
  const apply = () => {
    const value = stored();
    root.dataset.theme = value === 'dark' || value === 'light' ? value : preference.matches ? 'dark' : 'light';
  };
  apply();
  preference.addEventListener('change', () => {
    if (!stored()) apply();
  });
  window.addEventListener('storage', event => {
    if (event.key === 'cleanicall-theme' || event.key === null) apply();
  });
})();`;

export function ThemeInit() {
  return <script dangerouslySetInnerHTML={{ __html: source }} />;
}
