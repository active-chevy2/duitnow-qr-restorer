/* Finds a QR code in a canvas. Tries several sizes and filters, like the original app. */
(function (global) {
  'use strict';

  const BASE_SCALES = [1, 0.5, 0.2, 2, 3, 4];
  const FILTERS = ['grayscale(1)', 'contrast(1.3)', 'contrast(1.5) brightness(0.95)'];
  const THRESHOLDS = [100, 128, 150];
  const MAX_SIDE = 3000; // never upscale past this, to protect memory

  const pause = () => new Promise((resolve) => setTimeout(resolve, 0));

  function makeCanvas(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  function fits(width, height) {
    return width >= 16 && height >= 16 && width <= MAX_SIDE && height <= MAX_SIDE;
  }

  function readQr(canvas) {
    if (typeof jsQR !== 'function') throw new Error('jsQR is not loaded');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const found = jsQR(image.data, canvas.width, canvas.height, {
      inversionAttempts: 'attemptBoth',
    });
    return found && found.data ? found.data : null;
  }

  function drawScaled(source, width, height, filter) {
    const out = makeCanvas(width, height);
    const ctx = out.getContext('2d', { willReadFrequently: true });
    if (filter) ctx.filter = filter;
    ctx.drawImage(source, 0, 0, width, height);
    ctx.filter = 'none';
    return out;
  }

  function centerSquare(source) {
    const size = Math.min(source.width, source.height);
    const sx = Math.floor((source.width - size) / 2);
    const sy = Math.floor((source.height - size) / 2);
    const out = makeCanvas(size, size);
    out.getContext('2d').drawImage(source, sx, sy, size, size, 0, 0, size, size);
    return out;
  }

  function stretchContrast(source) {
    const out = drawScaled(source, source.width, source.height, null);
    const ctx = out.getContext('2d', { willReadFrequently: true });
    const image = ctx.getImageData(0, 0, out.width, out.height);
    const d = image.data;

    let min = 255;
    let max = 0;
    for (let i = 0; i < d.length; i += 4) {
      const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      if (lum < min) min = lum;
      if (lum > max) max = lum;
    }
    const range = max - min || 1;

    for (let i = 0; i < d.length; i += 4) {
      const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      const v = Math.round(((lum - min) / range) * 255);
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
    }
    ctx.putImageData(image, 0, 0);
    return out;
  }

  function binarize(source, threshold) {
    const out = drawScaled(source, source.width, source.height, null);
    const ctx = out.getContext('2d', { willReadFrequently: true });
    const image = ctx.getImageData(0, 0, out.width, out.height);
    const d = image.data;
    for (let i = 0; i < d.length; i += 4) {
      const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      const v = lum >= threshold ? 255 : 0;
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
    }
    ctx.putImageData(image, 0, 0);
    return out;
  }

  function buildScales(ratio) {
    const extra = [];
    if (ratio < 0.9) extra.push(0.75, 1.33, 1.5);
    if (ratio > 1.1) extra.push(0.75, 1.33);
    return [...new Set([...BASE_SCALES, ...extra])];
  }

  /** Returns the decoded text, or null if no QR code was found. */
  async function decodeCanvas(canvas) {
    const ratio = canvas.width / canvas.height;
    const scales = buildScales(ratio);

    async function attempt(source, scale, filter) {
      const w = Math.round(source.width * scale);
      const h = Math.round(source.height * scale);
      if (!fits(w, h)) return null;
      const result = readQr(drawScaled(source, w, h, filter));
      await pause();
      return result;
    }

    // Square photos use the image as is. Wide or tall photos also try the centre square first.
    const sources = ratio > 0.8 && ratio < 1.2 ? [canvas] : [centerSquare(canvas), canvas];

    for (const source of sources) {
      for (const scale of scales) {
        const found = await attempt(source, scale, null);
        if (found) return found;
      }
      for (const filter of FILTERS) {
        for (const scale of scales) {
          const found = await attempt(source, scale, filter);
          if (found) return found;
        }
      }
      for (const scale of scales) {
        const found = await attempt(source, scale, 'blur(0.5px)');
        if (found) return found;
      }
    }

    for (const scale of scales) {
      const w = Math.round(canvas.width * scale);
      const h = Math.round(canvas.height * scale);
      if (!fits(w, h)) continue;
      const found = readQr(stretchContrast(drawScaled(canvas, w, h, null)));
      await pause();
      if (found) return found;
    }

    for (const scale of [1, 2, 3]) {
      const w = Math.round(canvas.width * scale);
      const h = Math.round(canvas.height * scale);
      if (!fits(w, h)) continue;
      const stretched = stretchContrast(drawScaled(canvas, w, h, null));
      for (const threshold of THRESHOLDS) {
        const found = readQr(binarize(stretched, threshold));
        await pause();
        if (found) return found;
      }
    }

    return null;
  }

  global.TQ = global.TQ || {};
  global.TQ.decode = { decodeCanvas };
})(window);
