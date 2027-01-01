// Nejat Pro Service Worker for Background Azan & Islamic Reminder Push Notifications (v6)
// Intentionally does NOT intercept or cache HTML/JS fetch requests so users always receive fresh deploys.

const SW_VERSION = 'v6';
const PUSH_META_CACHE = 'nejat-push-meta-v1';
const VAPID_CACHE_KEY = '/__nejat_vapid_key__';
const PENDING_SUB_CACHE_KEY = '/__nejat_pending_sub__';

async function purgeStaleCaches() {
  try {
    const cacheNames = await caches.keys();
    await Promise.all(
      cacheNames
        .filter(function (name) {
          return name !== PUSH_META_CACHE;
        })
        .map(function (name) {
          return caches.delete(name);
        })
    );
  } catch {
    // ignore cache cleanup failures
  }
}

self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    (async function () {
      await purgeStaleCaches();
      await self.clients.claim();
      try {
        const clientList = await clients.matchAll({
          type: 'window',
          includeUncontrolled: true,
        });
        for (let i = 0; i < clientList.length; i++) {
          clientList[i].postMessage({
            type: 'SW_ACTIVATED',
            version: SW_VERSION,
          });
        }
      } catch {
        // ignore client broadcast errors
      }
    })()
  );
});

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

async function saveMetaCache(key, value) {
  try {
    const cache = await caches.open(PUSH_META_CACHE);
    await cache.put(
      key,
      new Response(JSON.stringify(value), {
        headers: { 'Content-Type': 'application/json' },
      })
    );
  } catch {
    // ignore storage errors
  }
}

async function readMetaCache(key) {
  try {
    const cache = await caches.open(PUSH_META_CACHE);
    const res = await cache.match(key);
    if (!res) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function deleteMetaCache(key) {
  try {
    const cache = await caches.open(PUSH_META_CACHE);
    await cache.delete(key);
  } catch {
    // ignore
  }
}

self.addEventListener('message', function (event) {
  const data = event.data;
  if (!data || typeof data !== 'object') return;

  if (data.type === 'CACHE_VAPID_KEY' && typeof data.publicKey === 'string' && data.publicKey) {
    event.waitUntil(saveMetaCache(VAPID_CACHE_KEY, { publicKey: data.publicKey }));
  } else if (data.type === 'CLEAR_PENDING_SUBSCRIPTION') {
    event.waitUntil(deleteMetaCache(PENDING_SUB_CACHE_KEY));
  } else if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

async function showResilientNotification(title, fullOptions) {
  try {
    await self.registration.showNotification(title, fullOptions);
  } catch {
    // Fallback for browsers (e.g. Safari/iOS PWA) that reject actions/vibrate/renotify
    await self.registration.showNotification(title, {
      body: fullOptions.body,
      icon: fullOptions.icon,
      tag: fullOptions.tag,
      data: fullOptions.data,
    });
  }
}

self.addEventListener('push', function (event) {
  let payload = {
    title: 'Nejat Pro',
    body: 'Es gibt eine neue Erinnerung für dich.',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    url: '/reminders',
    tag: 'nejat-notification',
    topic: 'azan',
    muezzin: 'alafasy',
    prayer: '',
    soundEnabled: false,
  };

  if (event.data) {
    try {
      const data = event.data.json();
      const nested = data.data || {};
      const topic = data.topic || nested.topic || (data.prayer || nested.prayer ? 'azan' : 'reminder');
      const isAzan = topic === 'azan' || Boolean(data.prayer || nested.prayer);
      const muezzin = data.muezzin || nested.muezzin || 'alafasy';
      const prayer = data.prayer || nested.prayer || '';
      const soundEnabled = isAzan
        ? typeof data.soundEnabled === 'boolean'
          ? data.soundEnabled
          : typeof nested.soundEnabled === 'boolean'
            ? nested.soundEnabled
            : true
        : false;

      const defaultAzanUrl = `/azan?playAzan=1&muezzin=${encodeURIComponent(muezzin)}${
        prayer ? `&prayer=${encodeURIComponent(prayer)}` : ''
      }`;

      payload = {
        ...payload,
        ...data,
        topic,
        muezzin,
        prayer,
        soundEnabled,
        icon: data.icon && !String(data.icon).endsWith('.svg') ? data.icon : '/icon-192.png',
        badge: data.badge && !String(data.badge).endsWith('.svg') ? data.badge : '/icon-192.png',
        url: data.url || nested.url || (isAzan ? defaultAzanUrl : '/reminders'),
      };
    } catch {
      const text = event.data.text();
      if (text) {
        payload.body = text;
      }
    }
  }

  const isAzanPush = payload.topic === 'azan' || Boolean(payload.prayer);

  const options = {
    body: payload.body,
    icon: payload.icon || '/icon-192.png',
    badge: payload.badge || '/icon-192.png',
    tag: payload.tag || (isAzanPush ? 'nejat-prayer-alert' : `nejat-reminder-${payload.topic}`),
    renotify: true,
    requireInteraction: isAzanPush,
    silent: false,
    vibrate: isAzanPush ? [300, 150, 300, 150, 400] : [180, 100, 180],
    actions: isAzanPush
      ? [
          { action: 'play_azan', title: 'Azan abspielen / Play Adhan' },
          { action: 'dismiss', title: 'Schließen / Dismiss' },
        ]
      : [
          { action: 'open', title: 'Öffnen / Open' },
          { action: 'dismiss', title: 'Schließen / Dismiss' },
        ],
    data: {
      url: payload.url || (isAzanPush ? '/azan?playAzan=1' : '/reminders'),
      topic: payload.topic,
      muezzin: payload.muezzin,
      prayer: payload.prayer,
      playAzan: isAzanPush && payload.soundEnabled !== false,
    },
  };

  event.waitUntil(
    Promise.all([
      showResilientNotification(payload.title, options),
      clients
        .matchAll({ type: 'window', includeUncontrolled: true })
        .then(function (clientList) {
          if (isAzanPush && payload.soundEnabled !== false) {
            for (let i = 0; i < clientList.length; i++) {
              clientList[i].postMessage({
                type: 'PLAY_AZAN_PUSH',
                muezzin: payload.muezzin,
                prayer: payload.prayer,
                title: payload.title,
                body: payload.body,
                soundEnabled: true,
              });
            }
          }
        })
        .catch(function () {}),
    ])
  );
});

// Automatically recover when browsers rotate push endpoints in the background
self.addEventListener('pushsubscriptionchange', function (event) {
  event.waitUntil(
    (async function () {
      try {
        let newSub = event.newSubscription || null;

        if (!newSub) {
          let applicationServerKey =
            event.oldSubscription &&
            event.oldSubscription.options &&
            event.oldSubscription.options.applicationServerKey;

          if (!applicationServerKey) {
            const meta = await readMetaCache(VAPID_CACHE_KEY);
            if (meta && typeof meta.publicKey === 'string' && meta.publicKey) {
              applicationServerKey = urlBase64ToUint8Array(meta.publicKey);
            }
          }

          if (applicationServerKey) {
            newSub = await self.registration.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey,
            });
          }
        }

        if (newSub) {
          const serialized = typeof newSub.toJSON === 'function' ? newSub.toJSON() : null;
          if (serialized) {
            await saveMetaCache(PENDING_SUB_CACHE_KEY, serialized);
            const clientList = await clients.matchAll({
              type: 'window',
              includeUncontrolled: true,
            });
            for (let i = 0; i < clientList.length; i++) {
              clientList[i].postMessage({
                type: 'PUSH_SUBSCRIPTION_CHANGED',
                subscription: serialized,
              });
            }
          }
        }
      } catch {
        // Will recover on next app launch via PrayerNotificationManager
      }
    })()
  );
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();

  if (event.action === 'dismiss') {
    return;
  }

  const notifData = (event.notification && event.notification.data) || {};
  const muezzin = notifData.muezzin || 'alafasy';
  const prayer = notifData.prayer || '';
  const playAzan = event.action === 'play_azan' || notifData.playAzan === true;

  const fallbackUrl = playAzan
    ? `/azan?playAzan=1&muezzin=${encodeURIComponent(muezzin)}${
        prayer ? `&prayer=${encodeURIComponent(prayer)}` : ''
      }`
    : '/reminders';
  const targetUrl =
    typeof notifData.url === 'string' && notifData.url.startsWith('/') && !notifData.url.startsWith('//')
      ? notifData.url
      : fallbackUrl;

  event.waitUntil(
    clients
      .matchAll({
        type: 'window',
        includeUncontrolled: true,
      })
      .then(async function (clientList) {
        for (let i = 0; i < clientList.length; i++) {
          const client = clientList[i];
          if ('focus' in client) {
            if (playAzan) {
              client.postMessage({
                type: 'PLAY_AZAN_PUSH',
                muezzin,
                prayer,
                title: event.notification.title,
                body: event.notification.body,
                soundEnabled: true,
              });
            } else if ('navigate' in client && targetUrl) {
              try {
                await client.navigate(targetUrl);
              } catch {
                // ignore navigation restriction
              }
            }
            return client.focus();
          }
        }
        if (clients.openWindow) {
          return clients.openWindow(targetUrl);
        }
      })
  );
});
