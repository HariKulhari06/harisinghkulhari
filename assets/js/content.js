(function () {
  // Map page filename -> JSON data file
  const PAGES = {
    'index':       'home',
    '':            'home',
    'projects':    'projects',
    'skills':      'skills',
    'experience':  'experience',
    'contact':     'contact'
  };

  function currentPageKey() {
    const file = (location.pathname.split('/').pop() || 'index').replace('.html', '');
    return PAGES[file] != null ? PAGES[file] : 'home';
  }

  async function loadJSON(url) {
    try {
      const res = await fetch(url, { cache: 'no-cache' });
      if (!res.ok) throw new Error(url + ' -> ' + res.status);
      return await res.json();
    } catch (err) {
      console.warn('[content] failed to load', url, err);
      return null;
    }
  }

  // ----- helpers -----------------------------------------------------------

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const k in attrs) {
        if (k === 'class') node.className = attrs[k];
        else if (k === 'html') node.innerHTML = attrs[k];
        else if (k === 'text') node.textContent = attrs[k];
        else if (k === 'dataset') {
          for (const dk in attrs.dataset) node.dataset[dk] = attrs.dataset[dk];
        } else if (attrs[k] != null) node.setAttribute(k, attrs[k]);
      }
    }
    if (children) {
      (Array.isArray(children) ? children : [children]).forEach(function (c) {
        if (c == null) return;
        node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
      });
    }
    return node;
  }

  function setHTMLBy(selector, html) {
    document.querySelectorAll(selector).forEach(function (n) { n.innerHTML = html; });
  }
  function setTextBy(selector, text) {
    document.querySelectorAll(selector).forEach(function (n) { n.textContent = text; });
  }
  function setAttrBy(selector, attr, value) {
    document.querySelectorAll(selector).forEach(function (n) { n.setAttribute(attr, value); });
  }

  // generic data-bind walker.
  //   <span data-bind="hero.name"></span>             -> innerHTML
  //   <img data-bind="hero.photo" data-bind-attr="src"> -> set src attribute (no innerHTML)
  //   <a data-bind="cta.text" data-attr-href="cta.url"> -> innerHTML AND href attribute
  // text content is set via innerHTML so HTML entities (&mdash;, &middot;) and
  // inline tags (<strong>) inside JSON values render correctly.
  function applyBindings(root, data) {
    function lookup(path) {
      return path.split('.').reduce(function (o, k) { return o == null ? null : o[k]; }, data);
    }

    root.querySelectorAll('[data-bind]').forEach(function (node) {
      const value = lookup(node.getAttribute('data-bind'));
      if (value == null) return;
      const singleAttr = node.getAttribute('data-bind-attr');
      if (singleAttr) {
        node.setAttribute(singleAttr, value);
      } else {
        node.innerHTML = value;
      }
    });

    // Arbitrary attribute bindings via data-attr-{name}="path"
    root.querySelectorAll('*').forEach(function (node) {
      if (!node.attributes || node.attributes.length === 0) return;
      Array.from(node.attributes).forEach(function (a) {
        if (a.name.indexOf('data-attr-') !== 0) return;
        const targetAttr = a.name.slice('data-attr-'.length);
        const value = lookup(a.value);
        if (value != null) node.setAttribute(targetAttr, value);
      });
    });
  }

  // ----- icons (used by craft cards) --------------------------------------

  const ICONS = {
    speedometer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14a9 9 0 0 1 18 0"/><path d="M3 14h2M19 14h2M12 5v2M7.5 8.5l1.4 1.4M16.5 8.5l-1.4 1.4"/><path d="M12 14l5-3"/><circle cx="12" cy="14" r="1.4" fill="currentColor"/></svg>',
    accessibility: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4.5" r="2"/><path d="M3 9h18"/><path d="M9 9v3l-2 9M15 9v3l2 9"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>'
  };

  // ----- renderers --------------------------------------------------------

  function renderHeroCtas(container, ctas) {
    if (!container || !ctas) return;
    container.innerHTML = ctas.map(function (c) {
      const cls = c.primary ? 'btn btn--primary' : 'btn btn--ghost';
      return '<a class="' + cls + '" href="' + c.href + '">' + c.label + '</a>';
    }).join('');
  }

  function renderNowList(container, items) {
    if (!container) return;
    container.innerHTML = items.map(function (row) {
      return '<div class="row"><dt>' + row.label + '</dt><dd>' + row.value + '</dd></div>';
    }).join('');
  }

  function renderStats(container, items) {
    if (!container) return;
    container.innerHTML = items.map(function (s) {
      const suffix = s.suffix ? '<small>' + s.suffix + '</small>' : '';
      return '<li><span class="stats__value">' + s.value + suffix + '</span><span class="stats__label">' + s.label + '</span></li>';
    }).join('');
  }

  function renderFocus(container, label, chips) {
    if (!container) return;
    container.innerHTML =
      '<span class="focus__label">' + label + '</span>' +
      chips.map(function (c) { return '<span class="chip">' + c + '</span>'; }).join('');
  }

  function renderCraft(container, cards) {
    if (!container) return;
    container.innerHTML = cards.map(function (c, i) {
      const icon = ICONS[c.icon] || '';
      const items = c.items.map(function (it) { return '<li>' + it + '</li>'; }).join('');
      return (
        '<article class="craft-card" data-animate data-delay="' + (i + 1) + '">' +
          '<div class="craft-card__icon" aria-hidden="true">' + icon + '</div>' +
          '<h3 class="craft-card__title">' + c.title + '</h3>' +
          '<ul class="craft-card__list">' + items + '</ul>' +
        '</article>'
      );
    }).join('');
  }

  function renderOpenSource(container, items) {
    if (!container) return;
    container.innerHTML = items.map(function (it, i) {
      return (
        '<li class="os-item" data-animate data-delay="' + (i + 1) + '">' +
          '<div class="os-item__head">' +
            '<span class="os-item__name">' + it.name + '</span>' +
            '<span class="os-item__lang">' + it.lang + '</span>' +
          '</div>' +
          '<p class="os-item__desc">' + it.desc + '</p>' +
          '<div class="os-item__meta">' +
            '<span>&starf; ' + it.stars + '</span>' +
            '<span>' + it.version + '</span>' +
            '<a href="' + it.url + '" rel="noopener">' + it.label + ' &rarr;</a>' +
          '</div>' +
        '</li>'
      );
    }).join('');
  }

  function renderHighlights(container, cards) {
    if (!container) return;
    container.innerHTML = cards.map(function (c, i) {
      return (
        '<a class="card" href="' + c.href + '" data-animate data-delay="' + (i + 1) + '">' +
          '<div class="card__kicker">' + c.kicker + '</div>' +
          '<div class="card__title">' + c.title + '</div>' +
          '<p class="card__body">' + c.body + '</p>' +
          '<span class="card__arrow">' + c.arrow + '</span>' +
        '</a>'
      );
    }).join('');
  }

  function renderProjectCards(container, items) {
    if (!container) return;
    container.innerHTML = items.map(function (p, i) {
      const tags  = p.tags.map(function (t) { return '<span class="chip">' + t + '</span>'; }).join('');
      const links = p.links.map(function (l) { return '<a href="' + l.url + '" rel="noopener">' + l.label + ' &rarr;</a>'; }).join('');
      return (
        '<article class="project-card" data-animate data-delay="' + i + '">' +
          '<div class="project-card__phone">' +
            '<div class="phone" aria-hidden="true">' +
              '<div class="phone__notch"></div>' +
              '<div class="phone__screen" data-platform="' + p.platformKey + '">' +
                phoneUI(p.platformKey, p.name) +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div>' +
            '<span class="project-card__platform">' + p.platform + '</span>' +
            '<h2 class="h-card">' + p.name + '</h2>' +
            '<p class="project-card__tagline">' + p.tagline + '</p>' +
            '<p class="project-card__desc">' + p.description + '</p>' +
            '<div class="project-card__tags">' + tags + '</div>' +
            '<div class="project-card__links">' + links + '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  // platform-specific phone UI markup (kept server-style for parity with original HTML)
  function phoneUI(key, name) {
    if (key === 'ios') {
      return (
        '<div class="phone-ui phone-ui--ios">' +
          '<div class="phone-ui__statusbar"><span></span><span></span></div>' +
          '<div class="phone-ui__title">' + (name.split(' ')[0] || 'App') + '</div>' +
          '<div class="phone-ui__mood"><span></span><span></span><span></span><span></span><span></span></div>' +
          '<div class="phone-ui__entry"><i></i><b></b></div>' +
          '<div class="phone-ui__entry"><i></i><b></b></div>' +
          '<div class="phone-ui__entry"><i></i><b></b></div>' +
        '</div>'
      );
    }
    if (key === 'android') {
      return (
        '<div class="phone-ui phone-ui--android">' +
          '<div class="phone-ui__statusbar"><span></span><span></span></div>' +
          '<div class="phone-ui__appbar">' + (name.split(' ')[0] || 'App') + '</div>' +
          '<div class="phone-ui__map">' +
            '<svg viewBox="0 0 120 60" preserveAspectRatio="none" aria-hidden="true">' +
              '<polyline points="0,42 18,30 30,38 48,16 66,28 84,12 102,22 120,8" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="2"/>' +
              '<polyline points="0,42 18,30 30,38 48,16 66,28 84,12 102,22 120,8 120,60 0,60" fill="rgba(255,255,255,0.18)" stroke="none"/>' +
            '</svg>' +
          '</div>' +
          '<div class="phone-ui__stats"><span></span><span></span><span></span></div>' +
          '<div class="phone-ui__fab"></div>' +
        '</div>'
      );
    }
    // rn / default
    return (
      '<div class="phone-ui phone-ui--rn">' +
        '<div class="phone-ui__statusbar"><span></span><span></span></div>' +
        '<div class="phone-ui__avatars"><i></i><i></i><i></i><i></i></div>' +
        '<div class="phone-ui__balance"><b></b><span></span></div>' +
        '<div class="phone-ui__row"><i></i><span></span><b></b></div>' +
        '<div class="phone-ui__row"><i></i><span></span><b></b></div>' +
        '<div class="phone-ui__row"><i></i><span></span><b></b></div>' +
      '</div>'
    );
  }

  function renderSkillGroups(container, groups) {
    if (!container) return;
    container.innerHTML = groups.map(function (g, i) {
      const chips = g.chips.map(function (c) { return '<span class="chip">' + c + '</span>'; }).join('');
      return (
        '<div class="skill-group" data-animate data-delay="' + Math.min(i, 3) + '">' +
          '<div class="skill-group__label">' + g.label + '</div>' +
          '<div class="chips">' + chips + '</div>' +
        '</div>'
      );
    }).join('');
  }

  function renderTimeline(container, items) {
    if (!container) return;
    container.innerHTML = items.map(function (it, i) {
      const bullets = it.bullets.map(function (b) { return '<li>' + b + '</li>'; }).join('');
      return (
        '<li class="timeline__item" data-animate data-delay="' + i + '">' +
          '<div class="timeline__head">' +
            '<span class="timeline__role">' + it.role + '</span>' +
            '<span class="timeline__company">&middot; ' + it.company + ' &middot; ' + it.location + '</span>' +
            '<span class="timeline__dates">' + it.dates + '</span>' +
          '</div>' +
          '<ul class="timeline__bullets">' + bullets + '</ul>' +
        '</li>'
      );
    }).join('');
  }

  function renderEducationList(container, items) {
    if (!container) return;
    container.innerHTML = items.map(function (it) {
      return '<li><strong style="color: var(--text);">' + it.title + '</strong> &middot; ' + it.subtitle + '</li>';
    }).join('');
  }

  function renderChannels(container, items) {
    if (!container) return;
    container.innerHTML = items.map(function (ch) {
      const valueClass = ch.mono ? 'channel__value' : 'channel__value';
      const valueStyle = ch.mono ? '' : ' style="font-family: var(--font-sans);"';
      const inner =
        '<span class="channel__label">' + ch.label + '</span>' +
        '<span class="' + valueClass + '"' + valueStyle + '>' + ch.value + '</span>';

      if (ch.copy) {
        return (
          '<div class="channel">' +
            inner +
            '<button class="channel__copy" type="button" data-copy="' + ch.value + '">Copy</button>' +
          '</div>'
        );
      }
      if (ch.url) {
        return '<a class="channel" href="' + ch.url + '" rel="me noopener">' + inner + '</a>';
      }
      return '<div class="channel">' + inner + '</div>';
    }).join('');
  }

  // ----- page bootstrap ---------------------------------------------------

  // Module-level so partials:loaded handler can run independently of init()
  let _site = null;
  let _partialsReady = !!document.querySelector('.site-header');

  function bindSiteIfReady() {
    if (!_site || !_partialsReady) return;
    applyBindings(document, { site: _site });
  }

  document.addEventListener('partials:loaded', function () {
    _partialsReady = true;
    bindSiteIfReady();
  });

  async function init() {
    const pageKey = currentPageKey();

    const [site, page] = await Promise.all([
      loadJSON('data/site.json'),
      loadJSON('data/' + pageKey + '.json')
    ]);

    _site = site;
    bindSiteIfReady();

    if (!page) {
      document.dispatchEvent(new CustomEvent('content:rendered', { detail: { pageKey: pageKey } }));
      return;
    }

    // Generic bindings on the page (text + html + attrs)
    applyBindings(document, page);

    // Page-specific list rendering
    if (pageKey === 'home') {
      renderHeroCtas(document.querySelector('[data-render="hero-ctas"]'), page.hero.ctas);
      renderNowList(document.querySelector('[data-render="now-list"]'), page.about.now);
      renderStats(document.querySelector('[data-render="stats"]'), page.about.stats);
      renderFocus(document.querySelector('[data-render="focus"]'), page.about.focusLabel, page.about.focus);
      renderCraft(document.querySelector('[data-render="craft"]'), page.craft.cards);
      renderOpenSource(document.querySelector('[data-render="open-source"]'), page.openSource.items);
      renderHighlights(document.querySelector('[data-render="highlights"]'), page.highlights.cards);
    } else if (pageKey === 'projects') {
      renderProjectCards(document.querySelector('[data-render="projects"]'), page.items);
    } else if (pageKey === 'skills') {
      renderSkillGroups(document.querySelector('[data-render="skill-groups"]'), page.groups);
    } else if (pageKey === 'experience') {
      renderTimeline(document.querySelector('[data-render="timeline"]'), page.timeline);
      renderEducationList(document.querySelector('[data-render="education"]'), page.education.items);
    } else if (pageKey === 'contact') {
      renderChannels(document.querySelector('[data-render="channels"]'), page.channels);
    }

    document.dispatchEvent(new CustomEvent('content:rendered', { detail: { pageKey: pageKey } }));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
