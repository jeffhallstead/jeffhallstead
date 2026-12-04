/* Email gate for the free guides under /resources.
 *
 * Loaded (deferred, BEFORE assets/subscribe.js) by each guide page. It builds a
 * modal holding an ordinary .subscribe-form, so the signup itself (honeypot,
 * Turnstile, beehiiv, GA4 sign_up event) is the exact same path as the footer
 * band. subscribe.js picks the form up because this script has already put it
 * in the DOM by the time subscribe.js runs.
 *
 * Unlocking: a successful signup sets a localStorage flag shared by every
 * guide, so a reader gives their email once. Links from the newsletter can add
 * ?unlock=1 so subscribers coming from an email never see the gate.
 *
 * This is a soft gate. The guide text is in the HTML (so search engines and
 * people with JavaScript off still get it); the gate only stands between a
 * normal visitor and the page.
 */
(function () {
  'use strict';

  var KEY = 'jh_resources_unlocked';

  function unlocked() {
    try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }
  function remember() {
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
  }

  if (/[?&]unlock=1(&|$)/.test(location.search)) remember();
  if (unlocked()) return;

  var h1 = document.querySelector('h1');
  var title = h1 ? h1.textContent.trim() : 'this guide';

  var css =
    'html.rg-locked,html.rg-locked body{overflow:hidden;}' +
    '.rg-overlay{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:24px;' +
      'background:rgba(12,11,10,0.72);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);' +
      'opacity:1;transition:opacity 0.4s ease;}' +
    '.rg-overlay.rg-out{opacity:0;pointer-events:none;}' +
    '.rg-card{width:100%;max-width:480px;background:var(--bg-mid,#14120f);border:1px solid var(--border-subtle,rgba(255,255,255,0.1));' +
      'border-top:2px solid var(--accent,#e65648);border-radius:2px;padding:40px 36px 32px;box-shadow:0 24px 80px rgba(0,0,0,0.55);}' +
    '.rg-eyebrow{font-family:var(--font-ui);font-weight:600;font-size:10px;letter-spacing:0.16em;text-transform:uppercase;color:var(--accent,#e65648);margin-bottom:14px;}' +
    '.rg-title{font-family:var(--font-display);font-weight:700;font-size:26px;line-height:1.15;letter-spacing:-0.015em;color:var(--text-primary,#fff);margin:0 0 14px;}' +
    '.rg-text{font-size:14px;line-height:1.7;color:var(--text-secondary);margin:0 0 24px;}' +
    '.rg-card .subscribe-form{display:flex;}' +
    '.rg-card .subscribe-form input[type="email"]{flex:1;min-width:0;}' +
    '.rg-card .subscribe-sent{display:none;margin-top:12px;font-family:var(--font-ui);font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:var(--accent,#e65648);}' +
    '.rg-fine{margin-top:18px;font-size:12px;line-height:1.6;color:var(--text-tertiary);}' +
    '.rg-fine a{color:var(--text-tertiary);text-underline-offset:3px;}' +
    '.rg-fine a:hover{color:var(--text-secondary);}' +
    '@media(max-width:520px){.rg-card{padding:32px 22px 26px;}.rg-title{font-size:22px;}' +
      '.rg-card .subscribe-form{flex-direction:column;gap:10px;}' +
      '.rg-card .subscribe-form input[type="email"]{border-right:1px solid var(--border-interactive)!important;}}';

  var style = document.createElement('style');
  style.id = 'resource-gate-style';
  style.textContent = css;
  document.head.appendChild(style);

  var overlay = document.createElement('div');
  overlay.className = 'rg-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'rg-title');
  overlay.setAttribute('aria-describedby', 'rg-text');
  overlay.innerHTML =
    '<div class="rg-card">' +
      '<div class="rg-eyebrow">Free guide</div>' +
      '<h2 class="rg-title" id="rg-title"></h2>' +
      '<p class="rg-text" id="rg-text">Enter your email to read the full guide free. You’ll also get ' +
        'The Branded Entertainment Brief, my weekly digest of branded entertainment news and content strategy. ' +
        'Unsubscribe anytime.</p>' +
      '<form class="subscribe-form" data-source="resource-gate">' +
        '<label for="rg-email" class="sr-only">Email address</label>' +
        '<input type="email" id="rg-email" name="email" placeholder="your@email.com" autocomplete="email" required>' +
        '<button type="submit">Read the guide →</button>' +
      '</form>' +
      '<div class="subscribe-sent"></div>' +
      '<p class="rg-fine">Already a subscriber? Enter the same email to unlock it. ' +
        '<a href="/resources.html">Back to all resources</a></p>' +
    '</div>';
  overlay.querySelector('.rg-title').textContent = title;

  /* Everything else on the page is made inert while the gate is up, so
   * keyboard and screen-reader users can't tab or read behind it. */
  var hidden = [];
  function lock() {
    Array.prototype.forEach.call(document.body.children, function (el) {
      if (el === overlay || el.tagName === 'SCRIPT') return;
      el.setAttribute('inert', '');
      el.setAttribute('aria-hidden', 'true');
      hidden.push(el);
    });
    document.documentElement.classList.add('rg-locked');
  }
  function unlock() {
    hidden.forEach(function (el) { el.removeAttribute('inert'); el.removeAttribute('aria-hidden'); });
    hidden = [];
    document.documentElement.classList.remove('rg-locked');
    overlay.classList.add('rg-out');
    setTimeout(function () { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); }, 450);
  }

  overlay.addEventListener('subscribe:success', function () {
    remember();
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'resource_unlock', { guide: title, page_path: location.pathname });
    }
    setTimeout(unlock, 1400);
  });

  document.body.appendChild(overlay);
  lock();
  setTimeout(function () {
    var input = overlay.querySelector('input[type=email]');
    if (input) try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
  }, 50);
})();
