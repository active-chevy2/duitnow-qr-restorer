/* Tiny translation helper. Supports English (en) and Bahasa Melayu (ms). */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'duitnow-qr-restorer-locale';

  const STRINGS = {
    en: {
      pageTitle: 'DuitNow QR Restorer – Fix Blurry DuitNow QR Codes Online (Free)',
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
      seoWhyTitle: 'Why use DuitNow QR Restorer?',
      seoWhy1: 'Free and no sign-up. Restore up to 10 QR images at a time.',
      seoWhy2: 'Private. Your image is processed in your browser and never uploaded.',
      seoWhy3: 'Works with JPG, PNG, WebP and HEIC photos, from upload, paste or camera.',
      seoWhy4: 'Checks that the code is a valid Malaysian DuitNow QR before it makes the new image.',
      seoWhy5: 'Download, copy or share the clear QR, or download many at once as a ZIP.',
      seoIntro: 'Is your DuitNow QR too blurry, small or compressed for your bank app to scan? DuitNow QR Restorer rebuilds it as a sharp, high-resolution QR code in seconds.',
      seoHowTitle: 'How to restore a blurry DuitNow QR code',
      seoFaqTitle: 'Frequently asked questions',
      faq1q: 'What is a DuitNow QR code?',
      faq1a: 'DuitNow QR is the national QR payment standard in Malaysia. One QR code can receive payments from many banks and e-wallets.',
      faq2q: 'Why does my DuitNow QR not scan?',
      faq2a: 'Photos and screenshots are often blurry, low resolution, cropped, or compressed by chat apps. Scanners then cannot read the small squares of the code.',
      faq3q: 'Is it safe? Do you upload my QR?',
      faq3a: 'It is safe. Everything happens in your browser, and your photo and QR data stay on your device. Only an optional star rating and feedback are sent to the server.',
      faq4q: 'Is DuitNow QR Restorer free?',
      faq4a: 'Yes. It is free and you do not need an account.',
      faq5q: 'Does it change the payment details?',
      faq5a: 'No. It reads the data in your QR and draws a new, clean QR with the same data. Always check the recipient name and amount before you pay.',
      faq6q: 'Which image formats can I use?',
      faq6a: 'JPG, PNG, WebP and HEIC photos, up to 30 MB each. You can paste an image, upload files, or use your camera.',
    },
    ms: {
      pageTitle: 'DuitNow QR Restorer – Pulihkan DuitNow QR Kabur Dalam Talian (Percuma)',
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
      seoWhyTitle: 'Kenapa guna DuitNow QR Restorer?',
      seoWhy1: 'Percuma dan tanpa pendaftaran. Pulihkan sehingga 10 imej QR sekali gus.',
      seoWhy2: 'Peribadi. Imej anda diproses dalam pelayar dan tidak pernah dimuat naik.',
      seoWhy3: 'Menyokong foto JPG, PNG, WebP dan HEIC, melalui muat naik, tampal atau kamera.',
      seoWhy4: 'Menyemak kod ialah DuitNow QR Malaysia yang sah sebelum imej baharu dibuat.',
      seoWhy5: 'Muat turun, salin atau kongsi QR yang jelas, atau muat turun banyak imej sekali gus dalam ZIP.',
      seoIntro: 'DuitNow QR anda terlalu kabur, kecil atau termampat untuk diimbas oleh aplikasi bank? DuitNow QR Restorer membina semula kod QR yang tajam dan beresolusi tinggi dalam beberapa saat.',
      seoHowTitle: 'Cara memulihkan kod DuitNow QR yang kabur',
      seoFaqTitle: 'Soalan lazim',
      faq1q: 'Apakah kod DuitNow QR?',
      faq1a: 'DuitNow QR ialah standard pembayaran QR kebangsaan di Malaysia. Satu kod QR boleh menerima bayaran daripada banyak bank dan e-dompet.',
      faq2q: 'Kenapa DuitNow QR saya tidak boleh diimbas?',
      faq2a: 'Foto dan tangkapan skrin selalunya kabur, beresolusi rendah, terpotong atau dimampatkan oleh aplikasi sembang. Pengimbas tidak dapat membaca petak kecil pada kod itu.',
      faq3q: 'Adakah ia selamat? Adakah QR saya dimuat naik?',
      faq3a: 'Ia selamat. Semuanya berlaku dalam pelayar anda, dan foto serta data QR kekal pada peranti anda. Hanya penilaian bintang dan maklum balas pilihan yang dihantar ke pelayan.',
      faq4q: 'Adakah DuitNow QR Restorer percuma?',
      faq4a: 'Ya. Ia percuma dan anda tidak perlu akaun.',
      faq5q: 'Adakah butiran pembayaran diubah?',
      faq5a: 'Tidak. Ia membaca data dalam QR anda dan melukis QR baharu yang bersih dengan data yang sama. Sentiasa semak nama penerima dan jumlah sebelum membayar.',
      faq6q: 'Format imej apa yang boleh digunakan?',
      faq6a: 'Foto JPG, PNG, WebP dan HEIC, sehingga 30 MB setiap satu. Anda boleh tampal imej, muat naik fail, atau guna kamera.',
    },
  };

  const MS_PATH = /^\/ms(\/|$)/;

  function detectLocale() {
    if (MS_PATH.test(location.pathname)) return 'ms';
    try {
      if (localStorage.getItem(STORAGE_KEY) === 'ms') {
        location.replace('/ms/' + location.search + location.hash);
        return 'ms';
      }
    } catch (_) {
      /* storage may be blocked; fall through */
    }
    return 'en';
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
    const target = next === 'ms' ? '/ms/' : '/';
    if (MS_PATH.test(location.pathname) !== (next === 'ms')) {
      history.replaceState(null, '', target + location.search + location.hash);
    }
    apply();
    window.dispatchEvent(new Event('localechange'));
  }

  global.TQ = global.TQ || {};
  global.TQ.i18n = { t, apply, setLocale, getLocale: () => locale };
})(window);
