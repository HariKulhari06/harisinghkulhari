(function () {
  async function injectPartial(el) {
    const name = el.getAttribute('data-include');
    if (!name) return;
    try {
      const res = await fetch('assets/partials/' + name + '.html');
      if (!res.ok) throw new Error('partial ' + name + ' status ' + res.status);
      const html = await res.text();
      el.outerHTML = html;
    } catch (err) {
      console.warn('[include] failed:', err);
      el.outerHTML = '<!-- partial ' + name + ' failed to load -->';
    }
  }

  async function run() {
    const placeholders = Array.from(document.querySelectorAll('[data-include]'));
    await Promise.all(placeholders.map(injectPartial));
    document.dispatchEvent(new CustomEvent('partials:loaded'));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
