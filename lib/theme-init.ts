export const THEME_KEY = 'ai_pamati_theme_v1';

// Run before the body paints so saved colors and type size also apply to static HTML.
export const themeInitScript = `(() => {
  try {
    const settings = JSON.parse(localStorage.getItem('${THEME_KEY}'));
    if (!settings) return;
    const root = document.documentElement;
    if (settings.preference === 'dark' ||
        (settings.preference === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)) {
      root.classList.add('dark');
    }
    if (settings.fontScale === 'sm' || settings.fontScale === 'lg') {
      root.dataset.fontScale = settings.fontScale;
    }
    if (settings.reducedMotion === true) root.dataset.reducedMotion = 'true';
  } catch {}
})();`;
