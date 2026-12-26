self.addEventListener('push', event => {
  const data = (event.data && event.data.json().data) || {};
  const call = /call/i.test(data.body || '');
  event.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    // If the chat is on screen it already shows the message or rings
    if (list.some(c => c.visibilityState === 'visible')) return;
    return self.registration.showNotification(data.title || 'Our Chat', {
      body: data.body || 'New message',
      tag: call ? 'call' : 'message',
      renotify: true,
      requireInteraction: call,
      vibrate: call ? [600, 300, 600, 300, 600] : [200]
    });
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const open = list.find(c => c.url.startsWith(self.registration.scope));
    return open ? open.focus() : clients.openWindow(self.registration.scope);
  }));
});
