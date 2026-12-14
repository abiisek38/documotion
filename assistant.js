/* DocuMotion help assistant.
   A small chat widget that answers questions about this website from a built-in
   knowledge base. No server, no AI service, no tracking: what a visitor types
   never leaves their browser, and it keeps working offline.

   Optional settings (put BEFORE site-chrome.js on a page, or edit the defaults below):
     window.DOCUCREATOR_CONTACT = 'mailto:you@example.com';   // shown when someone asks how to reach you
     window.DOCUCREATOR_NO_ASSISTANT = true;                   // turn the widget off on a page */
(() => {
  if (window.DOCUCREATOR_NO_ASSISTANT || window.__dcAssistant) return;
  window.__dcAssistant = true;

  /* ------------------------------------------------------------------ *
   *  KNOWLEDGE BASE
   *  keys:  'word'        any one word (plurals match; 'merg*' matches merge/merging/merged)
   *         'a+b'         both words anywhere        'a>b'  a appears before b
   *         'two words'   exact phrase               'key:1' sets the score (default 2/3/5)
   *  Add or edit entries here; the widget picks them up automatically.
   * ------------------------------------------------------------------ */
  const KB = [
    {id: 'about', q: 'What can I do here?', keys: ['documotion:1', 'docucreator:1', 'what+documotion:4', 'what+docucreator:4', 'tell+about:3', 'what+tools', 'what+offer', 'what+do', 'what+site', 'what+website', 'list+tools', 'all+tools', 'feature', 'overview', 'about+site', 'about+website'],
      a: ['DocuMotion is a collection of simple tools for documents, PDFs, images and creative content. They all run in your browser.'],
      list: ['Documents: write and export PDFs, including Nepali/Hindi text', 'PDF tools: merge, split, rotate, compress, and convert to text or PowerPoint', 'Image tools: compress, resize, convert, crop, signature resizer and more', 'Creator tools: PDF to video, slideshow, text to speech preview, quote card and poster'],
      links: [['Browse the toolbox', 'index.html#tools']]},

    {id: 'privacy', q: 'Are my files private?', keys: ['privacy', 'private', 'safe', 'secure', 'security', 'upload*:1', 'file>upload*', 'you+upload*', 'upload*+server', 'upload*+cloud', 'server', 'confidential', 'sensitive', 'track*', 'cloud', 'stored', 'store', 'share+file', 'who+see', 'data'],
      a: ['Yes. Your files stay on your device. The tools read and process them right in your browser, so nothing you choose is uploaded to a server.'],
      list: ['Scripts and fonts (the PDF libraries, Google Fonts) are downloaded from public CDNs when a page loads. Your files are never part of those requests.', 'The document editor keeps a draft in this browser only. Turn it off under Page settings → Save draft locally.', 'PDF to video saves its project settings locally too.', 'Text to speech uses voices built into your browser, and some browsers use online voices, so avoid pasting sensitive text there.']},

    {id: 'cost', q: 'Do I need an account? Is it free?', keys: ['free', 'cost', 'price', 'pricing', 'pay*', 'account', 'login', 'log+in', 'sign+up', 'signup', 'register', 'subscription', 'premium', 'charge'],
      a: ['No account, sign-up or login is needed. Open a tool and use it. I don’t have any pricing information, so I can’t promise anything beyond that.']},

    {id: 'offline', q: 'Does it work offline? Can I install it?', keys: ['offline', 'instal*', 'pwa', 'internet', 'connection', 'wifi', 'no+network', 'home+screen', 'desktop+app', 'phone+app', 'app'],
      a: ['Yes, after one visit while you’re online. The pages, scripts and fonts are saved so tools keep working without a connection.'],
      list: ['This needs the site to be opened from a web address (https:// or localhost), not from a folder on your computer.', 'Look for the “Install app” button in the top bar, or use your browser’s install option.', 'The very first visit needs internet because the PDF libraries load from CDNs.']},

    {id: 'files', q: 'Which file types are supported?', keys: ['file+type', 'format', 'support*+format:3', 'support*+file:3', 'support*+type:3', 'accept*+file:3', 'heic', 'gif', 'bmp', 'tiff', 'which+file', 'what+file', 'excel', 'xls*', 'docx', 'doc', 'word+file'],
      a: ['The tools work with these files:'],
      list: ['PDFs for the PDF tools', 'JPG, PNG and WebP images for the image tools', 'Plain text (.txt or .md) for the text tools'],
      more: 'Not supported: password-protected PDFs, GIF/HEIC images, and Word or Excel files.'},

    {id: 'limits', q: 'Is there a file size limit?', keys: ['limit', 'large', 'big', 'huge', 'maximum', 'max+size', 'slow', 'memory', 'crash*', 'freez*', 'hang*', 'many+page'],
      a: ['The site doesn’t set a size limit. Everything is processed on your own device, so very large PDFs or images can be slow, or run out of memory on a phone.'],
      list: ['Work on one file at a time.', 'Compress a huge image before other edits.', 'Close other heavy tabs if the page freezes.']},

    /* ---- PDF tools ---- */
    {id: 'merge', q: 'How do I merge PDFs?', keys: ['merg*', 'combin*+pdf', 'join*+pdf', 'pdf+together', 'put+pdf', 'one+pdf:3'],
      a: ['Merge PDFs combines two or more PDFs into one file (merged.pdf).'],
      list: ['Add your PDFs by clicking or dragging them in. You can add files more than once.', 'They’re merged in the order you added them. To change the order, remove a file with × and add it again.', 'Click Merge PDFs.'],
      more: 'Password-protected PDFs can’t be merged.', links: [['Open Merge PDFs', 'pdf-merge.html']], page: ['pdf-merge.html']},

    {id: 'split', q: 'How do I split a PDF or remove pages?', keys: ['split*', 'extract+page', 'page+range', 'separate+pdf', 'select+page', 'remove+page', 'delet*+page', 'cut+pdf', 'pick+page'],
      a: ['Split PDF extracts the pages you choose into one new PDF (extracted-pages.pdf).'],
      list: ['Upload a PDF.', 'Type the pages, for example 1, 3-5.', 'Click Extract pages.'],
      more: 'You get one file containing those pages, not a separate file per range. To delete pages, extract all the pages you want to keep.', links: [['Open Split PDF', 'pdf-split.html']], page: ['pdf-split.html']},

    {id: 'rotate', q: 'How do I rotate a PDF?', keys: ['rotat*+pdf', 'pdf+rotat*', 'upside', 'sideways', 'landscape+pdf'],
      a: ['Rotate PDF turns every page by 90°, 180° or 270° and downloads rotated.pdf.'],
      more: 'It rotates the whole document. Rotating individual pages isn’t available yet.', links: [['Open Rotate PDF', 'pdf-rotate.html']], page: ['pdf-rotate.html']},

    {id: 'compress-pdf', q: 'How do I compress a PDF?', keys: ['compress*+pdf', 'pdf+compress*', 'reduc*+pdf', 'shrink+pdf', 'smaller+pdf', 'pdf+size', 'pdf+smaller', 'pdf+too+big', 'compress*:1'],
      a: ['Compress PDF has three levels: Strong, Balanced (recommended) and High. It tries two methods and keeps the better one:'],
      list: ['Flatten the pages into JPEG images: smallest result, but the text can no longer be selected.', 'Re-save the PDF more efficiently: text stays selectable, with smaller savings.'],
      more: 'If neither makes the file smaller, nothing is downloaded. You’ll see a before/after size card showing how much you saved.', links: [['Open Compress PDF', 'pdf-compress.html']], page: ['pdf-compress.html']},

    {id: 'pdf-text', q: 'Can I extract text from a PDF?', keys: ['pdf>text', 'extract+text', 'copy+text', 'ocr', 'scann*', 'text+from+pdf', 'pdf+txt', 'read+pdf'],
      a: ['PDF to text pulls the selectable text from every page into a .txt file, with a marker line between pages.'],
      more: 'It only works on PDFs that contain real text. Scanned PDFs (photos of paper) have no text to extract, and there’s no OCR yet. Layout and images aren’t kept.', links: [['Open PDF to text', 'pdf-to-word.html']], page: ['pdf-to-word.html']},

    {id: 'pdf-pptx', q: 'Can I turn a PDF into PowerPoint?', keys: ['powerpoint', 'ppt', 'pptx', 'slide*+pdf', 'pdf>slide*', 'pdf>ppt'],
      a: ['PDF to PowerPoint creates a .pptx with one text slide for every PDF page, using the page’s selectable text.'],
      more: 'Images and the original layout aren’t carried over.', links: [['Open PDF to PowerPoint', 'pdf-to-powerpoint.html']], page: ['pdf-to-powerpoint.html']},

    {id: 'pdf-word', q: 'Can I convert a PDF to Word?', keys: ['pdf>word', 'pdf+docx', 'word+document', 'convert+word', 'edit+pdf+word'],
      a: ['There’s no Word (.docx) export. The closest option is PDF to text, which gives you a .txt file you can paste into Word.'],
      links: [['Open PDF to text', 'pdf-to-word.html']]},

    {id: 'pdf-images', q: 'How do I turn PDF pages into images?', keys: ['pdf>image', 'pdf>jpg', 'pdf>jpeg', 'pdf>png', 'pdf>photo:4', 'pdf>picture:4', 'page+as+image', 'screenshot+pdf'],
      a: ['PDF to images exports every page as PNG (crisp text) or JPG (smaller files), at Small, Standard or High quality.'],
      more: 'Each page downloads as its own file (for example name-page-1.png), so your browser may ask to allow multiple downloads.', links: [['Open PDF to images', 'image-tools.html?tool=pdf-images']], page: ['image-tools.html?tool=pdf-images']},

    {id: 'images-pdf', q: 'How do I make a PDF from images?', keys: ['image>pdf', 'jpg>pdf', 'jpeg>pdf', 'png>pdf', 'photo>pdf', 'picture>pdf', 'webp>pdf', 'scan>pdf', 'images+into+pdf', 'pdf+from+image:8', 'pdf+from+photo:8', 'pdf+from+picture:8', 'pdf+from+jpg:8', 'pdf+from+png:8', 'pdf+out+of+image:8', 'pdf+out+of+photo:8'],
      a: ['Images to PDF combines JPG, PNG or WebP files into one PDF (images.pdf), one image per page, in the order you added them. Each page takes the size of its image.'],
      links: [['Open Images to PDF', 'image-tools.html?tool=images-pdf']], page: ['image-tools.html?tool=images-pdf']},

    /* ---- Document tools ---- */
    {id: 'editor', q: 'What does the document editor do?', keys: ['document+editor', 'editor', 'edit+pdf', 'edit+document', 'write+document', 'page+number', 'watermark', 'a4', 'letter', 'import+pdf', 'bold', 'italic', 'format*+text'],
      a: ['The document editor lets you write and format text, add images, choose A4, US Letter or Landscape, add page numbers and a watermark, and import the text of an existing PDF to edit it. Then click Download PDF.'],
      more: 'Heads-up: the PDF is built from the plain text in a standard font, so bold, colours and images you add in the editor don’t carry into the exported PDF yet. PDFs can’t be edited in place, only their text can be imported.', links: [['Open the document editor', 'pdf-maker.html']], page: ['pdf-maker.html']},

    {id: 'text-pdf', q: 'How do I turn text into a PDF?', keys: ['text>pdf', 'txt>pdf', 'plain+text', 'type+pdf', 'write+pdf', 'create+pdf', 'make+pdf', 'blank+document'],
      a: ['Text to PDF: type or paste plain text, pick Times, Helvetica or Courier and a size, then click Download PDF.'],
      more: 'It uses standard fonts, so Nepali, Hindi and other non-Latin scripts won’t come out right. Use the Unicode document writer for those.', links: [['Open Text to PDF', 'text-to-pdf.html'], ['Unicode writer', 'pdfmaker.html']], page: ['text-to-pdf.html']},

    {id: 'unicode', q: 'Can I write Nepali or Hindi?', keys: ['nepal*', 'hindi', 'devanagari', 'unicode', 'marathi', 'sanskrit', 'non-english', 'other+language', 'my+language', 'any+script', 'font+broken', 'garbled'],
      a: ['Yes. The Unicode document writer lets you type Nepali, Hindi or any script and saves a PDF with the lettering intact.'],
      more: 'It draws each page as an image, so the text in the finished PDF can’t be selected, searched or copied.', links: [['Open Unicode writer', 'pdfmaker.html']], page: ['pdfmaker.html']},

    /* ---- Image tools ---- */
    {id: 'compress-image', q: 'How do I compress an image to a certain size?', keys: ['compress*+image', 'compress*+photo', 'compress*+picture', 'compress*+jpg', 'compress*+png', 'reduc*+image', 'shrink+image', 'image+size', 'photo+size', 'under+kb', 'target+size', 'file+size', '200+kb', '500+kb', '1+mb', '200kb', '500kb', '1mb', '100kb', 'kb:1', 'compress*:1'],
      a: ['The Image compressor (and Target file size, where you can type any KB value) gets a JPG, PNG or WebP close to the size you choose: 200 KB, 500 KB, 1 MB or your own number.'],
      list: ['It lowers quality in steps, and may shrink the dimensions slightly, until it reaches the target.', 'If the target can’t be reached without ruining the picture, you get the closest result.', 'For big savings choose JPG or WebP. PNG ignores the quality setting.'],
      more: 'A before/after card shows exactly how much you saved.', links: [['Image compressor', 'image-tools.html?tool=compress'], ['Target file size', 'image-tools.html?tool=target']], page: ['image-tools.html?tool=compress', 'image-tools.html?tool=target']},

    {id: 'resize', q: 'How do I resize an image?', keys: ['resiz*', 'dimension*', 'pixel*', 'width', 'height', 'scale+image', 'percentage', 'bigger+image', 'smaller+image', 'enlarge'],
      a: ['The Image resizer sets a size in pixels or scales by a percentage, and can save as JPG, PNG or WebP.'],
      more: 'Fill in just a width or just a height and the other side is worked out automatically to keep the proportions. Fill in both for an exact size (the picture is stretched to fit), or use the percentage box.', links: [['Open Image resizer', 'image-tools.html?tool=resize']], page: ['image-tools.html?tool=resize']},

    {id: 'convert', q: 'How do I convert JPG, PNG or WebP?', keys: ['convert*+image', 'convert*+photo', 'jpg>png', 'png>jpg', 'jpeg>png', 'png>jpeg', 'png>webp', 'jpg>webp', 'webp>jpg', 'webp>png', 'change+format', 'image+format', 'file+format', 'transparen*'],
      a: ['The Format converter changes an image between JPG, PNG and WebP.'],
      more: 'Use the Quality slider for JPG and WebP (PNG is lossless, so the slider switches off). JPG can’t store transparency, so transparent areas become white.', links: [['Open Format converter', 'image-tools.html?tool=convert']], page: ['image-tools.html?tool=convert']},

    {id: 'crop', q: 'How do I crop or rotate an image?', keys: ['crop*', 'rotat*+image', 'rotat*+photo', 'rotat*+picture', 'brightness', 'brighten', 'darker', 'lighter', 'trim+image'],
      a: ['Crop & rotate lets you crop by percentage of width and height (the crop is taken from the centre), rotate 90°, 180° or 270°, and adjust brightness.'],
      links: [['Open Crop & rotate', 'image-tools.html?tool=crop']], page: ['image-tools.html?tool=crop']},

    {id: 'signature', q: 'What does the signature resizer do?', keys: ['signature:3', 'resiz*+signature:6', 'sign+form', 'sign+online', 'sign+photo', 'my+sign', 'esign', 'e-sign'],
      a: ['The Signature resizer takes a photo or scan of your signature, scales it to at most 600 px wide, and compresses it toward 200 KB, 500 KB or 1 MB, which is handy for online forms.'],
      more: 'It prepares a signature image only. Placing or stamping a signature onto a PDF isn’t available yet.', links: [['Open Signature resizer', 'image-tools.html?tool=signature']], page: ['image-tools.html?tool=signature']},

    {id: 'units', q: 'How do I convert KB to MB?', keys: ['kb>mb', 'mb>kb', 'kb+mb', 'bytes', 'byte', 'size+unit', 'unit*', 'kilobyte*', 'megabyte*'],
      a: ['The KB / MB converter shows a size in bytes, KB and MB at once. Enter a value, pick KB, MB or Bytes, and click Convert size. It uses 1 KB = 1,024 bytes.'],
      links: [['Open KB / MB converter', 'image-tools.html?tool=units']], page: ['image-tools.html?tool=units']},

    /* ---- Creator tools ---- */
    {id: 'video', q: 'How does PDF to video work?', keys: ['video:3', 'video+pdf:6', 'eduscroll', 'youtube', 'shorts', 'reels', 'webm', 'mp4', 'pdf>video', 'lesson', 'music', 'intro', 'lower+third'],
      a: ['PDF to video turns your PDF pages into a video, built right in your browser.'],
      list: ['Optional background music (MP3, WAV, OGG or M4A) with volume control', 'Canvas: 16:9 for YouTube, 9:16 for Shorts/Reels, or 1:1 square', 'Resolution from 720p to 4K, 24/30/60 fps, and WebM or MP4 export', 'Branding: logo watermark, channel-name lower third and an intro card'],
      more: 'WebM is the browser-native format and can be uploaded to YouTube directly. Long or 4K videos take a while because they render on your device. To make a video from photos, turn them into a PDF first with Images to PDF.', links: [['Open PDF to video', 'eduscroll.html']], page: ['eduscroll.html']},

    {id: 'slideshow', q: 'Can I make a slideshow of photos?', keys: ['slideshow*:3', 'slide+show', 'photo+show', 'play+photo*'],
      a: ['Images to slideshow plays your photos one after another in the page, showing each for 2, 3 or 5 seconds.'],
      more: 'It’s a live preview and doesn’t export a video file. For a video, make a PDF with Images to PDF, then use PDF to video.', links: [['Open slideshow', 'slideshow-maker.html']], page: ['slideshow-maker.html']},

    {id: 'tts', q: 'What is text to speech preview?', keys: ['speech', 'voice*', 'voiceover', 'read+aloud', 'text+to+speech', 'tts', 'narrat*', 'speak*', 'audio', 'listen'],
      a: ['Text to speech preview reads a pasted script aloud with a voice from your browser, and you can change the speed.'],
      more: 'It’s a preview only: it doesn’t save an audio file. The voices you see depend on your device and browser.', links: [['Open text to speech preview', 'text-to-voiceover.html']], page: ['text-to-voiceover.html']},

    {id: 'quote', q: 'How do I make a quote card?', keys: ['quote*', 'quote+card'],
      a: ['Quote card turns a quote into a 1080 × 1080 PNG with your watermark or channel name, ready to download.'],
      links: [['Open Quote card', 'quote-card.html']], page: ['quote-card.html']},

    {id: 'poster', q: 'How do I make a poster or thumbnail?', keys: ['poster', 'thumbnail', 'flyer', 'banner', 'announcement', 'graphic', 'instagram', 'social+post'],
      a: ['Text poster makes a 1080 × 1080 PNG from a title, a subtitle, an accent colour and a watermark or channel name.'],
      more: 'Only the first ~90 characters of the subtitle are printed on the downloaded image.', links: [['Open Text poster', 'poster-maker.html']], page: ['poster-maker.html']},

    /* ---- Using the site ---- */
    {id: 'use', q: 'How do I find the right tool fast?', keys: ['shortcut*', 'search*', 'find+tool', 'drag*', 'drop*', 'paste', 'quick*', 'which+tool'],
      a: ['A few shortcuts on the home page:'],
      list: ['Press / to jump to the search box.', 'Drop a file anywhere on the page (or paste one, or use “Open a file…”). I’ll detect the type and suggest tools, and the one you pick opens with your file already loaded.'],
      links: [['Go to the home page', 'index.html']]},

    {id: 'mobile', q: 'Does it work on my phone?', keys: ['phone', 'mobile', 'android', 'iphone', 'ipad', 'ios', 'tablet', 'touch'],
      a: ['Yes, the tools work in a mobile browser. Drag and drop doesn’t exist on touch screens, so use “Open a file…” on the home page or tap the upload area inside a tool. Very large files can be slow on phones.']},

    {id: 'browsers', q: 'Which browsers work?', keys: ['browser*', 'chrome', 'firefox', 'safari', 'edge', 'brave', 'opera', 'internet+explorer'],
      a: ['Any recent Chrome, Edge, Firefox, Safari or Brave should work. A few features depend on the browser: video recording in PDF to video, the voices in text to speech, and install/offline mode (which needs https or localhost).']},

    {id: 'downloads', q: 'Where do my downloads go?', keys: ['download*', 'where+file', 'saved', 'save+file', 'blocked', 'multiple+download*', 'folder'],
      a: ['Everything goes to your browser’s normal Downloads folder. PDF to images downloads one file per page, so your browser may ask whether to allow multiple downloads. Say yes.']},

    {id: 'trouble', q: 'Something isn’t working', keys: ['error*', 'bug*', 'broken', 'not+work*', 'doesnt+work', 'fail*', 'problem*', 'issue*', 'stuck', 'blank', 'unstyled', 'plain', 'no+style', 'zip', 'not+load*', 'could+not', 'cant', 'wrong', 'nothing+happen*', 'empty'],
      a: ['Try these, in order:'],
      list: ['Page looks plain, or the tool list is empty? You probably opened it from inside a zip file. Extract the whole folder first, then open index.html.', 'Make sure you’re online on the first visit. The PDF libraries and fonts load from the internet.', 'PDFs must be standard and not password-protected.', 'Use a recent Chrome, Edge, Firefox, Safari or Brave, and turn off any blocker that stops cdnjs.cloudflare.com.', 'Allow multiple downloads if your browser asks.'],
      more: 'If it still fails, tell me which tool and what happened and I’ll try to help.'},

    {id: 'missing', q: 'What isn’t available yet?', keys: ['unlock*', 'password', 'protect*', 'encrypt*', 'sign+pdf', 'fill+form', 'form+fill', 'annotat*', 'reorder*', 'organi*', 'thumbnail+page', 'batch', 'excel', 'ocr+image', 'translate*', 'not+available', 'yet'],
      a: ['These aren’t available right now:'],
      list: ['OCR (reading text from scans)', 'Editing an existing PDF in place, filling forms or signing a PDF', 'Password-protecting or unlocking PDFs', 'Reordering or previewing individual pages', 'Word or Excel conversion', 'Processing many files in one go (ZIP downloads)']},

    {id: 'contact', q: 'How can I contact the team?', keys: ['contact*', 'support', 'email', 'e-mail', 'feedback', 'report', 'suggest*', 'phone+number', 'reach', 'get+in+touch', 'request*'],
      a: [], dynamic: 'contact'},

    {id: 'developer', q: 'Who made DocuMotion?', pageLabel: 'Tell me about the developer', keys: ['who+made', 'who+built', 'who+created', 'who+develop*', 'who+owns', 'developer*', 'founder', 'owner', 'abi', 'meet+developer', 'about+developer', 'behind+site', 'behind+website'],
      a: ['DocuMotion is built independently by Abi, a student and aspiring software developer from Nepal. It started as a personal project: a way to learn, experiment and turn ideas into something useful, and it keeps improving with every update.'],
      links: [['Meet the developer', 'developer.html']], page: ['developer.html']},

    {id: 'bot', q: 'Who are you?', keys: ['who+you', 'what+you', 'are+you+ai', 'are+you+bot', 'chatbot', 'assistant', 'robot', 'human', 'your+name'],
      a: ['I’m the help assistant for DocuMotion. I answer from a built-in set of guides about this site: what each tool does, limits, privacy and offline use. I’m not an AI model, and nothing you type here leaves your browser.']},

    {id: 'hello', q: '', hidden: true, keys: ['hello', 'hi', 'hey', 'hii', 'namaste', 'good+morning', 'good+evening', 'yo'], score: 2,
      a: ['Hello! Ask me anything about DocuMotion, or tap one of the questions below.']},

    {id: 'thanks', q: '', hidden: true, keys: ['thank*', 'thanks', 'thx', 'great', 'awesome', 'perfect', 'cool', 'nice'],
      a: ['You’re welcome! Ask again any time.']},

    {id: 'bye', q: '', hidden: true, keys: ['bye', 'goodbye', 'see+you', 'cya'],
      a: ['Goodbye! Come back any time.']}
  ];

  /* ------------------------------------------------------------------ *
   *  MATCHING
   * ------------------------------------------------------------------ */
  const norm = word => word.length > 3 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word;
  const tokenize = text => (text.toLowerCase().replace(/[’']/g, '').match(/[a-z0-9]+(?:-[a-z0-9]+)*/g) || []).flatMap(word => word.includes('-') ? [word, ...word.split('-')] : [word]).map(norm);

  function wordMatch(key, word) {
    if (key.endsWith('*')) return word.startsWith(norm(key.slice(0, -1)));
    return norm(key) === word;
  }

  function score(entry, tokens, joined) {
    let total = 0;
    for (const raw of entry.keys) {
      let key = raw, weight = null;
      const colon = raw.lastIndexOf(':');
      if (colon > 0 && /^\d+$/.test(raw.slice(colon + 1))) { key = raw.slice(0, colon); weight = Number(raw.slice(colon + 1)); }
      if (key.includes('>')) {
        const [first, second] = key.split('>');
        const a = tokens.findIndex(token => wordMatch(first, token));
        const b = tokens.findIndex((token, index) => index > a && wordMatch(second, token));
        if (a !== -1 && b !== -1) total += weight ?? 5;
      } else if (key.includes('+')) {
        if (key.split('+').every(part => tokens.some(token => wordMatch(part, token)))) total += weight ?? 3;
      } else if (key.includes(' ')) {
        if (joined.includes(' ' + key.split(' ').map(norm).join(' ') + ' ')) total += weight ?? 3;
      } else if (tokens.some(token => wordMatch(key, token))) total += weight ?? 2;
    }
    return total;
  }

  function search(text) {
    const tokens = tokenize(text), joined = ' ' + tokens.join(' ') + ' ';
    return KB.map((entry, index) => ({entry, index, score: score(entry, tokens, joined)}))
      .filter(result => result.score > 0)
      .sort((a, b) => b.score - a.score || a.index - b.index);
  }

  /* ------------------------------------------------------------------ *
   *  PAGE AWARENESS
   * ------------------------------------------------------------------ */
  function currentEntry() {
    const file = location.pathname.split('/').pop() || 'index.html';
    const tool = new URLSearchParams(location.search).get('tool');
    const here = tool ? `${file}?tool=${tool}` : file;
    return KB.find(entry => entry.page && entry.page.includes(here)) || null;
  }

  /* ------------------------------------------------------------------ *
   *  UI (inside a shadow root so page styles can't leak in or out)
   * ------------------------------------------------------------------ */
  const CSS = `
    :host{all:initial}
    *{box-sizing:border-box}
    .wrap{position:fixed;right:20px;bottom:20px;z-index:80;font:400 14px/1.5 'DM Sans',system-ui,-apple-system,'Segoe UI',sans-serif;color:#f7f6fb}
    button{font:inherit;cursor:pointer}
    .launch{display:flex;align-items:center;gap:8px;height:50px;padding:0 18px 0 14px;border:0;border-radius:999px;background:linear-gradient(105deg,#13c7e8,#9162f6);color:#ffffff;font-weight:700;box-shadow:0 12px 32px rgba(0,0,0,.38);transition:transform .18s,filter .18s}
    .launch:hover{transform:translateY(-2px);filter:brightness(1.06)}
    .launch:focus-visible,.close:focus-visible,.chip:focus-visible,.send:focus-visible,.links a:focus-visible{outline:2px solid #fff;outline-offset:2px}
    .launch svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
    .panel{position:absolute;right:0;bottom:64px;display:none;flex-direction:column;width:380px;max-width:calc(100vw - 24px);height:min(560px,calc(100vh - 110px));border:1px solid #29354d;border-radius:20px;background:linear-gradient(160deg,#1a263d,#111a2d);box-shadow:0 30px 80px rgba(0,0,0,.55);overflow:hidden}
    .wrap.open .panel{display:flex}
    .head{display:flex;align-items:flex-start;gap:10px;padding:16px 16px 12px;border-bottom:1px solid #29354d}
    .head b{display:block;font:700 1.05rem 'Playfair Display',Georgia,serif}
    .head small{display:block;margin-top:2px;color:#929bb0;font-size:.72rem;line-height:1.4}
    .close{margin-left:auto;border:0;background:none;color:#929bb0;font-size:24px;line-height:1;padding:0 4px}
    .close:hover{color:#72dff2}
    .log{flex:1;overflow-y:auto;padding:14px 14px 4px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth}
    .msg{max-width:92%;padding:10px 13px;border-radius:14px;overflow-wrap:anywhere}
    .msg p{margin:0 0 8px}.msg p:last-child{margin-bottom:0}
    .msg ul{margin:6px 0 8px;padding-left:18px}.msg li{margin:3px 0}
    .bot{align-self:flex-start;background:#1f2b45;border:1px solid #2d3b58;border-bottom-left-radius:4px}
    .user{align-self:flex-end;background:#e8b85d;color:#171a22;font-weight:500;border-bottom-right-radius:4px}
    .links{display:flex;flex-wrap:wrap;gap:7px;margin-top:9px}
    .links a{display:inline-flex;align-items:center;gap:5px;padding:6px 11px;border:1px solid rgba(232,184,93,.45);border-radius:9px;color:#72dff2;font-size:.8rem;font-weight:700;text-decoration:none}
    .links a:hover{background:rgba(19,199,232,.12)}
    .chips{display:flex;flex-wrap:wrap;gap:7px;padding:4px 14px 10px}
    .chip{padding:7px 11px;border:1px solid #3a4866;border-radius:999px;background:#18223a;color:#d9deea;font-size:.78rem;transition:.15s}
    .chip:hover{border-color:#13c7e8;color:#72dff2}
    .chip.page{border-color:#70d8c7;color:#70d8c7}
    form{display:flex;gap:8px;padding:10px 12px 12px;border-top:1px solid #29354d}
    input{flex:1;min-width:0;padding:11px 13px;border:1px solid #34415a;border-radius:11px;background:#0d1425;color:#f7f6fb;font:inherit;outline:0}
    input:focus{border-color:#13c7e8}
    input::placeholder{color:#79849a}
    .send{padding:0 15px;border:0;border-radius:11px;background:linear-gradient(105deg,#13c7e8,#9162f6);color:#ffffff;font-weight:700}
    .send:disabled{opacity:.5;cursor:default}
    .dots span{display:inline-block;width:6px;height:6px;margin:0 2px;border-radius:50%;background:#929bb0;animation:b 1s infinite}
    .dots span:nth-child(2){animation-delay:.15s}.dots span:nth-child(3){animation-delay:.3s}
    @keyframes b{0%,60%,100%{transform:none;opacity:.5}30%{transform:translateY(-4px);opacity:1}}
    @media(max-width:520px){.wrap{right:12px;bottom:12px}.launch span{display:none}.launch{width:50px;padding:0;justify-content:center}.panel{position:fixed;left:8px;right:8px;bottom:70px;width:auto;max-width:none;height:min(78vh,560px)}}
    @media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
  `;

  const host = document.createElement('div');
  host.id = 'dc-assistant';
  const root = host.attachShadow({mode: 'open'});
  root.innerHTML = `<style>${CSS}</style>
    <div class="wrap">
      <section class="panel" role="dialog" aria-label="DocuMotion help assistant">
        <div class="head"><div><b>DocuMotion help</b><small>Answers from built-in guides. Nothing you type leaves your browser.</small></div><button class="close" type="button" aria-label="Close help">×</button></div>
        <div class="log" role="log" aria-live="polite"></div>
        <div class="chips"></div>
        <form autocomplete="off"><input type="text" placeholder="Ask about a tool, limit or feature…" aria-label="Your question" maxlength="200"><button class="send" type="submit">Send</button></form>
      </section>
      <button class="launch" type="button" aria-expanded="false" aria-label="Open help assistant"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.5-4.6A8 8 0 1 1 21 12z"/></svg><span>Ask</span></button>
    </div>`;

  const $ = selector => root.querySelector(selector);
  const wrap = $('.wrap'), log = $('.log'), chips = $('.chips'), input = $('input'), launch = $('.launch');
  let greeted = false;

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, className, text) => { const node = document.createElement(tag); if (className) node.className = className; if (text !== undefined) node.textContent = text; return node; };
  const scroll = () => { log.scrollTop = log.scrollHeight; };

  function userBubble(text) { log.append(el('div', 'msg user', text)); scroll(); }

  function botBubble(entry) {
    const bubble = el('div', 'msg bot');
    let paragraphs = entry.a || [], links = entry.links || [];
    if (entry.dynamic === 'contact') {
      const contact = window.DOCUCREATOR_CONTACT;
      paragraphs = contact ? ['You can reach the site owner here:'] : ['I can’t send messages on your behalf, but you can suggest a tool or share feedback with the developer.'];
      links = contact ? [['Contact', contact], ['Meet the developer', 'developer.html']] : [['Suggest a tool / feedback', 'index.html#feedback'], ['Meet the developer', 'developer.html']];
    }
    paragraphs.forEach(text => bubble.append(el('p', '', text)));
    if (entry.list) { const ul = el('ul'); entry.list.forEach(item => ul.append(el('li', '', item))); bubble.append(ul); }
    if (entry.more) bubble.append(el('p', '', entry.more));
    if (links.length) {
      const row = el('div', 'links');
      links.forEach(([label, href]) => { const a = el('a', '', label + ' →'); a.href = href; row.append(a); });
      bubble.append(row);
    }
    log.append(bubble); scroll();
  }

  function setChips(items) {
    chips.replaceChildren();
    items.forEach(item => {
      const chip = el('button', 'chip' + (item.page ? ' page' : ''), item.label);
      chip.type = 'button';
      chip.addEventListener('click', () => item.entry ? reply(item.label, item.entry) : ask(item.label));
      chips.append(chip);
    });
  }

  const byId = id => KB.find(entry => entry.id === id);
  const starters = () => {
    const here = currentEntry(), items = [];
    if (here) items.push({label: here.pageLabel || 'How does this page work?', entry: here, page: true});
    ['about', 'privacy', 'offline', 'files', 'trouble'].filter(id => !here || id !== here.id).forEach(id => items.push({label: byId(id).q, entry: byId(id)}));
    return items.slice(0, here ? 5 : 5);
  };

  function typing() {
    const bubble = el('div', 'msg bot dots'); bubble.innerHTML = '<span></span><span></span><span></span>'; bubble.setAttribute('aria-label', 'Typing');
    log.append(bubble); scroll(); return bubble;
  }

  function reply(userText, entry, related = []) {
    if (userText) userBubble(userText);
    const wait = typing();
    setTimeout(() => {
      wait.remove();
      botBubble(entry);
      const next = related.filter(r => r.entry.q).slice(0, 2).map(r => ({label: r.entry.q, entry: r.entry}));
      const fill = starters().filter(s => s.entry !== entry && !next.some(n => n.entry === s.entry));
      setChips([...next, ...fill].slice(0, 4));
    }, reduceMotion ? 0 : 320);
  }

  function ask(text) {
    const clean = text.trim();
    if (!clean) return;
    const results = search(clean);
    const top = results[0];
    if (top && top.score >= 2) return reply(clean, top.entry, results.slice(1).filter(r => r.score >= 2 && !r.entry.hidden));

    /* No confident answer: show the closest guesses, or the starter questions. */
    userBubble(clean);
    const wait = typing();
    setTimeout(() => {
      wait.remove();
      const guesses = results.filter(r => !r.entry.hidden && r.entry.q).slice(0, 3);
      botBubble({a: [guesses.length ? 'I’m not sure I understood. Did you mean one of these?' : 'I don’t have an answer for that yet. I can help with what each tool does, file types and limits, privacy, offline use and troubleshooting.']});
      setChips(guesses.length ? guesses.map(r => ({label: r.entry.q, entry: r.entry})).concat(starters().slice(0, 1)) : starters());
    }, reduceMotion ? 0 : 320);
  }

  function open() {
    wrap.classList.add('open');
    launch.setAttribute('aria-expanded', 'true');
    launch.setAttribute('aria-label', 'Close help assistant');
    if (!greeted) {
      greeted = true;
      const here = currentEntry();
      botBubble({a: ['Hi! I can help you find tools and explain features, file limits, privacy, and offline use.' + (here && !here.pageLabel ? ' Want a quick guide to this page?' : ' Ask anything, or pick a question:')]});
      setChips(starters());
    }
    setTimeout(() => input.focus(), 0);
  }
  function close() {
    wrap.classList.remove('open');
    launch.setAttribute('aria-expanded', 'false');
    launch.setAttribute('aria-label', 'Open help assistant');
  }

  launch.addEventListener('click', () => wrap.classList.contains('open') ? close() : open());
  $('.close').addEventListener('click', () => { close(); launch.focus(); });
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape' && wrap.classList.contains('open')) { close(); launch.focus(); }
    event.stopPropagation(); /* keep page shortcuts (like "/" for search) from firing while typing here */
  });
  $('form').addEventListener('submit', event => { event.preventDefault(); const text = input.value; input.value = ''; ask(text); });

  const mount = () => document.body.appendChild(host);
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  /* tiny API so other scripts (or the console) can open or test it */
  window.DocuAssistant = {open, close, ask, search: text => search(text).map(r => ({id: r.entry.id, score: r.score}))};
})();
