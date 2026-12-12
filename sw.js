const CACHE_NAME = "boss-planner-v11";

const FILES = [
    "./",
    "./index.html",
    "./manifest.json",
    "./backup.js",
    "./icon-180.png",
    "./icon-192.png",
    "./icon-512.png"
];

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(FILES))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys.filter(key =>
                    key.startsWith("boss-planner-") &&
                    key !== CACHE_NAME
                ).map(key => caches.delete(key))
            )
        ).then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", event => {
    if (
        event.request.method !== "GET" ||
        new URL(event.request.url).origin !==
        self.location.origin
    ) return;

    event.respondWith(
        fetch(event.request)
            .then(async response => {
                if (response.ok) {
                    const cache =
                        await caches.open(CACHE_NAME);

                    await cache.put(
                        event.request,
                        response.clone()
                    );
                }

                return response;
            })
            .catch(async () => {
                const cached = await caches.match(
                    event.request,
                    { ignoreSearch: true }
                );

                if (cached) return cached;

                if (event.request.mode === "navigate") {
                    const fallback = await caches.match(
                        "./index.html"
                    );

                    if (fallback) return fallback;
                }

                return new Response(
                    "Brak połączenia z internetem.",
                    { status: 503 }
                );
            })
    );
});
