(() => {
  const KEY = 'documotion-recent-tools-v1';
  const section = document.getElementById('recentSection');
  const root = document.getElementById('recentTools');
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]').filter(x => x && x.title && x.href).slice(0, 4); } catch { return []; } };
  const save = items => { try { localStorage.setItem(KEY, JSON.stringify(items.slice(0, 4))); } catch {} };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function render() {
    const items = read();
    section.hidden = !items.length;
    root.innerHTML = items.map(item => `<a class="recent-tool" href="${esc(item.href)}"><span class="recent-icon">${esc(item.icon || '↗')}</span><span><b>${esc(item.title)}</b><small>Open again <span aria-hidden="true">→</span></small></span></a>`).join('');
  }
  document.addEventListener('click', event => {
    if (event.target.closest('.tool-info')) return;
    const card = event.target.closest('.tool-card');
    if (!card) return;
    const item = {title: card.querySelector('h4')?.textContent?.trim(), href: card.querySelector('.tool-card-link')?.getAttribute('href'), icon: card.querySelector('.tool-icon')?.textContent?.trim()};
    if (!item.title || !item.href) return;
    save([item, ...read().filter(x => x.href !== item.href)]);
  });
  document.getElementById('clearRecent')?.addEventListener('click', () => { save([]); render(); });
  render();
})();
