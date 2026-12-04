// غيّر رقم النسخة كلما عدّلت ملفات الموقع ليتحدّث عند المستخدمين
const VERSION = "v1";
const CACHE = "ps-archive-" + VERSION;
const SHELL = ["./", "index.html", "manifest.json", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "icons/favicon-32.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  const url = new URL(req.url);
  // طلبات البحث (POST) وملفات الـ PHP دايماً من الشبكة، ما بنخزّنها أبداً
  if (req.method !== "GET" || url.origin !== location.origin || url.pathname.includes("/PSApp/")) return;

  // الصفحة: جرّب الشبكة أولاً، ولو ما في نت استخدم النسخة المخزّنة
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put("index.html", copy));
        return res;
      }).catch(() => caches.match("index.html"))
    );
    return;
  }
  // باقي الملفات (أيقونات…): من الكاش أولاً
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
