(function () {
  const KEY = 'theme';
  const root = document.documentElement;

  function apply(value) {
    root.setAttribute('data-theme', value);
  }

  function current() {
    return root.getAttribute('data-theme') || 'dark';
  }

  function set(value) {
    apply(value);
    try { localStorage.setItem(KEY, value); } catch (_) {}
    syncToggleButton();
  }

  function toggle() {
    set(current() === 'dark' ? 'light' : 'dark');
  }

  function syncToggleButton() {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    const isLight = current() === 'light';
    btn.setAttribute('aria-pressed', String(isLight));
    btn.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
  }

  // Initial apply (run early so we don't flash the wrong theme)
  let saved = 'dark';
  try { saved = localStorage.getItem(KEY) || 'dark'; } catch (_) {}
  apply(saved);

  document.addEventListener('partials:loaded', function () {
    const btn = document.getElementById('theme-toggle');
    if (btn) btn.addEventListener('click', toggle);
    syncToggleButton();
  });

  window.__theme = { set, toggle, current };
})();
