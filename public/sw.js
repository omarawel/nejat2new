// Nejat Pro Service Worker for Prayer Time & Reminder Push Notifications

self.addEventListener('push', function (event) {
  let payload = {
    title: 'Nejat Pro',
    body: 'Time for prayer.',
    icon: '/logo.svg',
    badge: '/logo.svg',
    url: '/prayer-times',
    tag: 'nejat-prayer-alert',
  };

  if (event.data) {
    try {
      const data = event.data.json();
      payload = {
        ...payload,
        ...data,
        url: data.url || (data.data && data.data.url) || '/prayer-times',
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
    vibrate: [200, 100, 200],
    data: { url: payload.url || '/prayer-times' },
  };

  event.waitUntil(self.registration.showNotification(payload.title, options));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  const targetUrl =
    (event.notification &&
      event.notification.data &&
      event.notification.data.url) ||
    '/prayer-times';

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
            client.navigate(targetUrl).catch(() => {});
            return client.focus();
          }
        }
        if (clients.openWindow) {
          return clients.openWindow(targetUrl);
        }
      })
  );
});
