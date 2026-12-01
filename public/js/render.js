/* Draws the QR code and the Malaysia National QR card onto canvases. */
(function (global) {
  'use strict';

  const PINK = '#ec4899';
  const QUIET_ZONE = 2;
  const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  const NATIONAL_BAR_TEXT = 'MALAYSIA NATIONAL QR';

  // Card label sizing (same rules as the original app).
  const LABEL_FONT_SIZE = 44;
  const LABEL_MIN_FONT = 32;
  const LABEL_CHAR_RATIO = 0.5;

  function makeCanvas(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  /** Builds a grid of dark and light modules for the payload. */
  function buildMatrix(payload) {
    const qr = qrcode(0, 'M');
    qr.addData(payload);
    qr.make();
    const n = qr.getModuleCount();
    const dark = new Uint8Array(n * n);
    for (let row = 0; row < n; row++) {
      for (let col = 0; col < n; col++) {
        dark[row * n + col] = qr.isDark(row, col) ? 1 : 0;
      }
    }
    return { n, dark };
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawQr(ctx, matrix, x, y, size, style) {
    const total = matrix.n + QUIET_ZONE * 2;
    const cell = size / total;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = PINK;

    for (let row = 0; row < matrix.n; row++) {
      for (let col = 0; col < matrix.n; col++) {
        if (!matrix.dark[row * matrix.n + col]) continue;
        const cx = x + (col + QUIET_ZONE) * cell;
        const cy = y + (row + QUIET_ZONE) * cell;
        if (style === 'rounded') {
          roundRect(ctx, cx, cy, cell, cell, cell * 0.4);
          ctx.fill();
        } else {
          // Snap to whole pixels so neighbouring squares do not leave gaps.
          const x1 = Math.round(cx);
          const y1 = Math.round(cy);
          const x2 = Math.round(cx + cell);
          const y2 = Math.round(cy + cell);
          ctx.fillRect(x1, y1, x2 - x1, y2 - y1);
        }
      }
    }
  }

  function wrapWords(text, maxChars) {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const lines = [];
    let current = '';
    for (const word of words) {
      const next = current ? current + ' ' + word : word;
      if (next.length <= maxChars) {
        current = next;
        continue;
      }
      if (current) lines.push(current);
      current = word.length > maxChars ? word.slice(0, maxChars) : word;
    }
    if (current) lines.push(current);
    return lines;
  }

  function layoutLabel(text, maxWidth) {
    for (let size = LABEL_FONT_SIZE; size >= LABEL_MIN_FONT; size -= 2) {
      const maxChars = Math.max(8, Math.floor(maxWidth / (size * LABEL_CHAR_RATIO)));
      const lines = wrapWords(text, maxChars);
      if (lines.length <= 2) return { lines, fontSize: size };
    }
    const maxChars = Math.max(8, Math.floor(maxWidth / (LABEL_MIN_FONT * LABEL_CHAR_RATIO)));
    const lines = wrapWords(text, maxChars);
    return {
      lines: lines.length <= 2 ? lines : [lines[0], lines.slice(1).join(' ')],
      fontSize: LABEL_MIN_FONT,
    };
  }

  /** Places merchant and bank names under the QR. Returns the space they need. */
  function placeCardLabels(merchantName, bankName, maxWidth) {
    const merchant = merchantName && merchantName.trim() ? layoutLabel(merchantName, maxWidth) : null;
    const bank = bankName && bankName.trim() ? layoutLabel(bankName, maxWidth) : null;
    if (!merchant && !bank) return { area: 0, lines: [] };

    const singleLine = (label) =>
      !label || (label.lines.length === 1 && label.fontSize === LABEL_FONT_SIZE);

    if (merchant && bank && singleLine(merchant) && singleLine(bank)) {
      return {
        area: 110,
        lines: [
          { text: merchant.lines[0], y: 22, fontSize: LABEL_FONT_SIZE },
          { text: bank.lines[0], y: 78, fontSize: LABEL_FONT_SIZE },
        ],
      };
    }

    if (merchant && !bank && singleLine(merchant)) {
      return { area: 80, lines: [{ text: merchant.lines[0], y: 40, fontSize: LABEL_FONT_SIZE }] };
    }
    if (!merchant && bank && singleLine(bank)) {
      return { area: 80, lines: [{ text: bank.lines[0], y: 40, fontSize: LABEL_FONT_SIZE }] };
    }

    const placed = [];
    let cursor = 22;
    for (const label of [merchant, bank]) {
      if (!label) continue;
      if (placed.length > 0) cursor += 8;
      const step = Math.round(label.fontSize * 1.2);
      label.lines.forEach((text, index) => {
        placed.push({ text, y: cursor + index * step, fontSize: label.fontSize });
      });
      cursor += label.lines.length * step;
    }
    const last = placed[placed.length - 1];
    return { area: last.y + 32, lines: placed };
  }

  function renderPlain(matrix, style) {
    const size = 1000;
    const pad = Math.round(size * 0.08);
    const canvas = makeCanvas(size, size);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    drawQr(ctx, matrix, pad, pad, size - pad * 2, style);
    return canvas;
  }

  function renderDuitnow(matrix, opts) {
    const tall = opts.ratio === '3:4';
    const W = tall ? 900 : 1000;
    const H = tall ? 1200 : 1000;
    const PAD_X = 36;
    const PAD_Y = 24;
    const BORDER = 20;   // frame width at top and sides
    const BAR = 100;     // height of the bottom bar
    const RADIUS = 16;

    const contentW = W - PAD_X * 2;
    const contentH = H - PAD_Y * 2;
    const frame = Math.min(contentW, contentH);
    const frameX = PAD_X + (contentW - frame) / 2;
    const frameY = PAD_Y + (contentH - frame) / 2;
    const innerW = frame - BORDER * 2;
    const whiteH = frame - BORDER - BAR;

    const labels = opts.merchant || opts.bank
      ? placeCardLabels(opts.merchant, opts.bank, Math.max(120, innerW - 48))
      : { area: 0, lines: [] };

    const qrSize = Math.min(innerW - PAD_Y * 2, whiteH - PAD_Y * 2 - labels.area);
    const qrX = frameX + BORDER + (innerW - qrSize) / 2;
    const qrY = frameY + BORDER + PAD_Y;

    const canvas = makeCanvas(W, H);
    const ctx = canvas.getContext('2d');

    if (opts.bg === 'white') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);
    }

    ctx.fillStyle = PINK;
    roundRect(ctx, frameX, frameY, frame, frame, RADIUS + BORDER);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    roundRect(ctx, frameX + BORDER, frameY + BORDER, innerW, whiteH, RADIUS);
    ctx.fill();

    drawQr(ctx, matrix, qrX, qrY, qrSize, opts.style);

    const centreX = frameX + BORDER + innerW / 2;
    const top = qrY + qrSize;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#000000';
    for (const line of labels.lines) {
      ctx.font = `600 ${line.fontSize}px ${FONT}`;
      ctx.fillText(line.text, centreX, top + line.y);
    }

    ctx.fillStyle = '#ffffff';
    ctx.font = `600 44px ${FONT}`;
    ctx.fillText(NATIONAL_BAR_TEXT, centreX, frameY + frame - BAR / 2);

    return canvas;
  }

  /**
   * Renders one payload with the chosen settings.
   * info = { merchant, bank } where bank is only used when settings.showBank is on.
   */
  function renderItem(payload, info, settings) {
    const matrix = buildMatrix(payload);
    if (settings.layout === 'plain') return renderPlain(matrix, settings.style);
    return renderDuitnow(matrix, {
      merchant: info.merchant,
      bank: settings.showBank ? info.bank : null,
      ratio: settings.ratio,
      bg: settings.bg,
      style: settings.style,
    });
  }

  function canvasToBlob(canvas) {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('toBlob failed'));
      }, 'image/png');
    });
  }

  global.TQ = global.TQ || {};
  global.TQ.render = { renderItem, canvasToBlob };
})(window);
