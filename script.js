/* ============================================================
   A-ZYZZ  |  script.js
   Static site behaviours. No dependencies.
   ============================================================ */

/* ------------------------------------------------------------ Config */
/* Replace BACKUP_ENDPOINT with your Formspree, Google Sheets or form
   endpoint. While it still contains [YOUR_FORM_ID] the backup step is
   skipped and the enquiry still goes to WhatsApp.                   */
const CONFIG = {
  whatsapp: 'https://wa.me/254748116805',
  instagram: 'https://www.instagram.com/azyzz_2.0/',
  tiktok: 'https://www.tiktok.com/@[YOUR_TIKTOK_HANDLE]',
  backupEndpoint: 'https://formspree.io/f/[YOUR_FORM_ID]',
  usdToKes: '[USD_TO_KES_RATE]',
  portfolio: 'https://jibransheikh.binboi.biz'
};

const PREFILL = 'Hi Aziz, I would like to book a free 15-minute call.';
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------ Analytics placeholder
   Uncomment the Plausible snippet in index.html and set your domain, then
   these events are picked up automatically. Meta Pixel: replace [META_PIXEL_ID]. */
function track(name, props) {
  if (typeof window.plausible === 'function') {
    window.plausible(name, { props: props || {} });
  }
}

/* ------------------------------------------------------------ WhatsApp links */
(function wireWhatsApp() {
  const prefill = '?text=' + encodeURIComponent(PREFILL);
  document.querySelectorAll('[data-wa]').forEach(function (el) {
    el.href = CONFIG.whatsapp + prefill;
    el.setAttribute('target', '_blank');
    el.setAttribute('rel', 'noopener noreferrer');
    el.addEventListener('click', function () {
      track('WhatsApp Click', { source: el.dataset.wa || 'link' });
    });
  });
})();

/* ------------------------------------------------------------ Tracked CTAs */
document.querySelectorAll('[data-track]').forEach(function (el) {
  el.addEventListener('click', function () {
    if (el.hasAttribute('data-wa')) return;
    track('CTA Click', { label: el.dataset.track });
  });
});

/* ------------------------------------------------------------ Currency toggle */
(function currencyToggle() {
  const buttons = document.querySelectorAll('[data-currency]');
  const values = document.querySelectorAll('[data-currency-value]');
  if (!buttons.length || !values.length) return;

  const rate = Number(CONFIG.usdToKes);
  const rateReady = Number.isFinite(rate) && rate > 0;
  const note = document.getElementById('rateNote');
  let saved;

  try { saved = localStorage.getItem('azyzz-currency'); } catch (_) {}
  if (saved !== 'kes' && saved !== 'usd') saved = rateReady ? 'kes' : 'usd';

  function money(usd, currency) {
    if (currency === 'usd') return '$' + usd.toLocaleString('en-US');
    if (!rateReady) return 'KES [USD_TO_KES_RATE × ' + usd + ']';
    return 'KES ' + Math.round(usd * rate).toLocaleString('en-KE');
  }

  function render(currency) {
    values.forEach(function (el) {
      el.textContent = money(Number(el.dataset.usd), currency);
    });
    buttons.forEach(function (btn) {
      const active = btn.dataset.currency === currency;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    if (note) {
      note.textContent = rateReady
        ? 'KES shown at ' + rate.toLocaleString('en-KE') + ' per US$1.'
        : 'KES rate: [USD_TO_KES_RATE] per US$1.';
    }
    try { localStorage.setItem('azyzz-currency', currency); } catch (_) {}
  }

  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      render(btn.dataset.currency);
      track('Currency Toggle', { currency: btn.dataset.currency.toUpperCase() });
    });
  });

  render(saved);
})();

/* ------------------------------------------------------------ Theme toggle */
(function themeToggle() {
  const root = document.documentElement;
  const button = document.getElementById('themeToggle');
  if (!button) return;

  const icon = button.querySelector('.theme-icon');
  const label = button.querySelector('.theme-label');
  const meta = document.querySelector('meta[name="theme-color"]');

  function apply(theme) {
    const dark = theme === 'dark';
    root.setAttribute('data-theme', theme);
    button.setAttribute('aria-pressed', String(dark));
    button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    if (icon) icon.textContent = dark ? '☀' : '☾';
    if (label) label.textContent = dark ? 'Light' : 'Dark';
    if (meta) meta.setAttribute('content', dark ? '#0a0a0a' : '#f5f2ea');
    try { localStorage.setItem('azyzz-theme', theme); } catch (_) {}
  }

  apply(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
  button.addEventListener('click', function () {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    apply(next);
    track('Theme Toggle', { theme: next });
  });
})();

/* ------------------------------------------------------------ Binary shuffle */
(function binaryShuffle() {
  const strip = document.querySelector('.binary-strip');
  const code = strip ? strip.querySelector('.binary-code') : null;
  if (!strip || !code || REDUCED_MOTION) return;

  const original = code.textContent;
  let timer;

  function scramble() {
    window.clearInterval(timer);
    let frame = 0;
    timer = window.setInterval(function () {
      code.textContent = original.split('').map(function (char) {
        return char === ' ' ? ' ' : (Math.random() > 0.5 ? '1' : '0');
      }).join('');
      frame += 1;
      if (frame >= 10) {
        window.clearInterval(timer);
        code.textContent = original;
      }
    }, 55);
  }

  function reset() {
    window.clearInterval(timer);
    code.textContent = original;
  }

  strip.addEventListener('mouseenter', scramble);
  strip.addEventListener('focus', scramble);
  strip.addEventListener('mouseleave', reset);
  strip.addEventListener('blur', reset);
})();

/* ------------------------------------------------------------ Keyboard easter egg */
(function easterEgg() {
  const secret = 'dasmad';
  let buffer = '';
  let lastOpen = 0;

  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const el = e.target;
    if (el && typeof el.matches === 'function' && (el.matches('input, textarea, select') || el.isContentEditable)) return;
    if (!/^[a-zA-Z]$/.test(e.key)) { buffer = ''; return; }

    buffer = (buffer + e.key.toLowerCase()).slice(-secret.length);
    if (buffer !== secret) return;

    buffer = '';
    if (Date.now() - lastOpen < 2500) return;
    lastOpen = Date.now();
    window.open(CONFIG.portfolio, '_blank', 'noopener,noreferrer');
    track('Easter Egg', { term: secret });
  });
})();

/* ------------------------------------------------------------ Package tabs */
(function packageTabs() {
  const tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  if (!tabs.length) return;

  function select(tab, focus) {
    tabs.forEach(function (item) {
      const active = item === tab;
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
      const panel = document.getElementById(item.getAttribute('aria-controls'));
      if (panel) panel.hidden = !active;
    });
    if (focus) tab.focus();
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      select(tab, false);
      track('Package Tab', { package: tab.textContent.trim() });
    });
    tab.addEventListener('keydown', function (e) {
      let next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = tabs[(index + 1) % tabs.length];
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = tabs[(index - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs[tabs.length - 1];
      if (!next) return;
      e.preventDefault();
      select(next, true);
    });
  });
})();

/* ------------------------------------------------------------ Back to top */
(function backToTop() {
  const button = document.getElementById('scrollTop');
  if (!button) return;

  function update() { button.classList.toggle('show', window.scrollY > 400); }
  update();
  window.addEventListener('scroll', update, { passive: true });
  button.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
    track('Back to Top');
  });
})();

/* ------------------------------------------------------------ Mobile menu */
(function mobileMenu() {
  const toggle = document.getElementById('menuToggle');
  const menu = document.getElementById('mobileMenu');
  if (!toggle || !menu) return;

  function close() {
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  }

  toggle.addEventListener('click', function () {
    const open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });

  menu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', close);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
  });
})();

/* ------------------------------------------------------------ Interest buttons */
document.querySelectorAll('[data-interest]').forEach(function (button) {
  button.addEventListener('click', function () {
    const select = document.getElementById('interest');
    if (select) select.value = button.dataset.interest;
    document.getElementById('contact').scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
    const name = document.getElementById('name');
    if (name) window.setTimeout(function () { name.focus({ preventScroll: true }); }, 500);
    track('CTA Click', { label: 'Waitlist / interest: ' + button.dataset.interest });
  });
});

/* ------------------------------------------------------------ Enquiry form */
(function enquiryForm() {
  const form = document.getElementById('enquiryForm');
  if (!form) return;

  const error = document.getElementById('formError');
  const success = document.getElementById('formSuccess');

  function value(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    success.classList.remove('show');

    const name = value('name');
    const phone = value('phone');
    if (!name || !phone) {
      error.textContent = 'Add your name and WhatsApp number so I can reply.';
      return;
    }
    error.textContent = '';

    const payload = {
      name: name,
      whatsapp: phone,
      main_goal: value('goal'),
      interested_in: value('interest'),
      experience: value('experience'),
      location: value('location'),
      best_time: value('time')
    };

    const message = [
      PREFILL,
      '',
      'Name: ' + payload.name,
      'WhatsApp: ' + payload.whatsapp,
      'Main goal: ' + payload.main_goal,
      'Interested in: ' + payload.interested_in,
      'Experience: ' + payload.experience,
      'Preferred location: ' + payload.location,
      'Best time: ' + payload.best_time
    ].join('\n');

    /* Backup lead store, when configured */
    if (CONFIG.backupEndpoint.indexOf('[YOUR_FORM_ID]') === -1) {
      fetch(CONFIG.backupEndpoint, {
        method: 'POST',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).catch(function () { /* WhatsApp still delivers the lead */ });
    }

    /* Open WhatsApp with the details ready to send */
    const url = CONFIG.whatsapp + '?text=' + encodeURIComponent(message);
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    track('Form Submit', { interest: payload.interested_in });
    success.textContent = 'Thanks, ' + name + '. Your WhatsApp message is ready. I reply within 24 hours.';
    success.classList.add('show');
    form.reset();
    if (!REDUCED_MOTION) success.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
})();

/* ------------------------------------------------------------ Scroll reveal */
(function reveal() {
  const items = document.querySelectorAll('.reveal');
  if (REDUCED_MOTION || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  items.forEach(function (el) { observer.observe(el); });
})();

/* ------------------------------------------------------------ Year */
document.getElementById('year').textContent = new Date().getFullYear();
