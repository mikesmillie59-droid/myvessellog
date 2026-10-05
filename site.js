/* =====================================================================
   SETTINGS: the only two lines you need to change
   1. Paste your Formspree form address between the quotes,
      e.g. 'https://formspree.io/f/abcdwxyz'
   2. Paste your Cloudflare Web Analytics token between the quotes.
   Until these are filled in, the sign-up box stays hidden and no
   visitor counting happens, so it is safe to upload as-is.
   ===================================================================== */
var SIGNUP_FORM_URL = 'https://formspree.io/f/xppqagqr';
var CLOUDFLARE_TOKEN = 'e96c389baedb459bb6ef7ae94aff0505';

(function () {
  const menuButton = document.querySelector('.menu-toggle');
  const tabs = document.querySelector('.page-tabs');

  if (menuButton && tabs) {
    menuButton.addEventListener('click', function () {
      const open = tabs.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });
  }

  document.querySelectorAll('[data-stripe-placeholder]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      event.preventDefault();
      const toast = document.getElementById('stripeToast');
      if (!toast) return;
      toast.textContent = 'The Stripe payment link for ' + link.dataset.stripePlaceholder + ' still needs to be added.';
      toast.classList.add('show');
      clearTimeout(window.stripeToastTimer);
      window.stripeToastTimer = setTimeout(function () {
        toast.classList.remove('show');
      }, 3500);
    });
  });

  document.querySelectorAll('[data-year]').forEach(function (node) {
    node.textContent = new Date().getFullYear();
  });

  /* ---- Visitor counter (Cloudflare Web Analytics) ---- */
  if (CLOUDFLARE_TOKEN && CLOUDFLARE_TOKEN.indexOf('PASTE_') !== 0) {
    var cf = document.createElement('script');
    cf.defer = true;
    cf.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    cf.setAttribute('data-cf-beacon', JSON.stringify({ token: CLOUDFLARE_TOKEN }));
    document.body.appendChild(cf);
  }

  /* ---- Email sign-up (Formspree) ---- */
  var signupReady = SIGNUP_FORM_URL && SIGNUP_FORM_URL.indexOf('https://formspree.io/') === 0;
  document.querySelectorAll('[data-signup-section]').forEach(function (section) {
    section.hidden = !signupReady;
  });
  document.querySelectorAll('form[data-signup]').forEach(function (form) {
    form.action = SIGNUP_FORM_URL;
    form.method = 'POST';
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var msg = form.querySelector('.signup-msg');
      var email = form.querySelector('input[type="email"]');
      var button = form.querySelector('button[type="submit"]');
      function say(text, kind) { msg.textContent = text; msg.className = 'signup-msg ' + (kind || ''); }
      if (!email.value || !email.checkValidity()) { say('Please enter a valid email address.', 'err'); email.focus(); return; }
      var data = new FormData(form);
      data.append('page', location.pathname);
      button.disabled = true;
      say('Signing you up…');
      fetch(SIGNUP_FORM_URL, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw new Error('bad');
          form.querySelector('.signup-row').hidden = true;
          say("Thanks, you're on the list. Fair winds!", 'ok');
        })
        .catch(function () {
          button.disabled = false;
          say('Sorry, that didn\u2019t go through. Please try again, or email mike@myvessellog.com.', 'err');
        });
    });
  });
})();
