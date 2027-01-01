const CACHE_NAME = "smart-shop-v8";

const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./app.js",
    "./stock.js",
    "./calculator.js",
    "./catalogue.js",
    "./catalogue-search.js",
    "./reports.js",
    "./dashboard.js",
    "./xlsx.full.min.js",
    "./backend-api.js",
    "./firebase.js",
    "./manifest.json",
    "./icon-192.png",
    "./icon-512.png"
];


// CONVERT FILE PATHS INTO ABSOLUTE URLs

const STATIC_FILES = new Set(
    FILES_TO_CACHE.map(file =>
        new URL(file, self.registration.scope).href
    )
);


// INSTALL SERVICE WORKER

self.addEventListener("install", event => {

    event.waitUntil((async () => {

        const cache = await caches.open(CACHE_NAME);

        await cache.addAll(
            FILES_TO_CACHE.map(file =>
                new Request(
                    new URL(file, self.registration.scope),
                    { cache: "reload" }
                )
            )
        );

        await self.skipWaiting();

    })());

});


// ACTIVATE AND REMOVE OLD APPLICATION CACHES

self.addEventListener("activate", event => {

    event.waitUntil((async () => {

        const keys = await caches.keys();

        await Promise.all(
            keys
                .filter(key =>
                    key.startsWith("smart-shop-") &&
                    key !== CACHE_NAME
                )
                .map(key => caches.delete(key))
        );

        await self.clients.claim();

    })());

});


// NETWORK-FIRST CACHING

self.addEventListener("fetch", event => {

    const request = event.request;

    // Ignore POST, PUT, DELETE and other requests

    if (request.method !== "GET") return;

    const url = new URL(request.url);

    // Ignore external services and URLs with query parameters

    if (url.origin !== self.location.origin) return;
    if (url.search) return;

    // Cache only approved static application files

    if (!STATIC_FILES.has(url.href)) return;

    event.respondWith((async () => {

        try {

            // Always try downloading the latest file first

            const response = await fetch(request, {
                cache: "no-store"
            });

            if (response.ok) {

                try {
                    const cache = await caches.open(CACHE_NAME);

                    await cache.put(request, response.clone());
                } catch (cacheError) {
                    console.warn("Cache update failed:", cacheError);
                }

            }

            return response;

        } catch (error) {

            // Use the saved file if the network is unavailable

            const cache = await caches.open(CACHE_NAME);

            const cachedFile = await cache.match(request);

            if (cachedFile) return cachedFile;

            return Response.error();

        }

    })());

});