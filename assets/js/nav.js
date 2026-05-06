(function () {
  function currentPageKey() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    const file = path.replace('.html', '') || 'index';
    return file;
  }

  function highlightCurrent() {
    const key = currentPageKey();
    const links = document.querySelectorAll('.site-nav a[data-nav]');
    links.forEach(function (a) {
      if (a.getAttribute('data-nav') === key) {
        a.setAttribute('aria-current', 'page');
        a.classList.add('is-current');
      }
    });
  }

  function bindSmoothScroll() {
    document.addEventListener('click', function (e) {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href').slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.replaceState(null, '', '#' + id);
    });
  }

  function bindScrollSpy() {
    const root = document.querySelector('[data-spy]');
    if (!root) return;
    const sections = Array.from(root.querySelectorAll('section[id]'));
    if (!sections.length) return;
    const links = Array.from(document.querySelectorAll('a[href^="#"]'));
    const linkById = {};
    links.forEach(function (a) {
      const id = a.getAttribute('href').slice(1);
      if (id) linkById[id] = a;
    });
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        Object.values(linkById).forEach(function (a) { a.classList.remove('is-current'); });
        if (linkById[id]) linkById[id].classList.add('is-current');
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });
    sections.forEach(function (s) { observer.observe(s); });
  }

  document.addEventListener('partials:loaded', highlightCurrent);
  bindSmoothScroll();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindScrollSpy);
  } else {
    bindScrollSpy();
  }
})();
