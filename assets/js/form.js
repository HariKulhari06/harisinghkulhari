(function () {
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const FALLBACK_EMAIL = 'hello@aaravmehta.dev';

  function init() {
    const form = document.querySelector('form[data-contact]');
    if (!form) return;
    const status = form.querySelector('.form__status');

    function setStatus(state, msg) {
      if (!status) return;
      status.setAttribute('data-state', state);
      status.textContent = '';
      if (typeof msg === 'string') {
        status.textContent = msg;
      } else if (msg) {
        status.appendChild(msg);
      }
    }

    function buildMailtoFallback(name, email, message) {
      const subject = encodeURIComponent('Portfolio contact from ' + (name || 'someone'));
      const body = encodeURIComponent((message || '') + '\n\n— ' + (name || '') + (email ? ' <' + email + '>' : ''));
      const link = document.createElement('a');
      link.href = 'mailto:' + FALLBACK_EMAIL + '?subject=' + subject + '&body=' + body;
      link.textContent = 'email me directly';
      const wrap = document.createDocumentFragment();
      wrap.appendChild(document.createTextNode("Couldn't send — "));
      wrap.appendChild(link);
      wrap.appendChild(document.createTextNode(' instead.'));
      return wrap;
    }

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      const data = new FormData(form);
      const name = (data.get('name') || '').toString().trim();
      const email = (data.get('email') || '').toString().trim();
      const message = (data.get('message') || '').toString().trim();
      const honeypot = (data.get('company') || '').toString();
      if (honeypot) return; // bot

      if (!name || !email || !message) {
        setStatus('error', 'Please fill in all fields.');
        return;
      }
      if (!EMAIL_RE.test(email)) {
        setStatus('error', 'That email address looks off — please double-check.');
        return;
      }

      setStatus('sending', 'Sending…');
      try {
        const res = await fetch(form.action, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: data
        });
        if (res.ok) {
          form.reset();
          setStatus('success', 'Thanks — your message is on its way.');
        } else {
          setStatus('error', buildMailtoFallback(name, email, message));
        }
      } catch (_) {
        setStatus('error', buildMailtoFallback(name, email, message));
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
