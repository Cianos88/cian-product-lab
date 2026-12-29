'use strict';
const prefix='ember-steps-';
const cacheName=prefix+'v2';
const assets=['./','./index.html','./style.css','./dragon.js','./sanctuary.js','./steps.js',
  './manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(assets))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(
  keys.filter(key=>key.startsWith(prefix)&&key!==cacheName).map(key=>caches.delete(key))
)).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if (event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope)) return;
  event.respondWith(caches.open(cacheName).then(cache=>
    cache.match(event.request).then(cached=>cached || fetch(event.request))
  ));
});
