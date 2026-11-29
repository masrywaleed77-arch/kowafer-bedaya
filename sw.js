/* كوافير بداية - Service Worker v3
   الشبكة أولاً لكل شيء (الصفحات، المنتجات، الصور) عشان التطبيق المثبت يجيب الجديد دايماً.
   الكاش للاحتياط بس لو مفيش نت. */
var CACHE = 'bedaya-v3';

self.addEventListener('install', function(e){
  self.skipWaiting();
});

self.addEventListener('activate', function(e){
  var hadOld = false;
  e.waitUntil(
    caches.keys().then(function(keys){
      hadOld = keys.some(function(k){ return k !== CACHE; });
      return Promise.all(keys.map(function(k){ return k === CACHE ? null : caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
      .then(function(){ return self.clients.matchAll({ type: 'window' }); })
      .then(function(list){
        /* تحديث من نسخة قديمة: أعيدي تحميل الشاشات المفتوحة مرة واحدة */
        if (hadOld) list.forEach(function(c){ try { c.navigate(c.url); } catch (err) {} });
      })
  );
});

function networkFirst(req){
  return fetch(req, { cache: 'reload' }).then(function(res){
    if (res && res.ok){
      var copy = res.clone();
      caches.open(CACHE).then(function(c){ c.put(req, copy); });
    }
    return res;
  }).catch(function(){
    return caches.match(req, { ignoreSearch: true }).then(function(hit){
      return hit || caches.match('index.html') || caches.match('./');
    });
  });
}

self.addEventListener('fetch', function(e){
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  e.respondWith(networkFirst(req));
});
