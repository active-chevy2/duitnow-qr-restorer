# syntax=docker/dockerfile:1

# Stage 1: install the browser libraries and copy their single-file builds.
FROM node:22-alpine AS vendor
WORKDIR /build
COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund \
 && mkdir -p /out \
 && cp node_modules/jsqr/dist/jsQR.js /out/jsQR.js \
 && cp node_modules/jszip/dist/jszip.min.js /out/jszip.min.js \
 && cp node_modules/heic2any/dist/heic2any.min.js /out/heic2any.min.js \
 && cp node_modules/qrcode-generator/qrcode.js /out/qrcode-generator.js

# Stage 2: small runtime image.
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    HOST=0.0.0.0

RUN addgroup -S -g 1001 app && adduser -S -u 1001 -G app app

COPY server.js ./
COPY LICENSE NOTICE.md ./
COPY public ./public
COPY --from=vendor /out ./public/vendor

USER app
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/healthz').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server.js"]
