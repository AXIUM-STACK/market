/* eslint-disable */
/**
 * AXIUMarket — Production Progressive Web App Service Worker
 * Version: v1.0.0
 *
 * Principes clés :
 * 1. ZÉRO cache aveugle : jamais de cache sur données privées, tokens ou dashboard/admin.
 * 2. Network-First pour les pages publiques avec fallback vers cache visité ou /offline.
 * 3. Cache-First pour les assets immuables (Next.js static chunks, polices, icônes).
 * 4. Cache dynamique borné (LRU) pour les images produits récemment consultées.
 * 5. Bypasses stricts pour WhatsApp, API backend et mutations.
 */

const VERSION = "v1";
const STATIC_CACHE = `axiumarket-static-${VERSION}`;
const PAGES_CACHE = `axiumarket-pages-${VERSION}`;
const IMAGES_CACHE = `axiumarket-images-${VERSION}`;
const OFFLINE_CACHE = `axiumarket-offline-${VERSION}`;

const CURRENT_CACHES = [STATIC_CACHE, PAGES_CACHE, IMAGES_CACHE, OFFLINE_CACHE];

// Limites de stockage pour éviter la saturation mémoire mobile
const MAX_IMAGES_COUNT = 60;
const MAX_PAGES_COUNT = 30;

// Ressources essentielles pré-mises en cache pour le shell offline
const PRECACHE_ASSETS = [
  "/offline",
  "/favicon.ico",
  "/logo.png",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
];

// Routes expressément exclues de tout caching (Sécurité & Intégrité)
const SENSITIVE_PATH_PATTERNS = [
  /\/api\//i,
  /\/api-proxy\//i,
  /\/dashboard(\/.*)?$/i,
  /\/admin(\/.*)?$/i,
  /\/auth(\/.*)?$/i,
];

/**
 * Nettoyage LRU d'un cache pour ne pas dépasser un nombre maximal d'entrées
 */
async function trimCache(cacheName, maxItems) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length > maxItems) {
      const itemsToDelete = keys.length - maxItems;
      for (let i = 0; i < itemsToDelete; i++) {
        await cache.delete(keys[i]);
      }
    }
  } catch (err) {
    // Ignore trim errors
  }
}

/**
 * Détermine si une URL est privée ou sensible
 */
function isSensitiveUrl(url) {
  const pathname = url.pathname;
  return SENSITIVE_PATH_PATTERNS.some((pattern) => pattern.test(pathname));
}

// ─────────────────────────────────────────────────────────────────────────────
// Installation
// ─────────────────────────────────────────────────────────────────────────────
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(OFFLINE_CACHE);
      try {
        await cache.addAll(PRECACHE_ASSETS);
      } catch (err) {
        // En cas d'échec sur un asset non bloquant, tenter au moins /offline
        await cache.add("/offline").catch(() => null);
      }
    })()
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// Activation & Purge des anciens caches
// ─────────────────────────────────────────────────────────────────────────────
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames.map((name) => {
          if (
            name.startsWith("axiumarket-") &&
            !CURRENT_CACHES.includes(name)
          ) {
            return caches.delete(name);
          }
          return Promise.resolve();
        })
      );
      await self.clients.claim();
    })()
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// Réception de messages (ex: mise à jour immédiate skipWaiting)
// ─────────────────────────────────────────────────────────────────────────────
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// Stratégie d'interception réseau
// ─────────────────────────────────────────────────────────────────────────────
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // 1. Uniquement les requêtes GET (ignorer POST, PUT, DELETE, PATCH, etc.)
  if (request.method !== "GET") {
    return;
  }

  // 1b. En développement local, ne pas intercepter pour éviter les désynchronisations de cache Next.js
  if (url.hostname === "localhost" || url.hostname === "127.0.0.1") {
    return;
  }

  // 2. Ne jamais intercepter les protocoles non standards (chrome-extension, etc.)
  if (!url.protocol.startsWith("http")) {
    return;
  }

  // 3. Ne JAMAIS intercepter les requêtes WhatsApp ou services tiers externes
  if (
    url.hostname.includes("wa.me") ||
    url.hostname.includes("whatsapp.com") ||
    url.hostname.includes("google-analytics") ||
    url.hostname.includes("googletagmanager")
  ) {
    return;
  }

  // 4. Ne JAMAIS cacher les requêtes authentifiées ou endpoints sensibles
  if (
    request.headers.has("Authorization") ||
    request.headers.get("x-auth-token") ||
    isSensitiveUrl(url)
  ) {
    return;
  }

  // 5. Navigation de pages (mode: 'navigate')
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          // Network-first : toujours tenter d'avoir la version fraîche du serveur
          const networkResponse = await fetch(request);

          // Si OK et que ce n'est pas une page privée, on stocke dans le cache des pages visitées
          if (
            networkResponse &&
            networkResponse.status === 200 &&
            !isSensitiveUrl(url)
          ) {
            const cache = await caches.open(PAGES_CACHE);
            cache.put(request, networkResponse.clone()).then(() => {
              trimCache(PAGES_CACHE, MAX_PAGES_COUNT);
            });
          }

          return networkResponse;
        } catch (fetchError) {
          // Hors ligne : tenter de servir la page précédemment mise en cache
          const cachedResponse = await caches.match(request);
          if (cachedResponse) {
            return cachedResponse;
          }

          // Fallback : page offline dédiée
          const offlineFallback = await caches.match("/offline");
          if (offlineFallback) {
            return offlineFallback;
          }

          // Dernier recours si même /offline n'était pas présent
          return new Response(
            "<!DOCTYPE html><html><head><meta charset='utf-8'><title>Hors ligne - AXIUMarket</title></head><body><h1>AXIUMarket est actuellement hors connexion.</h1><p>Veuillez reconnecter votre appareil pour continuer.</p></body></html>",
            {
              status: 503,
              headers: { "Content-Type": "text/html; charset=utf-8" },
            }
          );
        }
      })()
    );
    return;
  }

  // 6. Assets statiques immuables Next.js, polices, scripts statiques
  // (/_next/static/, polices, icônes locales)
  const isNextStatic = url.pathname.startsWith("/_next/static/");
  const isIconOrFont =
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/fonts/") ||
    /\.(woff2?|ttf|eot)$/i.test(url.pathname);

  if (isNextStatic || isIconOrFont) {
    event.respondWith(
      (async () => {
        const cached = await caches.match(request);
        if (cached) {
          return cached;
        }

        try {
          const networkResponse = await fetch(request);
          if (networkResponse && networkResponse.status === 200) {
            const cache = await caches.open(STATIC_CACHE);
            cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        } catch (err) {
          return cached || new Response("", { status: 408 });
        }
      })()
    );
    return;
  }

  // 7. Images dynamiques (CDN ImageKit, Cloudinary, images locales)
  const isImageRequest =
    request.destination === "image" ||
    /\.(png|jpe?g|webp|svg|gif|avif)(\?.*)?$/i.test(url.pathname) ||
    url.hostname.includes("ik.imagekit.io") ||
    url.hostname.includes("res.cloudinary.com");

  if (isImageRequest) {
    event.respondWith(
      (async () => {
        // Cache-first avec mise à jour en arrière-plan (Stale-While-Revalidate léger)
        const cached = await caches.match(request);
        if (cached) {
          // Rafraîchir silencieusement en arrière-plan si réseau disponible
          fetch(request)
            .then((fresh) => {
              if (fresh && fresh.status === 200) {
                caches.open(IMAGES_CACHE).then((cache) => {
                  cache.put(request, fresh);
                });
              }
            })
            .catch(() => null);
          return cached;
        }

        try {
          const networkResponse = await fetch(request);
          if (
            networkResponse &&
            (networkResponse.status === 200 || networkResponse.status === 0)
          ) {
            const cache = await caches.open(IMAGES_CACHE);
            cache.put(request, networkResponse.clone()).then(() => {
              trimCache(IMAGES_CACHE, MAX_IMAGES_COUNT);
            });
          }
          return networkResponse;
        } catch (err) {
          // Si l'image n'est pas en cache et pas de réseau, fallback 404
          return (
            cached ||
            new Response("", {
              status: 408,
              headers: { "Content-Type": "text/plain" },
            })
          );
        }
      })()
    );
    return;
  }

  // 8. Tout le reste : Network Only par défaut (sécurité maximale)
});
