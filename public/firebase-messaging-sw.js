/* Brain Quiz push service worker (Firebase Cloud Messaging web push).
   The sendNotification Cloud Function sends data-only messages: { title, body, link }.
   If a Brain Quiz tab is focused the message is handed to it (shown as a toast); otherwise a system notification
   is shown and clicking it opens the link. */

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

function readPayload(event) {
  if (!event.data) return null;
  try {
    const json = event.data.json();
    const data = json.data || {};
    const notification = json.notification || {};
    return {
      title: data.title || notification.title || 'Brain Quiz',
      body: data.body || notification.body || '',
      link: data.link || '/HomePage',
    };
  } catch {
    return { title: 'Brain Quiz', body: event.data.text(), link: '/HomePage' };
  }
}

self.addEventListener('push', (event) => {
  const message = readPayload(event);
  if (!message) return;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      const focused = clients.find((client) => client.focused);
      if (focused) {
        focused.postMessage({ type: 'push-notification', message });
        return undefined;
      }
      return self.registration.showNotification(message.title, {
        body: message.body,
        data: { link: message.link },
      });
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const link = (event.notification.data && event.notification.data.link) || '/HomePage';
  const url = new URL(link, self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      const open = clients.find((client) => client.url.startsWith(self.location.origin));
      if (open) {
        open.navigate(url);
        return open.focus();
      }
      return self.clients.openWindow(url);
    })
  );
});
