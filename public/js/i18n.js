/* Tiny translation helper. Supports English (en) and Bahasa Melayu (ms). */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'duitnow-qr-restorer-locale';

  const STRINGS = {
    en: {
      pageTitle: 'DuitNow QR Restorer',
      brand: 'DuitNow QR Restorer',
      tagline: 'Restore blurry DuitNow QR photos into a clear QR you can scan',
      tabUpload: 'Upload',
      tabCamera: 'Camera',
      dropTitle: 'Drop your DuitNow QR image here',
      dropHint: 'Choose a file, or press Ctrl+V (⌘V on Mac) to paste',
      chooseBtn: 'Choose image',
      pasteBtn: 'Paste image',
      cameraTitle: 'Take a photo of your DuitNow QR',
      cameraHint: 'Hold steady and keep the whole QR in the frame',
      cameraBtn: 'Open camera',
      imagesCount: '{n}/10 images',
      clearAll: 'Remove all',
      remove: 'Remove',
      statusPending: 'Waiting',
      statusDecoding: 'Reading QR…',
      statusDone: 'Read successfully',
      resultsTitle: 'Your QR is ready',
      resultsDesc: 'Scan this with your bank app to pay.',
      startOver: 'Start over',
      warnTitle: 'Before you scan',
      warn1: 'Check that the recipient name is correct.',
      warn2: 'Check the amount if one is shown.',
      warn3: 'Only scan QR codes from people you trust.',
      hide: 'Hide',
      settings: 'Settings',
      download: 'Download',
      copy: 'Copy',
      share: 'Share',
      downloadAll: 'Download all (ZIP)',
      settingsTitle: 'Export settings',
      settingsDesc: 'Choose how your QR image looks.',
      optLayout: 'Image type',
      layoutDuitnow: 'DuitNow card',
      layoutPlain: 'QR only',
      optStyle: 'Module style',
      styleClassic: 'Square',
      styleRounded: 'Rounded',
      showBank: 'Show bank name',
      optBg: 'Background',
      bgWhite: 'White',
      bgTransparent: 'Transparent',
      optRatio: 'Image size',
      done: 'Done',
      howTitle: 'How to use',
      howDesc: 'Turn your DuitNow QR into a clear one in three steps.',
      step1: 'Upload a photo, or take one with your camera.',
      step2: 'We read it in your browser and check it is a valid Malaysian DuitNow QR.',
      step3: 'Download, copy or share the clear QR.',
      privacyTitle: 'Privacy',
      privacy1: 'Your photos and QR data are read in your browser. They are never uploaded to this server.',
      privacy2: 'The only data sent to the server is a star rating, and any feedback you choose to write.',
      gotIt: 'Got it',
      showHelp: 'How to use',
      footerNote: 'Runs in your browser. Your QR data stays on your device.',
      ratingTitle: 'How was your experience?',
      ratingDesc: 'Rate DuitNow QR Restorer to help us improve it.',
      ratingFeedbackLabel: 'What can we improve? (optional)',
      ratingPlaceholder: 'Tell us about a problem or an idea…',
      ratingMin: 'Please write at least 10 characters, or leave it empty.',
      ratingSend: 'Send',
      ratingSending: 'Sending…',
      ratingThanks: 'Thank you for your feedback!',
      ratingLater: 'Maybe later',
      ratingFail: 'Your rating could not be sent. Please try again later.',
      toastUnsupported: 'Unsupported file. Use JPG, PNG, WebP or HEIC.',
      toastTooLarge: 'That image is over 30 MB.',
      toastBatch: 'You can add up to 10 images at a time.',
      toastDecodedOk: '{n} QR code(s) read successfully.',
      errNoQr: 'No QR code found. Try a closer, clearer photo.',
      errNotDuitNow: 'This is not a Malaysian DuitNow QR.',
      errCorrupt: 'This DuitNow QR looks damaged. Try another photo.',
      errInvalid: 'This is not a valid DuitNow QR format.',
      errLoad: 'This image could not be opened.',
      errHeic: 'This HEIC photo could not be converted. Try a JPG or PNG.',
      errTooBig: 'That image is over 4096 px. Try a smaller one.',
      errRender: 'Could not make the QR image. Please try again.',
      toastDownloaded: 'QR downloaded.',
      toastZip: '{n} QR images downloaded as a ZIP.',
      toastCopied: 'QR copied to clipboard.',
      toastCopyFail: 'Could not copy. Try downloading instead.',
      toastShareFail: 'Could not share on this device. Try downloading instead.',
      toastPaste: 'No image found. Copy an image first, or use the upload button.',
      toastPasteBlocked: 'Clipboard access was blocked. Use the upload button instead.',
      shareTitle: 'DuitNow QR',
    },
    ms: {
      pageTitle: 'DuitNow QR Restorer – Pemulih DuitNow QR',
      brand: 'DuitNow QR Restorer',
      tagline: 'Pulihkan gambar DuitNow QR yang kabur menjadi QR yang jelas dan boleh diimbas',
      tabUpload: 'Muat naik',
      tabCamera: 'Kamera',
      dropTitle: 'Lepaskan gambar DuitNow QR anda di sini',
      dropHint: 'Pilih fail, atau tekan Ctrl+V (⌘V pada Mac) untuk tampal',
      chooseBtn: 'Pilih imej',
      pasteBtn: 'Tampal imej',
      cameraTitle: 'Ambil gambar DuitNow QR anda',
      cameraHint: 'Pegang dengan stabil dan pastikan QR penuh dalam bingkai',
      cameraBtn: 'Buka kamera',
      imagesCount: '{n}/10 imej',
      clearAll: 'Buang semua',
      remove: 'Buang',
      statusPending: 'Menunggu',
      statusDecoding: 'Membaca QR…',
      statusDone: 'Berjaya dibaca',
      resultsTitle: 'QR anda sudah sedia',
      resultsDesc: 'Imbas kod ini dengan aplikasi bank anda untuk membayar.',
      startOver: 'Mula semula',
      warnTitle: 'Sebelum anda imbas',
      warn1: 'Semak nama penerima adalah betul.',
      warn2: 'Semak jumlah bayaran jika ada dipaparkan.',
      warn3: 'Hanya imbas kod QR daripada orang yang anda percaya.',
      hide: 'Sembunyi',
      settings: 'Tetapan',
      download: 'Muat turun',
      copy: 'Salin',
      share: 'Kongsi',
      downloadAll: 'Muat turun semua (ZIP)',
      settingsTitle: 'Tetapan eksport',
      settingsDesc: 'Pilih rupa imej QR anda.',
      optLayout: 'Jenis imej',
      layoutDuitnow: 'Kad DuitNow',
      layoutPlain: 'QR sahaja',
      optStyle: 'Gaya modul',
      styleClassic: 'Segi empat',
      styleRounded: 'Bulat',
      showBank: 'Papar nama bank',
      optBg: 'Latar belakang',
      bgWhite: 'Putih',
      bgTransparent: 'Lutsinar',
      optRatio: 'Saiz imej',
      done: 'Selesai',
      howTitle: 'Cara guna',
      howDesc: 'Tukar DuitNow QR anda kepada QR yang jelas dalam tiga langkah.',
      step1: 'Muat naik gambar, atau ambil gambar dengan kamera.',
      step2: 'Kami membacanya dalam pelayar anda dan menyemak ia DuitNow QR Malaysia yang sah.',
      step3: 'Muat turun, salin atau kongsi QR yang jelas.',
      privacyTitle: 'Privasi',
      privacy1: 'Gambar dan data QR anda dibaca dalam pelayar anda. Ia tidak dimuat naik ke pelayan ini.',
      privacy2: 'Satu-satunya data yang dihantar ke pelayan ialah penilaian bintang dan maklum balas jika anda menulisnya.',
      gotIt: 'Faham',
      showHelp: 'Cara guna',
      footerNote: 'Berjalan dalam pelayar anda. Data QR kekal pada peranti anda.',
      ratingTitle: 'Bagaimana pengalaman anda?',
      ratingDesc: 'Nilai DuitNow QR Restorer untuk membantu kami memperbaikinya.',
      ratingFeedbackLabel: 'Apa yang boleh kami perbaiki? (pilihan)',
      ratingPlaceholder: 'Beritahu kami tentang masalah atau idea…',
      ratingMin: 'Sila tulis sekurang-kurangnya 10 aksara, atau biarkan kosong.',
      ratingSend: 'Hantar',
      ratingSending: 'Menghantar…',
      ratingThanks: 'Terima kasih atas maklum balas anda!',
      ratingLater: 'Mungkin kemudian',
      ratingFail: 'Penilaian tidak dapat dihantar. Sila cuba lagi nanti.',
      toastUnsupported: 'Fail tidak disokong. Guna JPG, PNG, WebP atau HEIC.',
      toastTooLarge: 'Gambar itu melebihi 30 MB.',
      toastBatch: 'Anda boleh tambah sehingga 10 imej sekali gus.',
      toastDecodedOk: '{n} kod QR berjaya dibaca.',
      errNoQr: 'Tiada kod QR dijumpai. Cuba gambar yang lebih dekat dan jelas.',
      errNotDuitNow: 'Ini bukan DuitNow QR Malaysia.',
      errCorrupt: 'DuitNow QR ini nampak rosak. Cuba gambar lain.',
      errInvalid: 'Format DuitNow QR ini tidak sah.',
      errLoad: 'Gambar ini tidak dapat dibuka.',
      errHeic: 'Gambar HEIC ini tidak dapat ditukar. Cuba JPG atau PNG.',
      errTooBig: 'Gambar itu melebihi 4096 px. Cuba gambar yang lebih kecil.',
      errRender: 'QR tidak dapat dihasilkan. Sila cuba lagi.',
      toastDownloaded: 'QR dimuat turun.',
      toastZip: '{n} imej QR dimuat turun sebagai ZIP.',
      toastCopied: 'QR disalin ke papan klip.',
      toastCopyFail: 'Tidak dapat menyalin. Cuba muat turun.',
      toastShareFail: 'Tidak dapat berkongsi pada peranti ini. Cuba muat turun.',
      toastPaste: 'Tiada imej dijumpai. Salin imej dahulu, atau guna butang muat naik.',
      toastPasteBlocked: 'Akses papan klip disekat. Guna butang muat naik.',
      shareTitle: 'DuitNow QR',
    },
  };

  function detectLocale() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'ms') return saved;
    } catch (_) {
      /* storage may be blocked; fall through */
    }
    return (navigator.language || 'en').toLowerCase().startsWith('ms') ? 'ms' : 'en';
  }

  let locale = detectLocale();

  function t(key, params) {
    const table = STRINGS[locale] || STRINGS.en;
    let text = table[key] !== undefined ? table[key] : STRINGS.en[key];
    if (text === undefined) return key;
    if (params) {
      for (const name of Object.keys(params)) {
        text = text.split('{' + name + '}').join(String(params[name]));
      }
    }
    return text;
  }

  function apply() {
    document.documentElement.lang = locale;
    document.title = t('pageTitle');
    document.querySelectorAll('[data-i18n]').forEach((node) => {
      node.textContent = t(node.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((node) => {
      node.placeholder = t(node.dataset.i18nPlaceholder);
    });
    document.querySelectorAll('[data-locale]').forEach((node) => {
      node.setAttribute('aria-pressed', String(node.dataset.locale === locale));
    });
  }

  function setLocale(next) {
    if (next !== 'en' && next !== 'ms') return;
    locale = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (_) {
      /* ignore */
    }
    apply();
    window.dispatchEvent(new Event('localechange'));
  }

  global.TQ = global.TQ || {};
  global.TQ.i18n = { t, apply, setLocale, getLocale: () => locale };
})(window);
