const CACHE_NAME = "kasikar-khmer-v1.0";

// បញ្ជីឯកសារទាំងអស់ដែលត្រូវរក្សាទុកក្នុងទូរស័ព្ទសម្រាប់ប្រើពេលគ្មានអ៊ីនធឺណិត
const ASSETS_TO_CACHE = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./manifest.json",
  "./html2canvas.min.js",
  "./jspdf.umd.min.js",
  "./images/farmer-logo.png",
  "./images/sunrise-banner.jpg",
  "./images/background.png",
];

// ១. ដំឡើង និងរក្សាទុកឯកសារចូលក្នុងម៉ាស៊ីន (Install & Cache)
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    }),
  );
  self.skipWaiting();
});

// ២. លុបទិន្នន័យចាស់ចោលពេលមានការកែប្រែកូដថ្មី (Activate)
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        }),
      );
    }),
  );
});

// ៣. ទាញឯកសារពីម៉ាស៊ីនមកប្រើពេលគ្មានអ៊ីនធឺណិត (Fetch Offline)
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      return (
        cachedResponse ||
        fetch(event.request).catch(() => new Response("", { status: 408 }))
      );
    }),
  );
});
