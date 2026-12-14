(() => {
  const globalSearch = document.getElementById('globalToolSearch');
  const toolSearch = document.getElementById('toolSearch');
  if (globalSearch && toolSearch) {
    globalSearch.addEventListener('input', () => {
      toolSearch.value = globalSearch.value;
      toolSearch.dispatchEvent(new Event('input', {bubbles:true}));
    });
    toolSearch.addEventListener('input', () => {
      if (globalSearch.value !== toolSearch.value) globalSearch.value = toolSearch.value;
    });
    globalSearch.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        document.getElementById('tools')?.scrollIntoView({behavior:'smooth'});
        toolSearch.focus();
      }
    });
  }
  document.querySelectorAll('a[href="#document"],a[href="#pdf"],a[href="#image"],a[href="#creator"]').forEach(link => {
    link.addEventListener('click', event => {
      const key = link.getAttribute('href').slice(1);
      const filter = document.querySelector(`[data-filter="${key}"]`);
      if (!filter) return;
      event.preventDefault();
      filter.click();
      document.getElementById('tools')?.scrollIntoView({behavior:'smooth'});
    });
  });
  document.querySelectorAll('[data-open-assistant]').forEach(button => {
    button.addEventListener('click', () => {
      if (window.DocuAssistant?.open) window.DocuAssistant.open();
      else {
        const launcher = document.querySelector('#dc-assistant');
        launcher?.shadowRoot?.querySelector('.launch')?.click();
      }
    });
  });
  const count = document.getElementById('statToolCount');
  const resultCount = document.getElementById('resultCount');
  if (count && resultCount) {
    const observer = new MutationObserver(() => {
      const match = resultCount.textContent.match(/\d+/);
      if (match) count.textContent = match[0];
    });
    observer.observe(resultCount, {childList:true,subtree:true,characterData:true});
  }
})();