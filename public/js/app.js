/* DuitNow QR Restorer: page logic. Plain browser JavaScript, no framework. */
(function () {
  'use strict';

  const TQ = window.TQ;
  const t = TQ.i18n.t;
  const duitnow = TQ.duitnow;
  const render = TQ.render;
  const decode = TQ.decode;

  const MAX_BATCH = 10;
  const MAX_FILE_BYTES = 30 * 1024 * 1024;
  const MAX_DIM = 2048;      // larger photos are scaled down before reading
  const HARD_MAX_DIM = 4096; // larger photos are refused

  const KEYS = {
    settings: 'duitnow-qr-restorer-settings',
    rated: 'duitnow-qr-restorer-rated',
    welcomed: 'duitnow-qr-restorer-welcomed',
    alertHidden: 'duitnow-qr-restorer-alert-hidden',
  };

  const DEFAULT_SETTINGS = {
    layout: 'duitnow',
    style: 'classic',
    showBank: true,
    bg: 'white',
    ratio: '1:1',
  };

  const IMAGE_TYPE = /^image\/(jpeg|png|gif|webp|bmp|avif|tiff|heic|heif)$/i;
  const IMAGE_EXT = /\.(jpe?g|png|gif|webp|bmp|avif|tiff?|heic|heif)$/i;
  const HEIC_EXT = /\.(heic|heif)$/i;

  let settings = loadSettings();
  let items = [];
  let processing = false;
  let ratingValue = 0;
  let ratingAskedThisSession = false;
  let toastTimer = 0;

  const $ = (id) => document.getElementById(id);

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function makeCanvas(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  function uid() {
    return Math.random().toString(36).slice(2) + Date.now().toString(36);
  }

  /* ---------- storage ---------- */

  function storageGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (_) {
      /* storage may be blocked */
    }
  }

  function sanitizeSettings(input) {
    const out = { ...DEFAULT_SETTINGS, ...input };
    if (!['duitnow', 'plain'].includes(out.layout)) out.layout = DEFAULT_SETTINGS.layout;
    if (!['classic', 'rounded'].includes(out.style)) out.style = DEFAULT_SETTINGS.style;
    if (!['white', 'transparent'].includes(out.bg)) out.bg = DEFAULT_SETTINGS.bg;
    if (!['1:1', '3:4'].includes(out.ratio)) out.ratio = DEFAULT_SETTINGS.ratio;
    out.showBank = out.showBank !== false;
    if (out.layout === 'plain') {
      out.ratio = '1:1';
      out.bg = 'white';
    }
    return out;
  }

  function loadSettings() {
    let saved = {};
    try {
      saved = JSON.parse(storageGet(KEYS.settings) || '{}') || {};
    } catch (_) {
      saved = {};
    }
    return sanitizeSettings(saved);
  }

  function saveSettings() {
    storageSet(KEYS.settings, JSON.stringify(settings));
  }

  /* ---------- small helpers ---------- */

  function toast(message) {
    const node = $('toast');
    node.textContent = message;
    node.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      node.hidden = true;
    }, 3500);
  }

  function stamp() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) +
      '_' + p(d.getHours()) + p(d.getMinutes());
  }

  function fileNameFor(item, index) {
    const base = duitnow.formatBaseName(item.merchant);
    return base + '_' + stamp() + (index ? '_' + index : '') + '.png';
  }

  function saveBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    const link = el('a');
    link.href = url;
    link.download = name;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function isImageFile(file) {
    return IMAGE_TYPE.test(file.type || '') || IMAGE_EXT.test(file.name || '');
  }

  function isHeic(file) {
    return /^image\/hei[cf]$/i.test(file.type || '') || HEIC_EXT.test(file.name || '');
  }

  /* ---------- image loading ---------- */

  function loadImage(blob) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('load failed'));
      };
      img.src = url;
    });
  }

  let heicLoader = null;

  function loadHeicConverter() {
    if (window.heic2any) return Promise.resolve(window.heic2any);
    if (!heicLoader) {
      heicLoader = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'vendor/heic2any.min.js';
        script.onload = () => (window.heic2any ? resolve(window.heic2any) : reject(new Error('missing')));
        script.onerror = () => reject(new Error('failed to load'));
        document.head.appendChild(script);
      });
    }
    return heicLoader;
  }

  async function convertHeic(file) {
    const heic2any = await loadHeicConverter();
    const out = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.9 });
    return Array.isArray(out) ? out[0] : out;
  }

  function makeThumb(source) {
    const size = 88;
    const scale = Math.min(1, size / Math.max(source.width, source.height));
    const canvas = makeCanvas(
      Math.max(1, Math.round(source.width * scale)),
      Math.max(1, Math.round(source.height * scale))
    );
    canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.8);
  }

  /* ---------- queue ---------- */

  function statusText(item) {
    if (item.status === 'pending') return t('statusPending');
    if (item.status === 'decoding') return t('statusDecoding');
    if (item.status === 'done') return item.merchant || t('statusDone');
    return item.error || t('errNoQr');
  }

  function renderQueue() {
    const list = $('queue');
    list.replaceChildren();

    for (const item of items) {
      const row = el('li', 'q-item ' + item.status);

      let thumb;
      if (item.thumb) {
        thumb = el('img', 'q-thumb');
        thumb.src = item.thumb;
        thumb.alt = '';
      } else {
        thumb = el('div', 'q-thumb');
      }

      const body = el('div', 'q-body');
      body.append(el('div', 'q-name', item.name));
      body.append(el('div', 'q-status', statusText(item)));
      if (item.status === 'pending' || item.status === 'decoding') {
        const track = el('div', 'bar');
        const fill = el('span');
        fill.style.width = item.progress + '%';
        track.append(fill);
        body.append(track);
      }

      const remove = el('button', 'btn btn-ghost btn-small', t('remove'));
      remove.type = 'button';
      remove.addEventListener('click', () => removeItem(item.id));

      row.append(thumb, body, remove);
      list.append(row);
    }

    $('queue-card').hidden = items.length === 0;
    $('queue-count').textContent = t('imagesCount', { n: items.length });
  }

  function update(item, patch) {
    Object.assign(item, patch);
    renderQueue();
  }

  function fail(item, message) {
    update(item, { status: 'failed', progress: 100, error: message });
    return false;
  }

  /* ---------- decoding ---------- */

  async function decodeItem(item) {
    update(item, { status: 'decoding', progress: 10 });

    let source = item.file;
    if (isHeic(item.file)) {
      try {
        source = await convertHeic(item.file);
      } catch (_) {
        return fail(item, t('errHeic'));
      }
    }

    update(item, { progress: 25 });

    let img;
    try {
      img = await loadImage(source);
    } catch (_) {
      return fail(item, t('errLoad'));
    }

    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (!w || !h) return fail(item, t('errLoad'));
    if (w > HARD_MAX_DIM || h > HARD_MAX_DIM) return fail(item, t('errTooBig'));

    const scale = Math.min(1, MAX_DIM / Math.max(w, h));
    const canvas = makeCanvas(Math.round(w * scale), Math.round(h * scale));
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    update(item, { progress: 40 });

    const payload = await decode.decodeCanvas(canvas);
    update(item, { progress: 90 });

    if (!payload) return fail(item, t('errNoQr'));

    const check = duitnow.validatePayload(payload);
    if (!check.valid) return fail(item, t(check.reason));

    item.payload = payload;
    item.merchant = duitnow.parseMerchantName(payload);
    item.bank = duitnow.parseBankName(payload);
    item.thumb = makeThumb(canvas);
    update(item, { status: 'done', progress: 100, error: '' });
    return true;
  }

  async function processQueue() {
    if (processing) return;
    processing = true;

    let succeeded = 0;
    try {
      let next = items.find((item) => item.status === 'pending');
      while (next) {
        try {
          if (await decodeItem(next)) succeeded += 1;
        } catch (_) {
          fail(next, t('errLoad'));
        }
        renderQueue();
        next = items.find((item) => item.status === 'pending');
      }
    } finally {
      processing = false;
    }

    renderResults();
    if (succeeded > 0) {
      toast(t('toastDecodedOk', { n: succeeded }));
      $('results').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  async function addFiles(fileList, source) {
    const picked = Array.from(fileList || []);
    if (picked.length === 0) return;

    const room = MAX_BATCH - items.length;
    if (room <= 0) {
      toast(t('toastBatch'));
      return;
    }

    const accepted = [];
    for (const file of picked) {
      if (!isImageFile(file)) {
        toast(t('toastUnsupported'));
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        toast(t('toastTooLarge'));
        continue;
      }
      accepted.push(file);
    }
    if (accepted.length === 0) return;
    if (accepted.length > room) toast(t('toastBatch'));

    const batch = accepted.slice(0, room).map((file) => ({
      id: uid(),
      file,
      source,
      name: file.name || 'image',
      status: 'pending',
      progress: 0,
      error: '',
      payload: null,
      merchant: null,
      bank: null,
      thumb: null,
    }));

    items = items.concat(batch);
    refresh();
    processQueue();
  }

  function removeItem(id) {
    items = items.filter((item) => item.id !== id);
    refresh();
  }

  function clearAll() {
    items = [];
    $('file-input').value = '';
    $('camera-input').value = '';
    refresh();
  }

  function refresh() {
    renderQueue();
    renderResults();
  }

  /* ---------- results ---------- */

  function doneItems() {
    return items.filter((item) => item.status === 'done');
  }

  function singleItem() {
    const done = doneItems();
    return done.length === 1 ? done[0] : null;
  }

  function buildCanvas(item) {
    const canvas = render.renderItem(item.payload, item, settings);
    canvas.classList.add('qr-canvas');
    return canvas;
  }

  function renderGrid(done) {
    const grid = $('grid');
    grid.replaceChildren();
    done.forEach((item, index) => {
      const card = el('div', 'grid-card');
      const button = el('button', 'btn btn-small', t('download'));
      button.type = 'button';
      button.addEventListener('click', () => downloadItem(item, index + 1));
      card.append(buildCanvas(item), el('p', 'grid-name', item.merchant || item.name), button);
      grid.append(card);
    });
  }

  function renderResults() {
    const done = doneItems();
    $('results').hidden = done.length === 0;
    $('alert').hidden = done.length === 0 || storageGet(KEYS.alertHidden) === 'true';
    if (done.length === 0) return;

    try {
      const single = done.length === 1;
      $('single').hidden = !single;
      $('multi').hidden = single;
      if (single) {
        $('single-preview').replaceChildren(buildCanvas(done[0]));
      } else {
        renderGrid(done);
      }
    } catch (_) {
      toast(t('errRender'));
    }

    $('btn-share').hidden = !canShareFiles();
    $('btn-copy').hidden = !canCopyImage();
  }

  /* ---------- export actions ---------- */

  async function downloadItem(item, index) {
    try {
      const blob = await render.canvasToBlob(render.renderItem(item.payload, item, settings));
      saveBlob(blob, fileNameFor(item, index));
      toast(t('toastDownloaded'));
      afterExport();
    } catch (_) {
      toast(t('errRender'));
    }
  }

  function canCopyImage() {
    return Boolean(navigator.clipboard && window.ClipboardItem && navigator.clipboard.write);
  }

  async function copySingle() {
    const item = singleItem();
    if (!item) return;
    try {
      const blob = await render.canvasToBlob(render.renderItem(item.payload, item, settings));
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      toast(t('toastCopied'));
      afterExport();
    } catch (_) {
      toast(t('toastCopyFail'));
    }
  }

  function canShareFiles() {
    try {
      if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') {
        return false;
      }
      const probe = new File(['x'], 'probe.png', { type: 'image/png' });
      return navigator.canShare({ files: [probe] });
    } catch (_) {
      return false;
    }
  }

  async function shareSingle() {
    const item = singleItem();
    if (!item) return;
    try {
      const blob = await render.canvasToBlob(render.renderItem(item.payload, item, settings));
      const file = new File([blob], fileNameFor(item, 0), { type: 'image/png' });
      await navigator.share({ files: [file], title: t('shareTitle') });
      afterExport();
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      toast(t('toastShareFail'));
    }
  }

  async function downloadZip() {
    const done = doneItems();
    if (done.length === 0) return;
    try {
      const zip = new JSZip();
      for (let i = 0; i < done.length; i++) {
        const blob = await render.canvasToBlob(render.renderItem(done[i].payload, done[i], settings));
        zip.file(fileNameFor(done[i], i + 1), blob);
      }
      const archive = await zip.generateAsync({ type: 'blob' });
      saveBlob(archive, 'duitnow-qr_' + stamp() + '.zip');
      toast(t('toastZip', { n: done.length }));
      afterExport();
    } catch (_) {
      toast(t('errRender'));
    }
  }

  function afterExport() {
    if (ratingAskedThisSession || storageGet(KEYS.rated) === 'true') return;
    ratingAskedThisSession = true;
    setTimeout(openRating, 1500);
  }

  /* ---------- settings dialog ---------- */

  function syncSettingsForm() {
    const form = $('settings-form');
    for (const input of form.querySelectorAll('input[name]')) {
      if (input.type === 'checkbox') {
        input.checked = settings.showBank;
      } else {
        input.checked = input.value === settings[input.name];
      }
    }
    const plain = settings.layout === 'plain';
    for (const input of form.querySelectorAll('input[name="bg"], input[name="ratio"], #opt-bank')) {
      input.disabled = plain;
    }
  }

  function openSettings() {
    syncSettingsForm();
    const dialog = $('dlg-settings');
    if (!dialog.open) dialog.showModal();
  }

  function bindSettingsForm() {
    $('settings-form').addEventListener('change', (event) => {
      const input = event.target;
      if (input.name === 'showBank') {
        settings.showBank = input.checked;
      } else if (input.type === 'radio' && Object.prototype.hasOwnProperty.call(settings, input.name)) {
        settings[input.name] = input.value;
      }
      settings = sanitizeSettings(settings);
      saveSettings();
      syncSettingsForm();
      renderResults();
    });
  }

  /* ---------- rating dialog ---------- */

  function openRating() {
    const dialog = $('dlg-rating');
    if (dialog.open) return;
    ratingValue = 0;
    document.querySelectorAll('.star').forEach((star) => star.classList.remove('on'));
    $('rating-feedback').value = '';
    $('rating-form').hidden = false;
    $('rating-thanks').hidden = true;
    validateRatingForm();
    dialog.showModal();
  }

  function validateRatingForm() {
    const length = $('rating-feedback').value.trim().length;
    const feedbackOk = length === 0 || length >= 10;
    $('rating-hint').hidden = feedbackOk;
    $('rating-send').disabled = !(ratingValue > 0 && feedbackOk);
  }

  async function submitRating() {
    const send = $('rating-send');
    const feedback = $('rating-feedback').value.trim();
    send.disabled = true;
    send.textContent = t('ratingSending');
    try {
      const response = await fetch('api/rating', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          value: ratingValue,
          feedback: feedback || undefined,
          locale: TQ.i18n.getLocale(),
          page: location.pathname,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'failed');
      storageSet(KEYS.rated, 'true');
      $('rating-form').hidden = true;
      $('rating-thanks').hidden = false;
      setTimeout(() => $('dlg-rating').close(), 1800);
    } catch (_) {
      toast(t('ratingFail'));
    } finally {
      send.textContent = t('ratingSend');
      validateRatingForm();
    }
  }

  function bindRating() {
    document.querySelectorAll('.star').forEach((star) => {
      star.addEventListener('click', () => {
        ratingValue = Number(star.dataset.value);
        document.querySelectorAll('.star').forEach((other) => {
          other.classList.toggle('on', Number(other.dataset.value) <= ratingValue);
        });
        validateRatingForm();
      });
    });
    $('rating-feedback').addEventListener('input', validateRatingForm);
    $('rating-send').addEventListener('click', submitRating);
    $('btn-rating-later').addEventListener('click', () => $('dlg-rating').close());
  }

  /* ---------- welcome dialog ---------- */

  function openWelcome() {
    const dialog = $('dlg-welcome');
    if (!dialog.open) dialog.showModal();
  }

  /* ---------- paste, tabs and drag and drop ---------- */

  async function pasteFromClipboard() {
    if (!navigator.clipboard || typeof navigator.clipboard.read !== 'function') {
      toast(t('toastPasteBlocked'));
      return;
    }
    try {
      const entries = await navigator.clipboard.read();
      const files = [];
      for (const entry of entries) {
        const type = entry.types.find((name) => name.startsWith('image/'));
        if (!type) continue;
        const blob = await entry.getType(type);
        const ext = type.split('/')[1] || 'png';
        files.push(new File([blob], 'pasted-' + stamp() + '.' + ext, { type }));
      }
      if (files.length > 0) {
        addFiles(files, 'upload');
      } else {
        toast(t('toastPaste'));
      }
    } catch (_) {
      toast(t('toastPasteBlocked'));
    }
  }

  function onGlobalPaste(event) {
    const target = event.target;
    if (target && target.closest && target.closest('input, textarea, [contenteditable]')) return;
    const clipboard = event.clipboardData;
    const files = clipboard ? Array.from(clipboard.files || []).filter(isImageFile) : [];
    if (files.length > 0) {
      event.preventDefault();
      addFiles(files, 'upload');
    }
  }

  function setTab(name) {
    document.querySelectorAll('[data-tab]').forEach((tab) => {
      tab.setAttribute('aria-selected', String(tab.dataset.tab === name));
    });
    $('panel-upload').hidden = name !== 'upload';
    $('panel-camera').hidden = name !== 'camera';
  }

  function bindDropzone() {
    const zone = $('dropzone');

    zone.addEventListener('click', (event) => {
      if (event.target.closest('button')) return;
      $('file-input').click();
    });

    zone.addEventListener('keydown', (event) => {
      if (event.target !== zone) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        $('file-input').click();
      }
    });

    ['dragenter', 'dragover'].forEach((type) => {
      zone.addEventListener(type, (event) => {
        event.preventDefault();
        zone.classList.add('over');
      });
    });

    ['dragleave', 'drop'].forEach((type) => {
      zone.addEventListener(type, (event) => {
        event.preventDefault();
        zone.classList.remove('over');
      });
    });

    zone.addEventListener('drop', (event) => {
      addFiles(event.dataTransfer.files, 'upload');
    });

    // Stop the browser opening a file that is dropped outside the drop zone.
    window.addEventListener('dragover', (event) => event.preventDefault());
    window.addEventListener('drop', (event) => {
      if (!zone.contains(event.target)) event.preventDefault();
    });
  }

  /* ---------- start up ---------- */

  function init() {
    TQ.i18n.apply();

    window.addEventListener('localechange', refresh);

    document.querySelectorAll('[data-locale]').forEach((button) => {
      button.addEventListener('click', (event) => {
        event.preventDefault();
        TQ.i18n.setLocale(button.dataset.locale);
      });
    });

    document.querySelectorAll('[data-tab]').forEach((tab) => {
      tab.addEventListener('click', () => setTab(tab.dataset.tab));
    });

    $('btn-choose').addEventListener('click', () => $('file-input').click());
    $('btn-paste').addEventListener('click', pasteFromClipboard);
    $('btn-camera').addEventListener('click', () => $('camera-input').click());

    $('file-input').addEventListener('change', (event) => {
      addFiles(event.target.files, 'upload');
      event.target.value = '';
    });
    $('camera-input').addEventListener('change', (event) => {
      addFiles(event.target.files, 'camera');
      event.target.value = '';
    });

    $('btn-clear').addEventListener('click', clearAll);
    $('btn-start-over').addEventListener('click', clearAll);

    $('btn-alert-hide').addEventListener('click', () => {
      storageSet(KEYS.alertHidden, 'true');
      $('alert').hidden = true;
    });

    $('btn-download').addEventListener('click', () => {
      const item = singleItem();
      if (item) downloadItem(item, 0);
    });
    $('btn-copy').addEventListener('click', copySingle);
    $('btn-share').addEventListener('click', shareSingle);
    $('btn-zip').addEventListener('click', downloadZip);
    $('btn-settings').addEventListener('click', openSettings);
    $('btn-settings-multi').addEventListener('click', openSettings);

    bindSettingsForm();
    bindRating();
    bindDropzone();
    document.addEventListener('paste', onGlobalPaste);

    $('btn-help').addEventListener('click', openWelcome);
    $('dlg-welcome').addEventListener('close', () => storageSet(KEYS.welcomed, 'true'));

    setTab('upload');
    if (storageGet(KEYS.welcomed) !== 'true') openWelcome();
    refresh();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
