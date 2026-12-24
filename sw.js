/* 3D Anatomi Atlası: çevrimdışı çalışma. Aynı adreste (tixdinakar.github.io) MedLock da var; önbellekler ortak bir yerde durur:
   yalnız "atlas-" ile başlayanlara dokunulur. Kabuk (?s=) ve paketler (?h=) özetli: önbellekten açılır. Sayfanın kendisi ağdan, ağ yoksa önbellekten. */
const KABUK = "atlas-kabuk-1", VERI = "atlas-veri-1", YAZI = "atlas-yazi-1", KAPSAM = new URL("./", self.location).pathname;
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil((async () => {
    const c = await caches.open(KABUK), r = await fetch("./", { cache: "reload" }), h = await r.clone().text();
    await c.put("./", r); await c.addAll([...h.matchAll(/(?:src|href)="([^"]+\?s=\w+)"/g)].map(m => m[1]));
  })().catch(() => {}));
});
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("atlas-") && ![KABUK, VERI, YAZI].includes(k)) await caches.delete(k);
  await self.clients.claim();
})()));
async function once(req, ad) {
  const c = await caches.open(ad), v = await c.match(req); if (v) return v;
  const r = await fetch(req); if (r.ok || r.type === "opaque") c.put(req, r.clone()); return r;
}
async function sayfa(req) {
  const c = await caches.open(KABUK);
  try {
    const r = await Promise.race([fetch(req), new Promise((_, h) => setTimeout(h, 4000))]);
    if (r.ok) c.put("./", r.clone()); return r;
  } catch (e) { return (await c.match("./")) || fetch(req); }
}
self.addEventListener("fetch", e => {
  const q = e.request, u = new URL(q.url); if (q.method !== "GET") return;
  if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") return e.respondWith(once(q, YAZI));
  if (u.origin !== self.location.origin || !u.pathname.startsWith(KAPSAM) || u.pathname.startsWith(KAPSAM + "dil/")) return;   // dil/ ayrı uygulama, işçisi kendinin
  if (q.mode === "navigate") return e.respondWith(sayfa(q));
  if (u.searchParams.has("h")) return e.respondWith(once(q, VERI));
  if (u.searchParams.has("s")) return e.respondWith(once(q, KABUK));
});
