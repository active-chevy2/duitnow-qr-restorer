# DuitNow QR Restorer — PRD

## Original Problem Statement
Replace every instance of "TukarQR", "Tukar QR", and similar variants with the intended brand name "DuitNow QR Restorer".

## Architecture
- Pure Node.js static file server (`server.js`) — no framework dependencies at runtime
- Vanilla browser JavaScript (i18n, app logic, QR decode/render)
- Supports English and Bahasa Melayu via i18n strings

## What Was Implemented

### 2026-12 — Brand Rename (TukarQR → DuitNow QR Restorer)
Files changed:
| File | What changed |
|------|-------------|
| `package.json` | `name` field: `tukarqr-selfhost` → `duitnow-qr-restorer` |
| `README.md` | Env var reference: `TUKARQR_PORT` → `DUITNOW_QR_RESTORER_PORT` |
| `docker-compose.yml` | Service name, image, container name, port env var updated |
| `server.js` | File comment, Discord embed title, console.log startup message |
| `public/index.html` | `<title>`, H1 brand text, rating dialog description |
| `public/js/i18n.js` | localStorage key, EN/MS `pageTitle`, `brand`, `ratingDesc` strings |
| `public/js/app.js` | File comment, all 4 `KEYS` localStorage key names |

## Core Requirements (static)
- All user-visible text shows "DuitNow QR Restorer" as brand
- localStorage keys prefixed `duitnow-qr-restorer-*`
- Docker artefacts (image, container, port env var) reference new brand

### 2026-12 — 502 Bug Fix (OpenShip routing)
- Reverted `docker-compose.yml` service name, container name, image name, and port env var back to `tukarqr`
- Root cause: OpenShip's internal nginx proxy was configured to route to container named `tukarqr`; renaming broke routing
- All user-visible brand text ("DuitNow QR Restorer") preserved; Docker infrastructure naming kept as `tukarqr` for compatibility

### 2026-12 — Credit to Tukar QR (MIT)
Files changed:
| File | What changed |
|------|-------------|
| `LICENSE` | Changed from WTFPL to MIT, with the Tukar QR and DuitNow QR Restorer copyright lines |
| `NOTICE.md` | New: credits Tukar QR and Sharul Estar, lists the adapted parts, includes Tukar QR's MIT notice |
| `README.md` | New "Credits and licence" section |
| `Dockerfile` | Copies `LICENSE` and `NOTICE.md` into the runtime image |
| `public/index.html` | Footer credit line linking to Tukar QR |
| `public/js/duitnow.js` | Header comment marking the adapted code |
| `public/sw.js` | `CACHE_NAME` bumped to `duitnow-qr-restorer-v2` |

## Backlog / Future
- P2: Update any social meta tags (og:title, twitter:title) to match new brand
- P2: Consider adding a favicon/logo that reflects the DuitNow QR Restorer branding
