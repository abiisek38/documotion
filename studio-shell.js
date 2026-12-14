(() => {
  const S = {
    document: ['Documents', '▤', ''],
    pdf: ['PDF tools', '▧', ''],
    image: ['Images', '◫', ''],
    creator: ['Creator tools', '✦', '']
  };
  const T = (group, title, description, icon, tag, href, action) => ({group, title, description, icon, tag, href, action, section: S[group][0], sectionIcon: S[group][1], sectionDescription: S[group][2]});
  const tools = [
    T('document', 'Document editor', 'Write and format documents, import selectable PDF text, and export a polished PDF.', '✎', 'Write', 'pdf-maker.html', 'Open editor'),
    T('document', 'Unicode document writer', 'Write in Nepali, Hindi or any script and save a PDF that keeps the lettering intact.', 'अ', 'Create', 'pdfmaker.html', 'Start writing'),
    T('document', 'Text to PDF', 'Type or paste plain text and download it as a clean PDF.', 'T', 'Create', 'text-to-pdf.html', 'Write text'),
    T('pdf', 'Merge PDFs', 'Combine multiple PDF files into one document in your preferred order.', '⇄', 'Combine', 'pdf-merge.html', 'Merge files'),
    T('pdf', 'Split PDF', 'Extract selected pages or page ranges into a separate PDF.', '✂', 'Extract', 'pdf-split.html', 'Split pages'),
    T('pdf', 'Rotate PDF', 'Rotate PDF pages by 90°, 180°, or 270° and download the result.', '↻', 'Adjust', 'pdf-rotate.html', 'Rotate pages'),
    T('pdf', 'Compress PDF', 'Reduce PDF file size with selectable quality settings.', '⇩', 'Optimize', 'pdf-compress.html', 'Compress file'),
    T('pdf', 'PDF to text', 'Extract selectable text from a PDF into a readable text file.', 'T', 'Convert', 'pdf-to-word.html', 'Extract text'),
    T('pdf', 'PDF to PowerPoint', 'Create a PowerPoint presentation with one text slide per PDF page.', 'P', 'Convert', 'pdf-to-powerpoint.html', 'Convert file'),
    T('image', 'Image compressor', 'Reduce JPG, PNG, or WebP files toward a target size.', '◫', 'Optimize', 'image-tools.html?tool=compress', 'Compress image'),
    T('image', 'Image resizer', 'Resize an image to exact pixels or a percentage.', '↗', 'Adjust', 'image-tools.html?tool=resize', 'Resize image'),
    T('image', 'Format converter', 'Convert images between JPG, PNG, and WebP.', '↺', 'Convert', 'image-tools.html?tool=convert', 'Convert image'),
    T('image', 'PDF to images', 'Turn each PDF page into a JPG or PNG image.', '▤', 'Convert', 'image-tools.html?tool=pdf-images', 'Export pages'),
    T('image', 'Images to PDF', 'Combine several images into a single PDF.', '▧', 'Combine', 'image-tools.html?tool=images-pdf', 'Make PDF'),
    T('image', 'Crop & rotate', 'Crop, turn and brighten an image before you download it.', '⌗', 'Adjust', 'image-tools.html?tool=crop', 'Crop image'),
    T('image', 'Signature resizer', 'Make a small, clear signature image for online forms.', '∿', 'Optimize', 'image-tools.html?tool=signature', 'Resize signature'),
    T('image', 'KB / MB converter', 'Convert between file-size units instantly.', '⇅', 'Utility', 'image-tools.html?tool=units', 'Convert sizes'),
    T('image', 'Target file size', 'Find the settings that get an image close to a chosen size.', '◎', 'Optimize', 'image-tools.html?tool=target', 'Optimize image'),
    T('creator', 'PDF to video', 'Turn PDF pages into a video with background audio and creator branding options.', '▶', 'Video', 'eduscroll.html', 'Open video studio'),
    T('creator', 'Images to slideshow', 'Play your photos as a simple local slideshow.', '▣', 'Preview', 'slideshow-maker.html', 'Open slideshow'),
    T('creator', 'Text to speech preview', 'Paste a script and hear it read aloud with a voice from your browser.', '◉', 'Audio', 'text-to-voiceover.html', 'Preview voice'),
    T('creator', 'Quote card', 'Turn a quote into a downloadable square image.', '❝', 'Image', 'quote-card.html', 'Make a card'),
    T('creator', 'Text poster', 'Make a title, announcement, or thumbnail card and download it as PNG.', '✦', 'Image', 'poster-maker.html', 'Make a poster')
  ];
  const root = document.querySelector('#toolGroups');
  if (!root) return;
  const search = document.querySelector('#toolSearch');
  const count = document.querySelector('#resultCount');
  const empty = document.querySelector('#emptyState');
  const clear = document.querySelector('#clearSearch');
  const filters = [...document.querySelectorAll('.filter')];
  let activeFilter = 'all';

  const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const grouped = [...new Set(tools.map(tool => tool.group))];
  root.innerHTML = grouped.map(group => {
    const members = tools.filter(tool => tool.group === group);
    const first = members[0];
    return `<section class="tool-group" id="${group}" data-group="${group}">
      <div class="group-head"><div class="group-icon" aria-hidden="true">${esc(first.sectionIcon)}</div><h3>${esc(first.section)}</h3></div>
      <div class="tool-grid">${members.map(tool => `<article class="tool-card" data-category="${esc(tool.group)}" data-search="${esc((tool.title+' '+tool.description+' '+tool.tag).toLowerCase())}">
        <a class="tool-card-link" href="${esc(tool.href)}" aria-label="${esc(tool.title)}">
          <div class="card-top"><span class="tool-icon" aria-hidden="true">${esc(tool.icon)}</span><span class="tool-tag">${esc(tool.tag)}</span></div>
          <h4>${esc(tool.title)}</h4><div class="card-link"><span>${esc(tool.action)}</span><span aria-hidden="true">→</span></div>
        </a>
        <button class="tool-info" type="button" aria-label="Details about ${esc(tool.title)}"><span aria-hidden="true">i</span><span class="tool-tooltip" role="tooltip">${esc(tool.description)}</span></button>
      </article>`).join('')}</div>
    </section>`;
  }).join('');

  function update() {
    const query = (search.value || '').trim().toLowerCase();
    let visibleCount = 0;
    root.querySelectorAll('.tool-group').forEach(section => {
      let sectionCount = 0;
      section.querySelectorAll('.tool-card').forEach(card => {
        const matchesFilter = activeFilter === 'all' || card.dataset.category === activeFilter;
        const matchesSearch = !query || card.dataset.search.includes(query);
        const visible = matchesFilter && matchesSearch;
        card.hidden = !visible;
        if (visible) { sectionCount++; visibleCount++; }
      });
      section.hidden = sectionCount === 0;
    });
    count.textContent = `${visibleCount} ${visibleCount === 1 ? 'tool' : 'tools'}`;
    empty.hidden = visibleCount !== 0;
  }
  filters.forEach(button => button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    filters.forEach(item => {
      const selected = item === button;
      item.classList.toggle('active', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    update();
  }));
  search.addEventListener('input', update);
  clear.addEventListener('click', () => { search.value = ''; activeFilter = 'all'; filters.forEach(item => { const selected = item.dataset.filter === 'all'; item.classList.toggle('active', selected); item.setAttribute('aria-pressed', String(selected)); }); update(); search.focus(); });
  document.addEventListener('keydown', event => {
    if (event.key === '/' && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName) && !document.activeElement.isContentEditable) { event.preventDefault(); search.focus(); }
    if (event.key === 'Escape' && document.activeElement === search) { search.value = ''; update(); search.blur(); }
  });
  document.querySelector('#year').textContent = new Date().getFullYear();
  update();
})();

const TOOL_PAGES = {
  'slideshow-maker': ['Images to slideshow', 'Play your photos as a simple local slideshow.', 'Start slideshow'],
  'text-to-voiceover': ['Text to speech preview', 'Paste a script and hear it read aloud with a voice from your browser.', 'Play preview'],
  'quote-card': ['Quote card', 'Turn a quote into a downloadable square image.', 'Download PNG']
};
function renderTool(id, el) {
  const page = TOOL_PAGES[id];
  if (!page) return;
  const extra = {
    'slideshow-maker': '<div class="setting"><label for="slideSeconds">Seconds per photo</label><select id="slideSeconds"><option>2</option><option selected>3</option><option>5</option></select></div>',
    'text-to-voiceover': '<div class="setting"><label for="voice">Voice</label><select id="voice"></select></div><div class="setting"><label for="rate">Speed</label><input id="rate" type="range" min=".6" max="1.6" step=".1" value="1"></div>',
    'quote-card': '<div class="setting"><label for="quoteWatermark">Watermark or channel name</label><input id="quoteWatermark" value="@yourchannel"></div>'
  }[id];
  const isFiles = id === 'slideshow-maker';
  el.innerHTML = `<div class="shell">
${window.DocuChrome ? DocuChrome.nav() : ''}
<header class="tool-hero"><h1>${page[0]}</h1><p>${page[1]}</p></header>
<main class="workspace">
<section class="work-card" id="stage">${isFiles ? '<div class="drop"><strong>Drop your photos</strong><span>Click to browse, or drag files here.</span><input id="sourceFile" type="file" multiple accept="image/*"></div>' : `<div class="setting"><label for="toolText">${id === 'quote-card' ? 'Your quote' : 'Your script'}</label><textarea id="toolText" placeholder="${id === 'quote-card' ? 'Type or paste a quote…' : 'Paste the text you want to hear…'}"></textarea></div>`}<div class="status" id="fileStatus"></div></section>
<aside class="work-card"><div class="settings">${extra}<button class="btn" id="createBtn">${page[2]}</button>${id === 'text-to-voiceover' ? '<button class="btn btn-alt" id="stopBtn" type="button">Stop</button>' : ''}<div class="status" id="projectStatus" role="status"></div></div></aside>
</main>
${window.DocuChrome ? DocuChrome.footer() : ''}
</div>`;
  const $ = s => el.querySelector(s), say = m => { $('#projectStatus').textContent = m; };
  const file = $('#sourceFile');
  if (file) file.addEventListener('change', () => { $('.drop').classList.toggle('selected', !!file.files.length); $('#fileStatus').textContent = file.files.length ? `${file.files.length} photo${file.files.length === 1 ? '' : 's'} ready` : ''; });
  if (id === 'text-to-voiceover') {
    const fill = () => { $('#voice').innerHTML = speechSynthesis.getVoices().map((v, i) => `<option value="${i}">${v.name} (${v.lang})</option>`).join('') || '<option>Default voice</option>'; };
    fill(); speechSynthesis.addEventListener?.('voiceschanged', fill);
    $('#stopBtn').onclick = () => { speechSynthesis.cancel(); say('Stopped.'); };
  }
  let timer;
  $('#createBtn').addEventListener('click', () => {
    const text = $('#toolText')?.value.trim();
    if (!isFiles && !text) return say(id === 'quote-card' ? 'Type a quote first.' : 'Paste some text first.');
    if (id === 'text-to-voiceover') {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text), v = speechSynthesis.getVoices()[Number($('#voice').value)];
      if (v) u.voice = v;
      u.rate = Number($('#rate').value);
      u.onend = () => say('Finished.');
      speechSynthesis.speak(u); say('Playing preview…');
    } else if (id === 'quote-card') {
      const c = document.createElement('canvas'); c.width = c.height = 1080;
      const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 1080, 1080);
      g.addColorStop(0, '#1e1930'); g.addColorStop(1, '#a96b46');
      x.fillStyle = g; x.fillRect(0, 0, 1080, 1080);
      x.fillStyle = '#e8c688'; x.font = '160px Georgia'; x.fillText('“', 100, 230);
      x.fillStyle = '#fff'; x.font = '600 52px Arial';
      let line = '', y = 340;
      for (const w of text.split(/\s+/)) {
        const next = line + w + ' ';
        if (x.measureText(next).width > 820 && line) { x.fillText(line.trim(), 130, y); line = w + ' '; y += 72; } else line = next;
      }
      x.fillText(line.trim(), 130, y);
      x.fillStyle = '#e8c688'; x.font = '600 26px Arial';
      x.fillText($('#quoteWatermark').value.trim(), 130, 960);
      const a = document.createElement('a'); a.download = 'quote-card.png'; a.href = c.toDataURL('image/png'); a.click();
      say('Quote card downloaded.');
    } else {
      const files = file.files;
      if (!files.length) return say('Choose at least one photo first.');
      clearInterval(timer); $('#slideshowPreview')?.remove();
      const urls = [...files].map(f => URL.createObjectURL(f)), img = document.createElement('img');
      img.id = 'slideshowPreview'; img.alt = 'Slideshow preview'; img.src = urls[0];
      img.style.cssText = 'display:block;width:100%;height:320px;object-fit:contain;background:#090d1a;border-radius:12px;margin-top:16px';
      $('#stage').appendChild(img);
      let i = 0;
      if (urls.length > 1) timer = setInterval(() => { i = (i + 1) % urls.length; img.src = urls[i]; }, Number($('#slideSeconds').value) * 1000);
      say(`Playing ${urls.length} photo${urls.length === 1 ? '' : 's'}.`);
    }
  });
}
