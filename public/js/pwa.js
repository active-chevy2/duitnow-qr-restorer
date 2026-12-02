/* Registers the service worker that makes the app installable and usable offline. */
(function () {
  'use strict';

  // Service workers need HTTPS or localhost. Skip quietly everywhere else.
  if (!('serviceWorker' in navigator)) return;

  window.addEventListener('load', function () {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/', updateViaCache: 'none' })
      .catch(function (err) {
        console.warn('Service worker not registered:', err);
      });
  });
})();
