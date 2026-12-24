/* Dil: çevrimdışı çalışma. Aynı adreste (tixdinakar.github.io) MedLock ve atlas da var; yalnız "dil-" ile başlayan önbelleklere dokunulur.
   Kabuk sürüm sürüm topluca iner (arac/kur.py damga SURUM'u ve listeyi yazar): eski ve yeni dosya karışmaz.
   İçerik (veri/…?h=özet) değişmezdir, önbellekten açılır; dizin.json ağdan, ağ yoksa önbellekten. */
const SURUM = "27f0146dba";
const KABUK = ["./", "js/aciklama.js", "js/ana.js", "js/cekirdek/alistirma.js", "js/cekirdek/diller.js", "js/cekirdek/latince.js", "js/cekirdek/metin.js", "js/cekirdek/oturum.js", "js/cekirdek/profil.js", "js/cekirdek/puan.js", "js/cekirdek/rasgele.js", "js/cekirdek/tekrar.js", "js/cekirdek/turkce.js", "js/depo.js", "js/durum.js", "js/ekran/ben.js", "js/ekran/denetim.js", "js/ekran/ders.js", "js/ekran/dil.js", "js/ekran/not.js", "js/ekran/okuma.js", "js/ekran/sozluk.js", "js/ekran/tekrar.js", "js/ekran/yol.js", "js/kurs.js", "js/senkron.js", "js/ses.js", "js/tas.js", "js/yardim.js", "js/yon.js", "manifest.webmanifest", "simge/192.png", "simge/512.png", "simge/64.png", "simge/maske-512.png", "stil.css", "yazi/commissioner-cyrillic-wght-normal.woff2", "yazi/commissioner-latin-ext-wght-normal.woff2", "yazi/commissioner-latin-wght-normal.woff2", "yazi/piazzolla-cyrillic-wght-normal.woff2", "yazi/piazzolla-latin-ext-wght-normal.woff2", "yazi/piazzolla-latin-wght-normal.woff2"];
const AD = "dil-kabuk-" + SURUM, VERI = "dil-veri-1", KAPSAM = new URL("./", self.location).pathname;

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(AD).then(c => c.addAll(KABUK.map(u => new Request(u, { cache: "reload" })))));
});
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("dil-") && k !== AD && k !== VERI) await caches.delete(k);
  await self.clients.claim();
})()));
async function veri(q, u) {
  const c = await caches.open(VERI);
  if (u.searchParams.has("h")) {
    const v = await c.match(q); if (v) return v;
    const r = await fetch(q);
    if (r.ok) { for (const k of await c.keys()) if (new URL(k.url).pathname === u.pathname) await c.delete(k); await c.put(q, r.clone()); }
    return r;
  }
  try { const r = await fetch(q, { cache: "no-store" }); if (r.ok) await c.put(q, r.clone()); return r; } catch (e) { const v = await c.match(q); if (v) return v; throw e; }
}
self.addEventListener("fetch", e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== "GET" || u.origin !== self.location.origin || !u.pathname.startsWith(KAPSAM)) return;
  if (u.pathname.startsWith(KAPSAM + "veri/")) return e.respondWith(veri(q, u));
  e.respondWith((async () => (await (await caches.open(AD)).match(q.mode === "navigate" ? "./" : q, { ignoreSearch: true })) || fetch(q))());
});
