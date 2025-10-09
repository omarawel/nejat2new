// Use a cache name that includes the version
const CACHE_NAME = 'nejat-pro-cache-v3';

// List of core files to be cached during installation
const urlsToCache = [
  '/',
  '/manifest.json',
  '/offline', // Cache the offline fallback page
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png'
];

// Install event: Open a cache and add the core files to it
self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

// Activate event: Clean up old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cache => {
          if (cache !== CACHE_NAME) {
            console.log('Deleting old cache:', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event: Handle network requests
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  // For API calls (e.g., aladhan.com), use a "stale-while-revalidate" strategy.
  if (url.origin.includes('api.aladhan.com') || url.origin.includes('api.alquran.cloud')) {
    event.respondWith(
      caches.open(CACHE_NAME).then(cache => {
        return cache.match(request).then(cachedResponse => {
          const fetchPromise = fetch(request).then(networkResponse => {
            cache.put(request, networkResponse.clone());
            return networkResponse;
          });
          // Return cached response immediately if available, otherwise wait for the network
          return cachedResponse || fetchPromise;
        });
      })
    );
    return;
  }

  // For page navigation and other assets, use a "Cache, then Network" strategy.
  // This provides a fast "offline-first" experience.
  event.respondWith(
    caches.match(request)
      .then(cachedResponse => {
        // If the resource is in the cache, return it
        if (cachedResponse) {
          return cachedResponse;
        }

        // If not in cache, fetch it from the network
        return fetch(request).then(
          networkResponse => {
            // If the fetch is successful, clone the response and cache it
            if (networkResponse && networkResponse.status === 200) {
              const responseToCache = networkResponse.clone();
              caches.open(CACHE_NAME)
                .then(cache => {
                  cache.put(request, responseToCache);
                });
            }
            return networkResponse;
          }
        ).catch(error => {
          console.log('Fetch failed; returning offline page instead.', error);
          
          // If the request is for a page navigation, return the offline fallback page.
          if (request.mode === 'navigate') {
            return caches.match('/offline');
          }
          
          // For other failed requests (like images), we can just let them fail.
        });
      })
  );
});
