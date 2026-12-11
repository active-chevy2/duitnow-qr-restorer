# Notice and Credits

DuitNow QR Restorer is based in part on **Tukar QR** by **Sharul Estar**. Tukar QR is released under the MIT Licence.

- Original project: https://github.com/shahrulestar/tukarqr
- Live site: https://tukarqr.my

This project is separate from Tukar QR and is not endorsed by its author.

## What came from Tukar QR

- **`public/js/duitnow.js`** (adapted): the PayNet DuitNow acquirer ID table that maps codes to bank and e-wallet names, the DuitNow payload checks, and the CRC-16/CCITT-FALSE check.
- **`public/js/decode.js`** and **`public/js/render.js`** (modelled on): the approach to finding a QR code by trying several sizes and filters, and the way the Malaysia National QR card is drawn.
- **`server.js`** (modelled on): the star rating relay that forwards ratings and optional feedback to a Discord webhook.

## Licence

The original Tukar QR LICENSE file reads as follows. This notice must stay with any copy of the adapted code.

```
MIT License

Copyright (c) 2026 Tukar QR contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

The rest of DuitNow QR Restorer is licensed under the MIT Licence in [LICENSE](LICENSE).
