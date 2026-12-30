// Network first, so updates show up when online; the saved copy is used when offline.
const CACHE = 'tasuku-shiito-v1';

self.addEventListener('install', (event) => {
    event.waitUntil(caches.open(CACHE).then((cache) => cache.add('./')).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
    const { request } = event;
    // Only this app's own page. GitHub API calls are never cached.
    if (request.method !== 'GET' || request.mode !== 'navigate') return;
    event.respondWith(
        fetch(request)
            .then((response) => {
                if (response.ok) {
                    const copy = response.clone();
                    event.waitUntil(caches.open(CACHE).then((cache) => cache.put('./', copy)));
                }
                return response;
            })
            .catch(() => caches.match('./', { cacheName: CACHE }))
    );
});
