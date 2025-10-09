const CACHE_NAME = 'nejat-pro-cache-v3'; // Increased version to trigger update
const OFFLINE_URL = '/offline';

// List of core files to cache on install
const CORE_ASSETS = [
    '/',
    '/manifest.json',
    '/icons/icon-192x192.png',
    '/icons/icon-512x512.png',
    OFFLINE_URL // Add the offline page to the core assets
];

// 1. Install the service worker and cache core assets
self.addEventListener('install', (event) => {
    console.log('Service Worker: Installing...');
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('Service Worker: Caching core assets');
                return cache.addAll(CORE_ASSETS);
            })
            .then(() => self.skipWaiting())
    );
});

// 2. Activate the service worker and clean up old caches
self.addEventListener('activate', (event) => {
    console.log('Service Worker: Activating...');
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Service Worker: Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// 3. Intercept fetch requests (Cache, then Network strategy with offline fallback)
self.addEventListener('fetch', (event) => {
    // We only want to handle navigation requests (for pages) with the offline fallback logic.
    if (event.request.mode === 'navigate') {
        event.respondWith(
            (async () => {
                try {
                    // First, try to use the navigation preload response if it's supported.
                    const preloadResponse = await event.preloadResponse;
                    if (preloadResponse) {
                        return preloadResponse;
                    }

                    // Always try the network first for navigation requests.
                    const networkResponse = await fetch(event.request);
                    return networkResponse;
                } catch (error) {
                    // Catch is triggered when the network request fails (e.g., offline).
                    console.log('Fetch failed; returning offline page instead.', error);

                    const cache = await caches.open(CACHE_NAME);
                    const cachedResponse = await cache.match(OFFLINE_URL);
                    return cachedResponse;
                }
            })()
        );
    } else {
         // For non-navigation requests (CSS, JS, images), use a cache-first strategy.
        event.respondWith(
            caches.match(event.request).then((cachedResponse) => {
                // Return the cached response if it exists.
                if (cachedResponse) {
                    return cachedResponse;
                }
                
                // Otherwise, fetch from the network, cache it, and return the response.
                return fetch(event.request).then((networkResponse) => {
                     // Check if we received a valid response
                    if(!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
                        return networkResponse;
                    }
                    
                    const responseToCache = networkResponse.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, responseToCache);
                    });
                    return networkResponse;
                });
            })
        );
    }
});