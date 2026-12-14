/* DocuCreator global drop (index page only).
   Drop, paste or pick a file anywhere on the home page. The file type decides
   which tools are suggested, and the chosen tool opens with the file already loaded. */
(() => {
  const IMAGE_EXT = ['jpg', 'jpeg', 'png', 'webp'];
  const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
  const KINDS = {pdf: 'PDF', image: 'image', text: 'text file'};

  /* [title, description, href, handles several files] */
  const TOOLS = {
    pdf: [
      ['Merge PDFs', 'Combine files into one document', 'pdf-merge.html', true],
      ['Compress PDF', 'Reduce the file size', 'pdf-compress.html'],
      ['Split PDF', 'Extract pages or ranges', 'pdf-split.html'],
      ['Rotate PDF', 'Turn pages 90°, 180° or 270°', 'pdf-rotate.html'],
      ['PDF to text', 'Extract the selectable text', 'pdf-to-word.html'],
      ['PDF to PowerPoint', 'One text slide per page', 'pdf-to-powerpoint.html'],
      ['PDF to images', 'Export pages as JPG or PNG', 'image-tools.html?tool=pdf-images'],
      ['PDF to video', 'Turn pages into a scrolling video', 'eduscroll.html'],
      ['Edit as a new document', 'Import the text, edit, re-export', 'pdf-maker.html']
    ],
    image: [
      ['Compress image', 'Shrink toward a target size', 'image-tools.html?tool=compress'],
      ['Resize image', 'Exact pixels or a percentage', 'image-tools.html?tool=resize'],
      ['Convert format', 'JPG, PNG or WebP', 'image-tools.html?tool=convert'],
      ['Target file size', 'Land close to a size in KB', 'image-tools.html?tool=target'],
      ['Images to PDF', 'Combine photos into one PDF', 'image-tools.html?tool=images-pdf', true],
      ['Slideshow', 'Play photos one after another', 'slideshow-maker.html', true],
      ['Crop & rotate', 'Crop, turn and brighten', 'image-tools.html?tool=crop'],
      ['Signature resizer', 'A small, clear signature image', 'image-tools.html?tool=signature']
    ],
    text: [
      ['Text to PDF', 'Turn the text into a PDF', 'text-to-pdf.html'],
      ['Unicode document writer', 'Nepali, Hindi or any script, saved as PDF', 'pdfmaker.html'],
      ['Text to speech', 'Hear it read aloud', 'text-to-voiceover.html']
    ]
  };

  const esc = value => String(value).replace(/[&<>"']/g, char => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]));
  const extension = file => (file.name.split('.').pop() || '').toLowerCase();
  const sizeOf = files => window.DocuChrome ? DocuChrome.fmt(files.reduce((sum, file) => sum + file.size, 0)) : '';
  const targetPage = href => href.split('?')[0];

  function kindOf(file) {
    if (file.type === 'application/pdf' || extension(file) === 'pdf') return 'pdf';
    if (IMAGE_TYPES.includes(file.type) || IMAGE_EXT.includes(extension(file))) return 'image';
    if (file.type === 'text/plain' || file.type === 'text/markdown' || ['txt', 'md'].includes(extension(file))) return 'text';
    return 'other';
  }

  /* ---------- drag hint ---------- */
  const hint = document.createElement('div');
  hint.className = 'dc-hint';
  hint.hidden = true;
  hint.innerHTML = '<div><strong>Drop to get started</strong><span>PDF, image or text — we’ll suggest the right tool.</span></div>';
  document.body.appendChild(hint);

  /* ---------- chooser ---------- */
  let overlay = null;
  const close = () => { overlay?.remove(); overlay = null; document.removeEventListener('keydown', onKey); };
  const onKey = event => { if (event.key === 'Escape') close(); };

  function choose(files, kind, skipped) {
    close();
    const many = files.length > 1;
    const list = TOOLS[kind].slice();
    if (many) list.sort((a, b) => Number(!!b[3]) - Number(!!a[3]));
    const names = files.slice(0, 3).map(file => esc(file.name)).join(', ') + (files.length > 3 ? ` +${files.length - 3} more` : '');
    const heading = many ? `${files.length} ${KINDS[kind]}s` : `1 ${KINDS[kind]}`;

    overlay = document.createElement('div');
    overlay.className = 'dc-overlay';
    overlay.innerHTML = `<div class="dc-modal" role="dialog" aria-modal="true" aria-labelledby="dcTitle">
      <button class="dc-close" type="button" aria-label="Close">×</button>
      <div class="eyebrow">FILE DETECTED</div>
      <h2 id="dcTitle">${heading}</h2>
      <p class="dc-files">${names}${sizeOf(files) ? ' · ' + sizeOf(files) : ''}</p>
      ${skipped ? `<p class="dc-skipped">${skipped} other file${skipped === 1 ? ' was' : 's were'} skipped — drop them separately.</p>` : ''}
      <div class="dc-options">${list.map((tool, index) => {
        const note = many && !tool[3] ? 'Uses the first file only' : many && index === 0 ? 'Recommended for several files' : '';
        return `<button class="dc-option" type="button" data-href="${esc(tool[2])}"><b>${esc(tool[0])}</b><span>${esc(tool[1])}</span>${note ? `<em>${note}</em>` : ''}</button>`;
      }).join('')}</div>
    </div>`;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', async event => {
      if (event.target === overlay || event.target.closest('.dc-close')) return close();
      const option = event.target.closest('.dc-option');
      if (!option) return;
      const href = option.dataset.href;
      option.disabled = true;
      try { await DocuHandoff.put(files, targetPage(href)); } catch { /* open the tool anyway */ }
      location.href = href;
    });
    document.addEventListener('keydown', onKey);
    overlay.querySelector('.dc-option')?.focus();
  }

  function handle(all) {
    const files = all.filter(file => file.size >= 0);
    if (!files.length) return;
    const counts = {pdf: 0, image: 0, text: 0, other: 0};
    files.forEach(file => counts[kindOf(file)]++);
    const kind = ['pdf', 'image', 'text'].sort((a, b) => counts[b] - counts[a])[0];
    if (!counts[kind]) {
      if (window.DocuChrome) DocuChrome.toast('That file type isn’t supported yet. Try a PDF, JPG, PNG, WebP or text file.');
      return;
    }
    const matching = files.filter(file => kindOf(file) === kind);
    choose(matching, kind, files.length - matching.length);
  }

  /* ---------- listeners ---------- */
  const hasFiles = event => event.dataTransfer && [...event.dataTransfer.types].includes('Files');
  let depth = 0;
  addEventListener('dragenter', event => { if (!hasFiles(event)) return; event.preventDefault(); depth++; hint.hidden = false; });
  addEventListener('dragover', event => { if (!hasFiles(event)) return; event.preventDefault(); event.dataTransfer.dropEffect = 'copy'; });
  addEventListener('dragleave', event => { if (!hasFiles(event)) return; depth = Math.max(0, depth - 1); if (!depth) hint.hidden = true; });
  addEventListener('drop', event => { if (!hasFiles(event)) return; event.preventDefault(); depth = 0; hint.hidden = true; handle([...event.dataTransfer.files]); });
  addEventListener('paste', event => {
    if (event.target.closest?.('input, textarea, [contenteditable]')) return;
    const files = [...(event.clipboardData?.files || [])];
    if (files.length) { event.preventDefault(); handle(files); }
  });

  /* "Open a file…" button — the only route on phones, where dragging isn't possible. */
  const picker = document.createElement('input');
  picker.type = 'file';
  picker.multiple = true;
  picker.accept = '.pdf,.txt,.md,image/jpeg,image/png,image/webp';
  picker.hidden = true;
  document.body.appendChild(picker);
  picker.addEventListener('change', () => { handle([...picker.files]); picker.value = ''; });
  document.querySelector('#openFile')?.addEventListener('click', () => picker.click());
})();
