/* MUKISA — service worker. Bump CACHE_VERSION whenever any cached file changes
   so returning visitors pick up the update instead of a stale copy. */
var CACHE_VERSION = 'mukisa-v6-market-interface';

var SHELL = [
  './',
  './index.html', './story.html', './family.html', './companies.html',
  './city.html', './ranking.html',
  './joseph.html', './allen.html', './doreen.html', './collin.html',
  './keith.html', './rachel.html', './sarah.html', './faith.html', './noah.html',
  './styles.css', './script.js', './empire-data.js', './empire-live.js',
  './market.html', './portfolio.html', './market.css', './market-engine.js', './market-list.js', './market-detail.js',
  './shop.html', './ledger.html', './wealth-index.html',
  './shop/index.html', './ledger/index.html', './wealth-index/index.html',
  './family/joseph/index.html', './family/allen/index.html', './family/doreen/index.html',
  './family/collin/index.html', './family/keith/index.html', './family/rachel/index.html',
  './family/sarah/index.html', './family/faith/index.html', './family/noah/index.html',
  './market/kmi/index.html', './market/cmi/index.html', './market/menterprises/index.html',
  './market/sisters/index.html', './market/group/index.html',
  './market/mukisa-sisters/index.html', './market/mukisa-group/index.html',
  './assets/kmi.png', './assets/cmi.png', './assets/ment.png', './assets/sisters.png', './assets/group.png',
  './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-512-maskable.png', './icons/apple-touch-icon.png',
  './empire/index.html', './empire/manage.html', './empire/empire.css', './empire/app.js'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(function (cache) {
      return cache.addAll(SHELL);
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== CACHE_VERSION) return caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // let cross-origin (fonts CDN) pass straight through

  event.respondWith(
    caches.match(req).then(function (cached) {
      var network = fetch(req).then(function (res) {
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open(CACHE_VERSION).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () { return cached; });
      return cached || network;
    })
  );
});
