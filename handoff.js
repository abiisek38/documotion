/* DocuCreator file handoff.
   The index page stores dropped files in IndexedDB, then opens a tool page.
   Every tool page loads this script; if a handoff is waiting for that page,
   the file is placed into the tool's own file input (or text box) exactly as if
   the person had chosen it themselves. Files never leave the device. */
(() => {
  const DB = 'docucreator-handoff', STORE = 'pending', KEY = 'pending', TTL = 5 * 60 * 1000;

  const openDb = () => new Promise((resolve, reject) => {
    if (!window.indexedDB) return reject(new Error('IndexedDB unavailable'));
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  const page = () => (location.pathname.split('/').pop() || 'index.html');

  async function put(files, target) {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put({target, files: [...files], ts: Date.now()}, KEY);
      tx.oncomplete = resolve;
      tx.onerror = tx.onabort = () => reject(tx.error);
    });
    db.close();
  }

  /* Returns the waiting handoff only if it is fresh and meant for this page. */
  async function take(forPage) {
    const db = await openDb();
    const record = await new Promise((resolve, reject) => {
      const request = db.transaction(STORE).objectStore(STORE).get(KEY);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    if (!record) { db.close(); return null; }
    const fresh = Date.now() - record.ts < TTL;
    if (fresh && record.target !== forPage) { db.close(); return null; }
    await new Promise(resolve => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(KEY);
      tx.oncomplete = tx.onerror = tx.onabort = resolve;
    });
    db.close();
    return fresh ? record : null;
  }

  function accepts(input, file) {
    const accept = (input.getAttribute('accept') || '').split(',').map(item => item.trim().toLowerCase()).filter(Boolean);
    if (!accept.length) return true;
    const name = file.name.toLowerCase(), type = (file.type || '').toLowerCase();
    return accept.some(rule => rule.startsWith('.') ? name.endsWith(rule) : rule.endsWith('/*') ? type.startsWith(rule.slice(0, -1)) : type === rule);
  }

  const say = message => window.DocuChrome ? DocuChrome.toast(message) : null;

  async function apply() {
    let record;
    try { record = await take(page()); } catch { return; }
    if (!record || !record.files.length) return;
    const files = record.files, first = files[0];

    /* Text files go into the page's text box. */
    const textTarget = document.querySelector('#content, #toolText, #editor, #documentContent');
    const isText = first.type === 'text/plain' || first.type === 'text/markdown' || /\.(txt|md)$/i.test(first.name);
    if (isText && textTarget) {
      const text = await first.text();
      if ('value' in textTarget) textTarget.value = text; else textTarget.innerText = text;
      textTarget.dispatchEvent(new Event('input', {bubbles: true}));
      say(`Loaded ${first.name}`);
      return;
    }

    /* Everything else goes into the first file input that accepts it. */
    const input = [...document.querySelectorAll('input[type=file]')].find(candidate => files.some(file => accepts(candidate, file)));
    if (!input) return;
    const usable = files.filter(file => accepts(input, file));
    const chosen = input.multiple ? usable : usable.slice(0, 1);
    const transfer = new DataTransfer();
    chosen.forEach(file => transfer.items.add(file));
    input.files = transfer.files;
    input.dispatchEvent(new Event('change', {bubbles: true}));
    say(chosen.length === 1 ? `Loaded ${chosen[0].name}` : `Loaded ${chosen.length} files`);
  }

  window.DocuHandoff = {put, take, apply};
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
})();
