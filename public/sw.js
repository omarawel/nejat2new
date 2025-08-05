
self.addEventListener('push', function(event) {
    const data = event.data ? event.data.json() : {};
    const title = data.title || "Nejat Digital";
    const options = {
        body: data.body || "You have a new reminder.",
        icon: data.icon || "/icons/icon-192x192.png",
        badge: "/icons/icon-96x96.png",
    };

    event.waitUntil(
        self.registration.showNotification(title, options)
    );
});

self.addEventListener('notificationclick', function(event) {
    event.notification.close();
    event.waitUntil(
        clients.openWindow('/')
    );
});
