/* كوافير بداية - Service Worker v2 */
var CACHE = 'bedaya-v2';
var CORE = ['./', 'index.html', 'manifest.json', 'products.json', 'admin.html'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(CORE); }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){ return k === CACHE ? null : caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

/* بيانات المتجر والصفحات: الشبكة أولاً عشان تحديثات المدير تظهر فوراً، والكاش احتياطي */
function networkFirst(req){
  return fetch(req).then(function(res){
    if (res && res.ok){
      var copy = res.clone();
      caches.open(CACHE).then(function(c){ c.put(req, copy); });
    }
    return res;
  }).catch(function(){
    return caches.match(req, { ignoreSearch: true }).then(function(hit){
      return hit || caches.match('index.html');
    });
  });
}

function cacheFirst(req){
  return caches.match(req, { ignoreSearch: true }).then(function(hit){
    return hit || fetch(req).then(function(res){
      if (res && res.ok){
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put(req, copy); });
      }
      return res;
    });
  });
}

self.addEventListener('fetch', function(e){
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  var fresh = req.mode === 'navigate'
    || /\/(index|admin)\.html$/.test(url.pathname) || url.pathname.endsWith('/')
    || url.pathname.indexOf('products.json') > -1
    || url.pathname.indexOf('/store-') > -1;
  e.respondWith(fresh ? networkFirst(req) : cacheFirst(req));
});
