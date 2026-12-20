# DuitNow QR Restorer

[![Deploy with OpenShip](https://openship.io/deploy.svg)](https://openship.io/deploy?repo=b3duZXIvcmVwbw)

<a href="https://www.aihonestybadge.com" target="_blank" rel="noopener"><img src="https://www.aihonestybadge.com/badges/ai-generated-small.svg" alt="AI Generated" height="20"></a>

> This content has been generated with the assistance of AI. We kindly ask that anyone who feels uncomfortable with AI or its users to please refrain from engaging. Thank you for your understanding.

Easily upgrade your current or low-quality DuitNow QR codes to crisp, high-quality images right in your browser. Don’t worry—your images stay private and are never uploaded anywhere.

## Run it

1. Copy the example settings: `cp .env.example .env`
2. Build and start: `docker compose up -d --build`
3. Open http://127.0.0.1:8088 (or the port you set in `TUKARQR_PORT`).

Put your reverse proxy (for example YunoHost's nginx) in front of `http://127.0.0.1:8088` and serve it over HTTPS. Copy and camera access need HTTPS on a real domain. `localhost` also works.

## Ratings

Set `DISCORD_RATING_WEBHOOK_URL` in `.env` to receive star ratings and feedback in a Discord channel. Leave it blank to turn ratings off. The app works without it.

## Credits and licence

DuitNow QR Restorer is based in part on [Tukar QR](https://github.com/shahrulestar/tukarqr) by Sharul Estar, which is released under the MIT Licence. Parts of the DuitNow checks and the bank name list come from that project. See [NOTICE.md](NOTICE.md) for what was adapted and the original licence text. This project is separate from Tukar QR and is not endorsed by its author.

## Update

```bash
docker compose up -d --build
```

## SEO

The site is indexed at `https://duitnow-qr-restorer.obulou.one` (English at `/`, Malay at `/ms/`). The two pages are generated from `scripts/index.template.html` and the text in `public/js/i18n.js`. After changing either, run `node scripts/build-pages.js`. `public/robots.txt` and `public/sitemap.xml` list the pages for search engines.
