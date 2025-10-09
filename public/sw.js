const CACHE_NAME = 'nejat-pro-cache-v2';
const urlsToCache = [
  '/',
  '/manifest.json',
  '/favicon.ico',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/offline',
];

// Install a service worker
self.addEventListener('install', event => {
  // Perform install steps
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function(cache) {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

// Activate the service worker and remove old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cache => {
          if (cache !== CACHE_NAME) {
            console.log('Service Worker: clearing old cache');
            return caches.delete(cache);
          }
        })
      );
    })
  );
});

// Cache and return requests
self.addEventListener('fetch', event => {
  if (event.request.mode === 'navigate') {
    event.respondWith(
      caches.open(CACHE_NAME).then(cache => {
        return fetch(event.request)
          .then(response => {
            // If the response is valid, clone it and store it in the cache.
            if (response.ok) {
              cache.put(event.request, response.clone());
            }
            return response;
          })
          .catch(() => {
            // If the network request fails, try to find a match in the cache.
            return cache.match(event.request)
              .then(response => {
                return response || cache.match('/offline');
              });
          });
      })
    );
  } else {
    event.respondWith(
      caches.open(CACHE_NAME).then(cache => {
        return cache.match(event.request)
          .then(response => {
            // Return the cached response if found, otherwise fetch from the network.
            return response || fetch(event.request).then(networkResponse => {
              // Cache the new resource for future use.
              if(networkResponse.ok) {
                 cache.put(event.request, networkResponse.clone());
              }
              return networkResponse;
            });
          });
      })
    );
  }
});
