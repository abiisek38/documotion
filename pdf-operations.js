const $ = selector => document.querySelector(selector);
const operation = document.body.dataset.operation;
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

const configs = {
  merge: {title: 'Merge PDF files', description: 'Add two or more PDFs, arrange them in your preferred order, and combine them into one file.', icon: '⇄', action: 'Merge PDFs'},
  split: {title: 'Split PDF', description: 'Choose a PDF and extract only the pages you need into a new file.', icon: '✂', action: 'Extract pages'},
  compress: {title: 'Compress PDF', description: 'Optimize a PDF locally to reduce file overhead without uploading it anywhere.', icon: '▱', action: 'Compress PDF'},
  word: {title: 'PDF to Text', description: 'Extract selectable PDF text into a clean, readable text file.', icon: 'T', action: 'Download text file'},
  powerpoint: {title: 'PDF to PowerPoint', description: 'Create a PowerPoint with one text slide for every page in your PDF.', icon: 'P', action: 'Convert to PowerPoint'},
  rotate: {title: 'Rotate PDF', description: 'Rotate every page in a PDF by 90, 180, or 270 degrees.', icon: '↻', action: 'Rotate & download'}
};
const config = configs[operation];
const app = $('#app');

function layout(content) {
  app.innerHTML = `<section class="action-page"><div class="eyebrow">Browser-only PDF tool</div><h1>${config.title}</h1><p>${config.description}</p><div class="tool-steps"><span>1 Upload</span><span>2 Configure</span><span>3 Export</span></div><div class="action-box">${content}</div><div class="privacy">Your files are processed locally in your browser and downloaded to your device.</div></section>`;
}
function download(bytes, name, type = 'application/pdf') {
  const url = URL.createObjectURL(new Blob([bytes], {type}));
  const link = document.createElement('a');
  link.href = url; link.download = name; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
function fileSize(bytes) { return `${(bytes / 1024 / 1024).toFixed(2)} MB`; }
function showNote(message, error = false) { const note = $('#actionNote'); note.textContent = message; note.style.color = error ? '#e49685' : 'var(--mint)'; }
function dropMarkup(label, multiple = false) { return `<label class="drop-area" id="dropArea"><span class="drop-icon" aria-hidden="true"></span><strong>${label}</strong><span>Click to choose ${multiple ? 'PDF files one at a time' : 'a PDF file'} or drag it here</span><input id="fileInput" type="file" accept="application/pdf" ${multiple ? 'multiple' : ''} hidden></label>`; }
function bindDrop(input, onFiles) {
  const drop = $('#dropArea');
  const useFiles = files => { if (files?.length) onFiles([...files]); };
  input.addEventListener('change', event => { useFiles(event.target.files); input.value = ''; });
  ['dragenter', 'dragover'].forEach(type => drop.addEventListener(type, event => { event.preventDefault(); drop.classList.add('drag'); }));
  ['dragleave', 'drop'].forEach(type => drop.addEventListener(type, event => { event.preventDefault(); drop.classList.remove('drag'); }));
  drop.addEventListener('drop', event => useFiles(event.dataTransfer.files));
}
async function getTextPages(file) {
  const doc = await pdfjsLib.getDocument({data: await file.arrayBuffer()}).promise;
  const pages = [];
  for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber++) {
    const content = await (await doc.getPage(pageNumber)).getTextContent();
    const lines = [];
    for (const item of content.items) {
      const y = Math.round(item.transform[5]);
      let line = lines.find(entry => Math.abs(entry.y - y) < 3);
      if (!line) { line = {y, parts: []}; lines.push(line); }
      line.parts.push({x: item.transform[4], text: item.str});
    }
    lines.sort((a, b) => b.y - a.y);
    pages.push(lines.map(line => line.parts.sort((a, b) => a.x - b.x).map(part => part.text).join(' ').replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n'));
  }
  return pages;
}
function parsePages(value, maximum) {
  const pages = new Set();
  for (const part of value.split(',')) {
    const [start, end] = part.trim().split('-').map(Number);
    if (!start) continue;
    for (let page = start; page <= (end || start); page++) if (page >= 1 && page <= maximum) pages.add(page - 1);
  }
  return [...pages].sort((a, b) => a - b);
}

if (operation === 'merge') {
  const files = [];
  layout(`${dropMarkup('Add PDFs', true)}<div class="file-list" id="fileList"></div><button class="btn primary-action" id="runAction" disabled>Merge PDFs</button><div class="action-note" id="actionNote">Add at least two PDFs to continue.</div>`);
  const render = () => { $('#fileList').innerHTML = files.map((file, index) => `<div class="file-row"><span class="file-check">✓</span><b>${file.name}</b><small>${fileSize(file.size)}</small><button class="remove-file" data-index="${index}" title="Remove file">×</button></div>`).join(''); $('#runAction').disabled = files.length < 2; showNote(files.length < 2 ? 'Add at least two PDFs to continue.' : `${files.length} PDFs ready to merge.`); };
  bindDrop($('#fileInput'), selected => { files.push(...selected); render(); });
  $('#fileList').addEventListener('click', event => { const button = event.target.closest('[data-index]'); if (!button) return; files.splice(Number(button.dataset.index), 1); render(); });
  $('#runAction').addEventListener('click', async () => { try { showNote('Merging your PDFs…'); const output = await PDFLib.PDFDocument.create(); for (const file of files) { const source = await PDFLib.PDFDocument.load(await file.arrayBuffer()); const pages = await output.copyPages(source, source.getPageIndices()); pages.forEach(page => output.addPage(page)); } download(await output.save({useObjectStreams: true}), 'merged.pdf'); showNote('Merged PDF downloaded.'); } catch { showNote('Could not merge these PDFs. Please try standard, non-password-protected PDFs.', true); } });
} else if (operation === 'split') {
  layout(`${dropMarkup('Choose a PDF')}<div class="settings-row"><div class="field"><label>Pages to extract</label><input id="pageRange" placeholder="Example: 1, 3-5"></div></div><button class="btn primary-action" id="runAction">Extract pages</button><div class="action-note" id="actionNote"></div>`);
  let file; bindDrop($('#fileInput'), selected => { file = selected[0]; showNote(`${file.name} is ready.`); });
  $('#runAction').addEventListener('click', async () => { if (!file) return showNote('Choose a PDF first.', true); try { const source = await PDFLib.PDFDocument.load(await file.arrayBuffer()); const ids = parsePages($('#pageRange').value, source.getPageCount()); if (!ids.length) return showNote('Enter pages like 1, 3-5.', true); const output = await PDFLib.PDFDocument.create(); const pages = await output.copyPages(source, ids); pages.forEach(page => output.addPage(page)); download(await output.save({useObjectStreams: true}), 'extracted-pages.pdf'); showNote(`Downloaded ${ids.length} extracted page${ids.length === 1 ? '' : 's'}.`); } catch { showNote('Could not extract pages from this PDF.', true); } });
} else if (operation === 'compress') {
  layout(`${dropMarkup('Choose a PDF')}<div class="settings-row"><div class="field"><label>Compression level</label><select id="quality"><option value="0.55">Strong - smallest file</option><option value="0.72" selected>Balanced - recommended</option><option value="0.85">High - clearer pages</option></select></div></div><button class="btn primary-action" id="runAction">Compress PDF</button><div class="action-note" id="actionNote">Compression creates a visually faithful PDF with flattened pages.</div>`);
  let file; bindDrop($('#fileInput'), selected => { file = selected[0]; showNote(`${file.name} (${fileSize(file.size)}) is ready.`); });
   $('#runAction').addEventListener('click', async () => {
    if (!file) return showNote('Choose a PDF first.', true);
    try {
      showNote('Rendering and compressing pages…'); DocuChrome.clearSizeResult();
      const original = await file.arrayBuffer();
      const levels = {
        '0.55': {scale: 1.0, quality: 0.55},
        '0.72': {scale: 1.2, quality: 0.7},
        '0.85': {scale: 1.5, quality: 0.85}
      };
      const {scale, quality} = levels[$('#quality').value];

      // Option A: flatten pages to JPEG images
      const source = await pdfjsLib.getDocument({data: original.slice(0)}).promise;
      const output = await PDFLib.PDFDocument.create();
      for (let number = 1; number <= source.numPages; number++) {
        const page = await source.getPage(number);
        const base = page.getViewport({scale: 1});
        const view = page.getViewport({scale});
        const canvas = document.createElement('canvas');
        canvas.width = Math.ceil(view.width);
        canvas.height = Math.ceil(view.height);
        await page.render({canvasContext: canvas.getContext('2d'), viewport: view}).promise;
        const image = await output.embedJpg(canvas.toDataURL('image/jpeg', quality));
        const target = output.addPage([base.width, base.height]);
        target.drawImage(image, {x: 0, y: 0, width: base.width, height: base.height});
        canvas.width = 0; canvas.height = 0; // free memory
        showNote(`Compressing page ${number} of ${source.numPages}…`);
      }
      const rasterBytes = await output.save({useObjectStreams: true});

      // Option B: keep text and structure, just re-save leaner
      let losslessBytes = null;
      try {
        losslessBytes = await (await PDFLib.PDFDocument.load(original.slice(0))).save({useObjectStreams: true});
      } catch {}

      // Pick the best result, and never return a bigger file
      if (rasterBytes.length < file.size * 0.85 && (!losslessBytes || rasterBytes.length < losslessBytes.length)) {
        download(rasterBytes, 'compressed.pdf');
        DocuChrome.sizeResult($('#actionNote'), file.size, rasterBytes.length); showNote(`Downloaded ${DocuChrome.sizeSummary(file.size, rasterBytes.length)}. Pages are flattened, so text can't be selected.`);
      } else if (losslessBytes && losslessBytes.length < file.size) {
        download(losslessBytes, 'compressed.pdf');
        DocuChrome.sizeResult($('#actionNote'), file.size, losslessBytes.length); showNote(`Downloaded ${DocuChrome.sizeSummary(file.size, losslessBytes.length)}. Text stays selectable.`);
      } else {
        showNote(`This PDF is already well optimized (${fileSize(file.size)}), so nothing was downloaded.`, true);
      }
    } catch (error) {
      showNote('Could not compress this PDF. Try a standard, non-password-protected PDF.', true);
    }
  });
} else if (operation === 'rotate') {
  layout(`${dropMarkup('Choose a PDF')}<div class="settings-row"><div class="field"><label>Rotation</label><select id="rotation"><option value="90">90 degrees</option><option value="180">180 degrees</option><option value="270">270 degrees</option></select></div></div><button class="btn primary-action" id="runAction">Rotate & download</button><div class="action-note" id="actionNote"></div>`);
  let file; bindDrop($('#fileInput'), selected => { file = selected[0]; showNote(`${file.name} is ready.`); });
  $('#runAction').addEventListener('click', async () => { if (!file) return showNote('Choose a PDF first.', true); try { const source = await PDFLib.PDFDocument.load(await file.arrayBuffer()); source.getPages().forEach(page => page.setRotation(PDFLib.degrees((page.getRotation().angle + Number($('#rotation').value)) % 360))); download(await source.save({useObjectStreams: true}), 'rotated.pdf'); showNote('Rotated PDF downloaded.'); } catch { showNote('Could not rotate this PDF.', true); } });
} else if (operation === 'word' || operation === 'powerpoint') {
  layout(`${dropMarkup('Choose a PDF')}<button class="btn primary-action" id="runAction">${config.action}</button><div class="action-note" id="actionNote"></div>`);
  let file; bindDrop($('#fileInput'), selected => { file = selected[0]; showNote(`${file.name} is ready.`); });
  $('#runAction').addEventListener('click', async () => { if (!file) return showNote('Choose a PDF first.', true); try { showNote('Extracting selectable text…'); const pages = await getTextPages(file); if (operation === 'word') { download(pages.join('\n\n--- Page break ---\n\n'), 'pdf-text.txt', 'text/plain;charset=utf-8'); showNote('Clean text file downloaded.'); } else { const presentation = new PptxGenJS(); presentation.layout = 'LAYOUT_WIDE'; pages.forEach((text, index) => { const slide = presentation.addSlide(); slide.background = {color: 'FFFFFF'}; slide.addText(`Page ${index + 1}`, {x: .7, y: .45, w: 11, h: .4, fontFace: 'Aptos', fontSize: 14, color: '111111', bold: true}); slide.addText(text || 'No selectable text on this page.', {x: .7, y: 1.1, w: 11.7, h: 5.7, fontFace: 'Aptos', fontSize: 18, color: '111111', fit: 'shrink', margin: .08, breakLine: false, valign: 'top'}); }); await presentation.writeFile({fileName: 'pdf-text-slides.pptx'}); showNote(`Downloaded ${pages.length} PowerPoint text slide${pages.length === 1 ? '' : 's'}.`); } } catch { showNote('Could not extract selectable text from this PDF.', true); } });
}