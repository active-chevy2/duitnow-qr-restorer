/* DuitNow (Malaysia EMVCo) payload checks and name lookups.
 * The acquirer table, payload checks and CRC-16 check are adapted from
 * Tukar QR by Sharul Estar (MIT Licence). See NOTICE.md.
 */
(function (global) {
  'use strict';

  const DUITNOW_AID = 'A0000006150001';
  const MAX_PAYLOAD_LENGTH = 5000;
  const PRINTABLE_ASCII = /^[\x20-\x7E]*$/;

  // PayNet DuitNow acquirer IDs (tag 26, sub-tag 01) mapped to bank or e-wallet names.
  const ACQUIRER_NAMES = {
    '420709': 'Bank Simpanan Nasional',
    '432134': 'Al Rajhi Banking & Investment Corporation (Malaysia) Berhad',
    '432310': 'MBSB Bank Berhad',
    '501664': 'Affin Bank Berhad',
    '501854': 'CIMB Bank Berhad',
    '504324': 'OCBC Bank Berhad',
    '504374': 'Alliance Bank Malaysia Berhad',
    '519469': 'United Overseas Bank Berhad',
    '539981': 'Standard Chartered Bank Malaysia Berhad',
    '564160': 'RHB Bank Berhad',
    '564162': 'Public Bank Berhad',
    '564167': 'Bank Muamalat Malaysia Berhad',
    '564169': 'Ambank Malaysia Berhad',
    '588734': 'Maybank Berhad',
    '588830': 'Hong Leong Bank Berhad',
    '589170': 'Citibank Berhad',
    '589267': 'Bank Kerjasama Rakyat Malaysia Berhad',
    '589373': 'Bank Pertanian Malaysia Berhad (Agrobank)',
    '589836': 'HSBC Bank Malaysia Berhad',
    '603346': 'Bank Islam Malaysia Berhad',
    '629152': 'Bank of China (M) Berhad',
    '629188': 'Bank of America (M) Berhad',
    '629196': 'MUFG Bank (Malaysia) Berhad',
    '629204': 'BNP Paribas Malaysia Berhad',
    '629212': 'JP Morgan Chase Bank Berhad',
    '629220': 'Mizuho Bank (Malaysia) Berhad',
    '629238': 'Sumitomo Mitsui Banking Corporation (M) Berhad',
    '629246': 'Deutsche Bank (Malaysia) Berhad',
    '629253': 'Industrial and Commercial Bank of China (M) Berhad',
    '629261': 'China Construction Bank (Malaysia) Berhad',
    '629279': 'GX Bank Berhad (GXBank)',
    '629287': 'YTL Digital Bank Berhad (Ryt Bank)',
    '629295': 'AEON Bank (M) Berhad',
    '629303': 'Boost Bank Berhad',
    '629311': 'KAF Digital Bank Berhad',
    '639406': 'Kuwait Finance House (Malaysia) Berhad',
    '890004': 'ShopeePay Malaysia Sdn. Bhd.',
    '890012': 'BigPay Malaysia Sdn Bhd',
    '890020': 'Fave Asia Technologies Sdn Bhd',
    '890038': 'Finexus Cards Sdn Bhd',
    '890046': 'GPay Network (M) Sdn Bhd',
    '890053': 'TNG Digital Sdn Bhd',
    '890061': 'Axiata Digital eCode Sdn Bhd',
    '890079': 'iPay88 (M) Sdn Bhd',
    '890087': 'Razer Merchant Services Sdn Bhd',
    '890095': 'Revenue Solution Sdn Bhd',
    '890103': 'GHL Cardpay Sdn Bhd',
    '890111': 'Merchantrade Asia Sdn Bhd',
    '890129': 'Setel Pay Sdn Bhd (formerly known as Setel Ventures Sdn Bhd)',
    '890145': 'Fass Payment Solutions Sdn Bhd',
    '890160': 'Razorpay Curlec Sdn Bhd',
    '890178': 'Instapay Technologies Sdn. Bhd',
    '890194': 'Payex PLT',
    '890202': 'SiliconNet Technologies Sdn Bhd',
    '890210': 'MobilityOne Sdn Bhd',
    '890228': 'Koperasi Co-opbank Pertama Malaysia Berhad',
    '890236': 'Beez Fintech Sdn Bhd',
    '890244': 'Boost Connect Sdn Bhd',
    '890251': 'UniPin (M) Sdn Bhd',
    '890269': 'Paydibs Sdn Bhd',
    '890285': '2C2P System Sdn Bhd',
    '890293': 'Ampersand Pay Sdn Bhd',
    '890301': 'ManagePay Systems Sdn Bhd',
    '890319': 'Wannapay Sdn Bhd',
    '890327': 'MRuncit Commerce Sdn Bhd',
    '890335': 'Bangkok Bank Berhad',
    '890350': 'Wise Payments Malaysia Sdn Bhd',
    '890368': 'Cardbiz Payment Services Sdn Bhd',
    '890376': 'Gkash Sdn Bhd',
    '898989': 'JomPAY',
  };

  /** Reads EMVCo TLV fields (2-digit tag, 2-digit length, value) into a Map. */
  function parseTlv(data) {
    const map = new Map();
    let i = 0;
    while (i < data.length - 4) {
      const id = data.slice(i, i + 2);
      const len = parseInt(data.slice(i + 2, i + 4), 10);
      if (Number.isNaN(len) || len < 0 || i + 4 + len > data.length) break;
      map.set(id, data.slice(i + 4, i + 4 + len));
      i += 4 + len;
    }
    return map;
  }

  /** CRC-16/CCITT-FALSE, as used by EMVCo. */
  function crc16(data) {
    let crc = 0xffff;
    for (let i = 0; i < data.length; i++) {
      crc ^= data.charCodeAt(i) << 8;
      for (let j = 0; j < 8; j++) {
        crc = (crc & 0x8000) ? (crc << 1) ^ 0x1021 : crc << 1;
        crc &= 0xffff;
      }
    }
    return crc;
  }

  function crcMatches(payload) {
    const index = payload.lastIndexOf('6304');
    if (index === -1 || index + 8 > payload.length) return false;
    const stored = payload.slice(index + 4, index + 8);
    const computed = crc16(payload.slice(0, index + 4))
      .toString(16)
      .toUpperCase()
      .padStart(4, '0');
    return computed === stored;
  }

  /**
   * Returns { valid: true } or { valid: false, reason } where reason is a
   * translation key (errInvalid, errNotDuitNow or errCorrupt).
   */
  function validatePayload(payload) {
    if (typeof payload !== 'string' || !payload) return { valid: false, reason: 'errInvalid' };
    if (payload.length > MAX_PAYLOAD_LENGTH || !PRINTABLE_ASCII.test(payload)) {
      return { valid: false, reason: 'errInvalid' };
    }

    const tlv = parseTlv(payload);
    if (tlv.get('00') !== '02') return { valid: false, reason: 'errNotDuitNow' };
    if (tlv.get('58') !== 'MY') return { valid: false, reason: 'errNotDuitNow' };

    const merchantAccount = tlv.get('26');
    if (!merchantAccount) return { valid: false, reason: 'errInvalid' };
    if (parseTlv(merchantAccount).get('00') !== DUITNOW_AID) {
      return { valid: false, reason: 'errNotDuitNow' };
    }

    if (!crcMatches(payload)) return { valid: false, reason: 'errCorrupt' };
    return { valid: true };
  }

  function parseMerchantName(payload) {
    const value = parseTlv(payload).get('59');
    return value && value.trim() ? value.trim() : null;
  }

  function parseBankName(payload) {
    const merchantAccount = parseTlv(payload).get('26');
    if (!merchantAccount) return null;
    const acquirerId = parseTlv(merchantAccount).get('01');
    if (!acquirerId || !/^\d{4,6}$/.test(acquirerId)) return null;
    return ACQUIRER_NAMES[acquirerId] || null;
  }

  /** Short, safe base name for file names, for example "ALI_STORE". */
  function formatBaseName(merchantName) {
    if (!merchantName) return 'qr';
    const cleaned = merchantName.replace(/[^a-zA-Z0-9\s]/g, '').slice(0, 20).trim();
    return cleaned || 'qr';
  }

  global.TQ = global.TQ || {};
  global.TQ.duitnow = {
    validatePayload,
    parseMerchantName,
    parseBankName,
    formatBaseName,
  };
})(window);
