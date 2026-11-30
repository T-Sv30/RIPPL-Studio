// Offline support for the browser version. The Android app ships its files inside the app
// and never registers this.
//
// Strategy: answer from the cache straight away and refresh the cache in the background, so
// the app opens instantly, works offline, and picks up a new version on the following visit.

'use strict';

// v2: v1 matched files while ignoring their "?v=" stamp, and the browser returns the oldest of
// several matches, so after an update it could keep serving old code. v2 stores each file once,
// under its address without the stamp, and the new name clears the old cache on activation.
const CACHE = 'rippl-studio-v2';
const SHELL = [
    './',
    'index.html',
    'ui.css',
    'native.js',
    'ui.js',
    'script.js',
    'LDR_LLL1_0.png',
    'manifest.webmanifest',
    'icons/icon-192.png',
    'icons/icon-512.png',
    'icons/apple-touch-icon.png',
];

// One cache entry per file: the address without its query ("?v=1.0.8", "?wallpaper=1")
function cacheKey (url) {
    const u = new URL(url, self.location.href);
    u.search = '';
    u.hash = '';
    return u.href;
}

self.addEventListener('install', event => {
    // Straight from the network, never the browser's own HTTP cache, so a new version starts fresh
    event.waitUntil(caches.open(CACHE)
        .then(cache => Promise.all(SHELL.map(path => fetch(new Request(path, { cache: 'reload' })).then(response => {
            if (!response.ok) throw new Error('Could not fetch ' + path);
            return cache.put(cacheKey(path), response);
        }))))
        .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', event => {
    const request = event.request;
    if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

    const key = cacheKey(request.url);
    event.respondWith(caches.open(CACHE).then(async cache => {
        const cached = await cache.match(key);
        const fresh = fetch(request).then(response => {
            if (response.ok && response.type === 'basic') cache.put(key, response.clone());
            return response;
        });
        if (cached) {
            event.waitUntil(fresh.catch(() => { /* offline: the cached copy is enough */ }));
            return cached;
        }
        return fresh;
    }));
});
