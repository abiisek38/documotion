/* DocuMotion shared chrome.
   One place for the navigation bar, footer, install prompt, service-worker
   registration, toasts and the before/after file-size readout.

   Usage on a page:
     <script src="site-chrome.js" data-nav></script>   -> injects the nav right here
     <script src="site-chrome.js"></script>            -> just defines window.DocuChrome */
(() => {
  if (window.DocuChrome) return;

  const self = document.currentScript;
  /* The workspace skin belongs only to individual tool pages. Loading it on
     the dashboard used to override the dashboard shell's sidebar spacing. */
  if (self && self.hasAttribute('data-nav')) {
    const sharedStyle = document.createElement('link');
    sharedStyle.rel = 'stylesheet';
    sharedStyle.href = 'workspace-tools.css';
    document.head.appendChild(sharedStyle);
  }

  const NAV = `<nav class="nav workspace-nav" aria-label="Main navigation">
    <a class="logo" href="index.html" aria-label="DocuMotion home"><span class="brand-mark" aria-hidden="true"><img src="icons/documotion-mark.svg" alt=""></span><span class="brand-name">DocuMotion</span></a>
    <div class="navlinks">
      <a href="index.html#dashboard">Dashboard</a><a href="index.html#document">Documents</a><a href="index.html#pdf">PDF tools</a><a href="index.html#image">Images</a><a href="index.html#creator">Creator</a>
    </div>
    <button class="back install-btn" data-install type="button" hidden>Install app</button>
    <a class="back workspace-back" href="index.html">← Workspace</a>
  </nav>`;
  const FOOTER = `<footer class="footer"><a class="logo footer-logo" href="index.html">Docu<span>Motion</span><i class="logo-dot"></i></a><p>Everything on this page runs in your browser.</p><span></span></footer>`;

  /* ---------- file-size helpers ---------- */
  const fmt = bytes => bytes < 1024 ? `${bytes} B` : bytes < 1048576 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1048576).toFixed(1)} MB`;
  const percent = (before, after) => before ? Math.round((after - before) / before * 100) : 0;

  /* "4.2 MB → 1.1 MB (−74%)" */
  function sizeSummary(before, after) {
    const pct = percent(before, after);
    return `${fmt(before)} → ${fmt(after)} (${pct === 0 ? '0%' : (pct < 0 ? '−' : '+') + Math.abs(pct) + '%'})`;
  }

  /* Renders (or updates) a Before / After card directly after `anchor`. */
  function sizeResult(anchor, before, after) {
    let box = document.getElementById('sizeResult');
    if (!box) {
      box = document.createElement('div');
      box.id = 'sizeResult';
      box.setAttribute('role', 'status');
      anchor.insertAdjacentElement('afterend', box);
    }
    const pct = percent(before, after);
    const label = pct < 0 ? `−${Math.abs(pct)}% smaller` : pct > 0 ? `+${pct}% larger` : 'No change';
    const ratio = before ? Math.max(2, Math.min(100, after / before * 100)) : 100;
    box.className = 'size-result ' + (after < before ? 'is-smaller' : after > before ? 'is-larger' : 'is-same');
    box.innerHTML = `<div class="size-figures"><span><small>Before</small><b>${fmt(before)}</b></span><i aria-hidden="true">→</i><span><small>After</small><b>${fmt(after)}</b></span><strong class="size-delta">${label}</strong></div><div class="size-bar" aria-hidden="true"><span style="width:${ratio}%"></span></div>`;
    return box;
  }
  const clearSizeResult = () => document.getElementById('sizeResult')?.remove();

  /* ---------- toast (inline styles so it also works on pages without studio.css) ---------- */
  function toast(message, ms = 3600) {
    const el = document.createElement('div');
    el.setAttribute('role', 'status');
    el.textContent = message;
    el.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:200;max-width:calc(100% - 32px);padding:11px 16px;border-radius:11px;background:#1a263d;color:#f7f6fb;border:1px solid #46536c;box-shadow:0 12px 34px rgba(0,0,0,.35);font:600 13px/1.4 "DM Sans",system-ui,sans-serif;text-align:center';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), ms);
  }

  /* ---------- install prompt ---------- */
  let deferredInstall = null;
  let appInstalled = window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;
  const syncInstall = () => document.querySelectorAll('[data-install]').forEach(button => {
    button.hidden = false;
    button.disabled = !!appInstalled;
    button.textContent = appInstalled ? 'App installed' : 'Install app';
    button.setAttribute('aria-label', appInstalled ? 'DocuMotion is installed' : 'Install DocuMotion app');
  });
  addEventListener('beforeinstallprompt', event => { event.preventDefault(); deferredInstall = event; syncInstall(); });
  addEventListener('appinstalled', () => { appInstalled = true; deferredInstall = null; syncInstall(); });
  document.addEventListener('click', async event => {
    const button = event.target.closest?.('[data-install]');
    if (!button || appInstalled) return;
    if (deferredInstall) {
      const promptEvent = deferredInstall;
      deferredInstall = null;
      syncInstall();
      promptEvent.prompt();
      try { await promptEvent.userChoice; } catch (_) {}
      return;
    }
    const ua = navigator.userAgent || '';
    let message = 'To install DocuMotion, open your browser menu and choose Install app or Create shortcut.';
    if (/iPhone|iPad|iPod/i.test(ua)) {
      message = 'On iPhone or iPad: tap Share, then choose “Add to Home Screen”.';
    } else if (/Android/i.test(ua)) {
      message = 'On Android: open your browser menu and choose “Install app” or “Add to Home screen”.';
    } else if (/Edg/i.test(ua)) {
      message = 'In Microsoft Edge: open Settings and more, then Apps → Install this site as an app.';
    } else if (!/Chrome/i.test(ua)) {
      message = 'For the best install experience, open DocuMotion in Chrome or Edge, then use the browser menu to install it.';
    }
    toast(message, 6500);
  });
  document.addEventListener('DOMContentLoaded', syncInstall);

  /* ---------- offline awareness ---------- */
  addEventListener('offline', () => toast(navigator.serviceWorker?.controller ? 'You’re offline — tools you’ve already opened still work.' : 'You’re offline.'));
  addEventListener('online', () => toast('Back online.'));

  /* ---------- service worker (needs https or localhost) ---------- */
  const secure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if ('serviceWorker' in navigator && secure) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }

  window.DocuChrome = {nav: () => NAV, footer: () => FOOTER, fmt, sizeSummary, sizeResult, clearSizeResult, toast};

  /* ---------- help assistant (assistant.js) ---------- */
  const loadAssistant = () => {
    if (window.DOCUCREATOR_NO_ASSISTANT || document.querySelector('script[data-assistant]')) return;
    const script = document.createElement('script');
    script.src = 'assistant.js';
    script.dataset.assistant = '';
    document.head.appendChild(script);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', loadAssistant); else loadAssistant();

  /* ---------- inject the nav where the script tag sits ---------- */
  if (self && self.hasAttribute('data-nav')) self.insertAdjacentHTML('beforebegin', NAV);
})();
