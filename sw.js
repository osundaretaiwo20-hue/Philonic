// Philonic offline cache. Pages load fresh from the internet when you are online
// (so updates appear), and from the saved copy when you are offline.
var CACHE='philonic-v3';
var FILES=['./','index.html','voice.html','train.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return Promise.all(FILES.map(function(f){return c.add(new Request(f,{cache:'reload'}))}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==CACHE}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET')return;
  var page=r.mode==='navigate'||/\.(html|webmanifest|js)$/.test(new URL(r.url).pathname);
  if(page){
    e.respondWith(fetch(r).then(function(res){var copy=res.clone();caches.open(CACHE).then(function(c){c.put(r,copy)});return res}).catch(function(){return caches.match(r,{ignoreSearch:true}).then(function(m){return m||caches.match('index.html')})}));
  }else{
    e.respondWith(caches.match(r,{ignoreSearch:true}).then(function(m){return m||fetch(r)}));
  }
});
