// Nejat Pro Service Worker for Prayer Time & Azan Push Notifications

self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', function (event) {
  let payload = {
    title: 'Nejat Pro',
    body: 'Time for prayer.',
    icon: '/logo.svg',
    badge: '/logo.svg',
    url: '/azan',
    tag: 'nejat-prayer-alert',
    muezzin: 'alafasy',
    prayer: '',
    soundEnabled: true,
  };

  if (event.data) {
    try {
      const data = event.data.json();
      const nested = data.data || {};
      const muezzin = data.muezzin || nested.muezzin || 'alafasy';
      const prayer = data.prayer || nested.prayer || '';
      const soundEnabled =
        typeof data.soundEnabled === 'boolean'
          ? data.soundEnabled
          : typeof nested.soundEnabled === 'boolean'
          ? nested.soundEnabled
          : true;
      const defaultAzanUrl = `/azan?playAzan=1&muezzin=${encodeURIComponent(muezzin)}${
        prayer ? `&prayer=${encodeURIComponent(prayer)}` : ''
      }`;

      payload = {
        ...payload,
        ...data,
        muezzin,
        prayer,
        soundEnabled,
        url: data.url || nested.url || defaultAzanUrl,
      };
    } catch {
      const text = event.data.text();
      if (text) {
        payload.body = text;
      }
    }
  }

  const options = {
    body: payload.body,
    icon: payload.icon || '/logo.svg',
    badge: payload.badge || '/logo.svg',
    tag: payload.tag || 'nejat-prayer-alert',
    renotify: true,
    requireInteraction: true,
    silent: false,
    vibrate: [300, 150, 300, 150, 400],
    actions: [
      { action: 'play_azan', title: 'Azan abspielen / Play Adhan' },
      { action: 'dismiss', title: 'Schließen / Dismiss' },
    ],
    data: {
      url: payload.url || '/azan?playAzan=1',
      muezzin: payload.muezzin,
      prayer: payload.prayer,
      playAzan: payload.soundEnabled !== false,
    },
  };

  event.waitUntil(
    Promise.all([
      self.registration.showNotification(payload.title, options),
      clients
        .matchAll({ type: 'window', includeUncontrolled: true })
        .then(function (clientList) {
          if (payload.soundEnabled !== false) {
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
        }),
    ])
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
  const playAzan = event.action === 'play_azan' || notifData.playAzan !== false;

  const fallbackUrl = playAzan
    ? `/azan?playAzan=1&muezzin=${encodeURIComponent(muezzin)}${
        prayer ? `&prayer=${encodeURIComponent(prayer)}` : ''
      }`
    : '/prayer-times';
  const targetUrl = notifData.url || fallbackUrl;

  event.waitUntil(
    clients
      .matchAll({
        type: 'window',
        includeUncontrolled: true,
      })
      .then(function (clientList) {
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
