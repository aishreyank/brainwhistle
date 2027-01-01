/* Keeps the whole app on the phone so it opens without a connection.
   Change VERSION with every release: that is what makes phones fetch the new files. */
const VERSION = 'brainwhistle-4';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'privacy.html', 'font-licence.txt', 'css/fonts.css', 'css/app.css',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/core.js', 'js/words.js', 'js/art.js', 'js/people.js', 'js/play.js', 'js/charts.js', 'js/cloud.js', 'js/app.js',
  'js/games/lanterns.js', 'js/games/bellwether.js', 'js/games/sardine.js', 'js/games/luggage.js',
  'js/games/weight.js', 'js/games/pie.js', 'js/games/turnkey.js',
  'js/games/namedrop.js', 'js/games/smalltalk.js'
];
self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())
));
// Other sites can share this address, so only this app's own old copies are removed.
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(all => Promise.all(all.filter(k => k.startsWith('brainwhistle-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(caches.match(e.request, { cacheName: VERSION, ignoreSearch: true }).then(hit => hit || fetch(e.request)));
});
