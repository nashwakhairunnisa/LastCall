/**
 * LastCall — Service Worker (RFC-compliant PWA & Offline Engine)
 * Cache version: lastcall-v1.0.0
 */

const CACHE_NAME = 'lastcall-cache-v1.0.0';

// Core assets required to boot the application shell offline
const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/manifest.json',
  '/favicon.svg',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/icons/icon-512x512-maskable.png',
  '/icons/apple-touch-icon.png'
];

/**
 * INSTALL EVENT
 * Pre-caches the core application shell and triggers skipWaiting
 */
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => {
        return cache.addAll(PRECACHE_ASSETS).catch((err) => {
          console.warn('[LastCall SW] Some precache assets could not be cached immediately:', err);
        });
      })
      .then(() => self.skipWaiting())
  );
});

/**
 * ACTIVATE EVENT
 * Cleans up stale caches from previous application versions and claims clients
 */
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((name) => {
            if (name !== CACHE_NAME) {
              console.log('[LastCall SW] Deleting obsolete cache:', name);
              return caches.delete(name);
            }
          })
        );
      })
      .then(() => self.clients.claim())
  );
});

/**
 * FETCH EVENT
 * Dual caching strategy:
 * 1. Navigation requests (HTML): Network-first with Cache fallback (ensures fresh app on reload, but full offline boot).
 * 2. Static assets (JS, CSS, fonts, images): Cache-first with network fallback and dynamic runtime caching.
 */
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Only handle HTTP/HTTPS GET requests
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Ignore non-http/https (e.g. chrome-extension://)
  if (!url.protocol.startsWith('http')) return;

  // 1. Navigation Request (HTML page navigation)
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, responseClone);
            });
          }
          return networkResponse;
        })
        .catch(async () => {
          // If offline, return cached index.html or cached match
          const cachedResponse = await caches.match(request);
          if (cachedResponse) return cachedResponse;

          const shellResponse = await caches.match('/index.html');
          if (shellResponse) return shellResponse;

          return new Response(
            '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>LastCall Offline</title></head><body style="font-family:sans-serif;text-align:center;padding:2rem;"><h1>LastCall is Offline</h1><p>Please connect to the internet or reload once network is restored.</p></body></html>',
            { headers: { 'Content-Type': 'text/html' } }
          );
        })
    );
    return;
  }

  // 2. Static Assets (Scripts, Styles, Fonts, Images)
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        // Fetch in background to revalidate cache (Stale-While-Revalidate for local assets)
        fetch(request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              const responseClone = networkResponse.clone();
              caches.open(CACHE_NAME).then((cache) => {
                cache.put(request, responseClone);
              });
            }
          })
          .catch(() => {
            /* Network failed silently, cached version served */
          });

        return cachedResponse;
      }

      // If not in cache, fetch from network and cache for subsequent offline sessions
      return fetch(request)
        .then((networkResponse) => {
          if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
            return networkResponse;
          }

          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseClone);
          });

          return networkResponse;
        })
        .catch(() => {
          // Fallback if resource unavailable offline
          return new Response('', { status: 408, statusText: 'Request timed out / offline.' });
        });
    })
  );
});

/**
 * CLIENT MESSAGING
 * Supports manual skipWaiting command from client UI
 */
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

/**
 * PUSH NOTIFICATION EVENT (Phase 6 Foundation & Phase 7 Preparation)
 * Handles incoming push payloads when Web Push API backend is connected.
 */
self.addEventListener('push', (event) => {
  let data = {
    title: 'LastCall Expiration Alert',
    body: 'You have items nearing their expiration date. Check your inventory!',
    icon: '/icons/icon-192x192.png',
    badge: '/favicon.svg',
    tag: 'lastcall-expiry',
    data: { url: '/' }
  };

  if (event.data) {
    try {
      const payload = event.data.json();
      data = { ...data, ...payload };
    } catch {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body,
    icon: data.icon || '/icons/icon-192x192.png',
    badge: data.badge || '/favicon.svg',
    tag: data.tag || 'lastcall-expiry',
    vibrate: [100, 50, 100],
    data: data.data || { url: '/' }
  };

  event.waitUntil(self.registration.showNotification(data.title, options));
});

/**
 * NOTIFICATION CLICK EVENT
 * Focuses or opens the LastCall window when user interacts with a notification
 */
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const targetUrl = event.notification.data?.url || '/';

  event.waitUntil(
    clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if (client.url.includes(self.registration.scope) && 'focus' in client) {
            return client.focus();
          }
        }
        if (clients.openWindow) {
          return clients.openWindow(targetUrl);
        }
      })
  );
});
