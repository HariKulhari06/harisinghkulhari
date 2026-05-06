(function () {
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let observer = null;

  function ensureObserver() {
    if (observer || reduced) return observer;
    observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    return observer;
  }

  function scan() {
    const els = document.querySelectorAll('[data-animate]:not(.in-view)');
    if (!els.length) return;
    if (reduced) {
      els.forEach(function (el) { el.classList.add('in-view'); });
      return;
    }
    const obs = ensureObserver();
    els.forEach(function (el) {
      if (!el.dataset.animateObserved) {
        obs.observe(el);
        el.dataset.animateObserved = '1';
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scan);
  } else {
    scan();
  }

  // Re-scan when content.js renders dynamic content or when partials inject header/footer.
  document.addEventListener('content:rendered', scan);
  document.addEventListener('partials:loaded', scan);
})();
