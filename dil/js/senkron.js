// Cihazlar arası senkron. İki yöntem, aynı birleştirme:
//  - claude: sayfa claude.ai'de açıksa artifact'in kendi veritabanı (kişiye özel alan); anahtar istemez.
//  - gist: GitHub Pages'te, MedLock'taki gibi kişinin kendi GitHub anahtarıyla gizli bir gist. Anahtar yalnız bu cihazda durur.
import { P, oku, yaz, icineAl, degisince, bugun, ayar } from "./depo.js";
import { parcala, topla } from "./cekirdek/profil.js";

export const SY = { yontem: "", son: 0, hata: "", suruyor: false };
let Y = null, zam = 0, bekle = 0, yenile = () => {};
const sirali = x => JSON.stringify(x, (k, v) => v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : 1)) : v);
const sureli = (s, ms, m) => Promise.race([s, new Promise((_, h) => setTimeout(() => h(new Error(m)), ms))]);

// ---------- claude.ai ----------
async function claudeYolu() {
  const c = globalThis.claude; if (!c || typeof c.use !== "function") return null;
  const [db, kisi] = await Promise.all([c.use("db"), c.use("user")]);
  const id = db && kisi && await kisi.id(); if (!id) return null;
  const kol = db.collection("data/users/" + id);
  return {
    ad: "claude", ara: 6000,
    async oku() { const s = await sureli(kol.get(), 12000, "Kayıtlara ulaşılamadı; bağlantı gelince yeniden denenir."); if (s.metadata.fromCache) throw new Error("Bağlantı yok; gelince eşitlenir."); return Object.fromEntries(s.docs.map(d => [d.id, d.data()])); },
    async yaz(degisen) { for (const [ad, v] of Object.entries(degisen)) await kol.doc(ad).set(v); },
  };
}

// ---------- GitHub gist ----------
const TANIM = "Dil senkron";
async function gh(tok, method, yol, body) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 20000);
  let r;
  try { r = await fetch("https://api.github.com" + yol, { method, cache: "no-store", signal: ac.signal, body: body && JSON.stringify(body), headers: { Authorization: "Bearer " + tok, Accept: "application/vnd.github+json" } }); }
  catch (e) { throw new Error("Bağlantı kurulamadı; internet gelince yeniden denenir."); } finally { clearTimeout(t); }
  if (r.ok) return r.json();
  let m = ""; try { m = (await r.json()).message || ""; } catch (e) { /* gövde yok */ }
  if (r.status === 401) throw new Error("Senkron anahtarı geçersiz ya da süresi dolmuş. Yeni anahtar gir.");
  if (r.status === 429 || (r.status === 403 && (r.headers.get("x-ratelimit-remaining") === "0" || /rate limit/i.test(m)))) {
    const ra = +r.headers.get("retry-after") * 1000, rs = +r.headers.get("x-ratelimit-reset") * 1000 - Date.now();
    bekle = Date.now() + (ra || Math.max(6e4, rs || 6e5));
    throw new Error("GitHub kısa süreliğine sınırladı; kendiliğinden yeniden denenir.");
  }
  if (r.status === 403 || r.status === 404) throw new Error("Anahtarın gist izni yok (GitHub " + r.status + ").");
  throw new Error("GitHub " + r.status + (m ? ": " + m : ""));
}
async function gistYolu() {
  const s = await oku("senkron"); if (!s || !s.tok || !s.ad) return null;
  const on = s.ad + "~";
  const bul = async () => {
    if (s.gist) return s.gist;
    for (let p = 1; p <= 5; p++) { const L = await gh(s.tok, "GET", `/gists?per_page=100&page=${p}`), g = L.find(x => x.description === TANIM); if (g) { s.gist = g.id; break; } if (L.length < 100) break; }
    if (!s.gist) s.gist = (await gh(s.tok, "POST", "/gists", { description: TANIM, public: false, files: { "OKU.md": { content: "Dil uygulamasının ilerleme kayıtları. Silersen senkron sıfırdan başlar." } } })).id;
    await yaz("senkron", s); return s.gist;
  };
  return {
    ad: "gist", ara: 20000,
    async oku() {
      const g = await gh(s.tok, "GET", "/gists/" + await bul()), o = {};
      for (const [ad, f] of Object.entries(g.files || {})) if (ad.startsWith(on)) {
        const ic = f.truncated ? await (await fetch(f.raw_url, { cache: "no-store" })).text() : f.content;
        try { o[ad.slice(on.length).replace(/\.json$/, "")] = JSON.parse(ic); } catch (e) { /* bozuk parça: yerel kayıt yazılır */ }
      }
      return o;
    },
    async yaz(degisen) { await gh(s.tok, "PATCH", "/gists/" + await bul(), { files: Object.fromEntries(Object.entries(degisen).map(([a, v]) => [`${on}${a}.json`, { content: JSON.stringify(v) }])) }); },
  };
}
export async function gistKur(tok, ad) {
  await gh(tok, "GET", "/gists?per_page=1");
  await yaz("senkron", { tok, ad: ad.trim() }); Y = await gistYolu(); SY.yontem = "gist"; return esitle();
}
export async function gistBirak() { await yaz("senkron", null); Y = null; SY.yontem = ""; SY.hata = ""; }
export const gistBilgi = async () => { const s = await oku("senkron"); return s && s.tok ? { ad: s.ad } : null; };

// ---------- ortak ----------
let suren = null, yeniden = false;
export function esitle() {
  if (!Y) return Promise.resolve(false);
  if (Date.now() < bekle) return Promise.resolve(false);
  if (suren) { yeniden = true; return suren; }
  SY.suruyor = true;
  return suren = (async () => {
    let degisti = false;
    try {
      const u = JSON.parse(JSON.stringify(await Y.oku()));
      degisti = icineAl(topla(u));
      const b = parcala(P, bugun()), f = {};
      for (const [a, v] of Object.entries(b)) if (sirali(v) !== sirali(u[a] || null) && !(Object.keys(v).length === 1 && v.og && !Object.keys(v.og).length && !u[a])) f[a] = JSON.parse(JSON.stringify(v));
      if (Object.keys(f).length) await Y.yaz(f);
      SY.son = Date.now(); SY.hata = "";
    } catch (e) { SY.hata = e && e.message && !/^\w+_/.test(e.message) ? e.message : "Eşitlenemedi; birazdan yeniden denenir."; }
    SY.suruyor = false; suren = null;
    if (yeniden) { yeniden = false; yakinda(); }
    yenile(degisti);
    return degisti;
  })();
}
export function yakinda() { if (!Y) return; clearTimeout(zam); zam = setTimeout(esitle, Y.ara); }
/** f(degisti): senkron bitince çağrılır; ekran pasifse yeniden çizer. */
export async function senkronBaslat(f) {
  yenile = f;
  degisince(yakinda);
  addEventListener("online", () => esitle());
  document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - SY.son > 3e5) esitle(); });
  try { Y = await claudeYolu() || await gistYolu(); } catch (e) { Y = null; }
  if (Y) { SY.yontem = Y.ad; await esitle(); } else yenile(false);
}
