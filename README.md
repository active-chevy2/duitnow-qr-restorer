# DuitNow QR Restorer

Easily upgrade your existing or low-quality DuitNow QR codes to crisp, high-quality vector images—all done right in your browser. Plus, your images stay private and are never uploaded anywhere.

## Run it

1. Copy the example settings: `cp .env.example .env`
2. Build and start: `docker compose up -d --build`
3. Open http://127.0.0.1:8088 (or the port you set in `TUKARQR_PORT`).

Put your reverse proxy (for example YunoHost's nginx) in front of `http://127.0.0.1:8088` and serve it over HTTPS. Copy and camera access need HTTPS on a real domain. `localhost` also works.

## Ratings

Set `DISCORD_RATING_WEBHOOK_URL` in `.env` to receive star ratings and feedback in a Discord channel. Leave it blank to turn ratings off. The app works without it.

## Update

```bash
docker compose up -d --build
```
