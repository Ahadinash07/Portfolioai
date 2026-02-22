// PortfolioAI Service Worker — Offline-first with smart caching
const CACHE_NAME = 'portfolioai-v1';
const STATIC_CACHE = 'portfolioai-static-v1';
const API_CACHE = 'portfolioai-api-v1';

// Static assets to pre-cache
const PRECACHE_URLS = [
    '/',
    '/dashboard',
    '/interview',
    '/resume/upload',
    '/portfolio/builder',
    '/manifest.json',
];

// Install — Pre-cache static assets
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(STATIC_CACHE).then((cache) => {
            return cache.addAll(PRECACHE_URLS);
        }).then(() => self.skipWaiting())
    );
});

// Activate — Clean up old caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys.filter((key) => key !== STATIC_CACHE && key !== API_CACHE && key !== CACHE_NAME)
                    .map((key) => caches.delete(key))
            );
        }).then(() => self.clients.claim())
    );
});

// Fetch — Cache-first for static, network-first for API
self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);

    // API routes — network-first with cache fallback
    if (url.pathname.startsWith('/api/')) {
        event.respondWith(
            fetch(event.request)
                .then((response) => {
                    const clone = response.clone();
                    caches.open(API_CACHE).then((cache) => cache.put(event.request, clone));
                    return response;
                })
                .catch(() => caches.match(event.request))
        );
        return;
    }

    // Static data files — stale-while-revalidate
    if (url.pathname.startsWith('/data/')) {
        event.respondWith(
            caches.match(event.request).then((cached) => {
                const fetchPromise = fetch(event.request).then((response) => {
                    caches.open(STATIC_CACHE).then((cache) => cache.put(event.request, response.clone()));
                    return response;
                });
                return cached || fetchPromise;
            })
        );
        return;
    }

    // Everything else — cache-first with network fallback
    event.respondWith(
        caches.match(event.request).then((cached) => {
            if (cached) return cached;
            return fetch(event.request).then((response) => {
                if (response.status === 200) {
                    const clone = response.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
                }
                return response;
            });
        }).catch(() => {
            // Offline fallback for pages
            if (event.request.mode === 'navigate') {
                return caches.match('/dashboard');
            }
        })
    );
});

// Background Sync simulation
self.addEventListener('message', (event) => {
    if (event.data.type === 'SYNC_DATA') {
        // Sync offline changes when back online
        console.log('[SW] Sync request received:', event.data);
    }
    if (event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});
