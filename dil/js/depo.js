// Kayıt: profil bu cihazda IndexedDB'de (yoksa localStorage, o da yoksa bellekte) durur. Aynı adreste MedLock da var:
// yalnız "dil" veritabanına ve "dil." ile başlayan anahtarlara dokunulur.
import { bosProfil, dilBolumu, birlestir } from "./cekirdek/profil.js";
import { gunNo, isle } from "./cekirdek/tekrar.js";

let db = null, yol = "bellek";
const bellek = {};
const ist = r => new Promise((t, h) => { r.onsuccess = () => t(r.result); r.onerror = () => h(r.error); });
async function ac() {
  try {
    db = await new Promise((t, h) => { const r = indexedDB.open("dil", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => t(r.result); r.onerror = () => h(r.error); setTimeout(h, 4000); });
    yol = "idb";
  } catch (e) { try { localStorage.setItem("dil.sina", "1"); localStorage.removeItem("dil.sina"); yol = "ls"; } catch (x) { yol = "bellek"; } }
}
export async function oku(k) {
  try { if (yol === "idb") return await ist(db.transaction("kv").objectStore("kv").get(k)); if (yol === "ls") return JSON.parse(localStorage.getItem("dil." + k)) ?? undefined; } catch (e) { /* aşağıya düş */ }
  return bellek[k];
}
export async function yaz(k, v) {
  bellek[k] = v;
  try { if (yol === "idb") await ist(db.transaction("kv", "readwrite").objectStore("kv").put(v, k)); else if (yol === "ls") localStorage.setItem("dil." + k, JSON.stringify(v)); return true; } catch (e) { return false; }
}

export let P = bosProfil();
export let CIHAZ = "c0";
const dinleyen = new Set();
/** Kalıcı bir değişiklikten sonra çağrılır (senkron bunu dinler). */
export const degisince = f => dinleyen.add(f);

// Profil tek kayıttır ("p"). Aynı cihazda iki sekme açık olabilir: yazmadan önce ötekinin yazdığı birleştirilir.
// Sayfa kapanırken IndexedDB yazısı yetişmeyebilir: localStorage'a eşzamanlı bir kopya bırakılır (dil.son), açılışta birleşir.
const SEKME = Math.random().toString(36).slice(2);
let zam = 0, degisim = 0, yazilan = 0, damga = "";
const yedekKoy = v => { try { v === null ? localStorage.removeItem("dil.son") : localStorage.setItem("dil.son", JSON.stringify(v)); } catch (e) { /* izin yok ya da yer yok */ } };
async function depodanAl(k) {                          // başka sekme yazdıysa içeri al; değiştiyse true
  const d = k ? await ist(k.get("pz")) : await oku("pz"); if (!d || d === damga) return false;
  const q = k ? await ist(k.get("p")) : await oku("p"); damga = d;
  if (!q) return false;
  const y = birlestir(P, q), f = JSON.stringify(y) !== JSON.stringify(P); P = y; return f;
}
async function profilYaz() {
  const n = degisim;
  try {
    if (yol === "idb") { const k = db.transaction("kv", "readwrite").objectStore("kv"); await depodanAl(k); damga = `${SEKME}:${n}`; k.put(damga, "pz"); await ist(k.put(P, "p")); }
    else { await yaz("p", P); if (yol === "bellek") return; }
    yazilan = n; if (n === degisim) yedekKoy(null);
  } catch (e) { /* kopya dil.son'da kalır */ }
}
export function kaydet(hemen) {
  degisim++; clearTimeout(zam);
  dinleyen.forEach(f => f());
  if (hemen) return profilYaz();
  zam = setTimeout(profilYaz, 300);
}
const kapaniyor = () => { if (degisim === yazilan) return; yedekKoy(P); clearTimeout(zam); profilYaz(); };
/** Sekmeye dönünce: başka sekmede çalışıldıysa onu al. */
export const tazele = () => yol === "idb" ? depodanAl().catch(() => false) : Promise.resolve(false);

export async function basla() {
  await ac();
  CIHAZ = await oku("cihaz") || "c" + Math.random().toString(36).slice(2, 8);
  await yaz("cihaz", CIHAZ);
  const p = await oku("p"); damga = await oku("pz") || "";
  if (p) P = { ...bosProfil(), ...p };
  try { const s = JSON.parse(localStorage.getItem("dil.son")); if (s) { P = birlestir(P, { ...bosProfil(), ...s }); await kaydet(true); } } catch (e) { /* yok */ }
  const yr = await oku("yarim"); if (yr && Date.now() - yr.at < 3 * 864e5) YARIM = yr;
  addEventListener("pagehide", kapaniyor);
  document.addEventListener("visibilitychange", () => { if (document.hidden) kapaniyor(); });
}
/** Başka bir kopyayla birleştir. Değişen bir şey olduysa true. */
export function icineAl(q) { const y = birlestir(P, q), d = JSON.stringify(y) !== JSON.stringify(P); if (d) { P = y; degisim++; profilYaz(); } return d; }

/** Yarım kalan ders ya da sınav {id, h: ünitenin özeti, at, kalan, O: oturumun durumu}. Yalnız bu cihazda, üç gün; senkrona girmez. */
export let YARIM = null;
export const yarimKoy = y => { YARIM = y; return yaz("yarim", y); };

// ---------- alanlar ----------
const VARSAYILAN = { dil: "la", hedef: 30, sesli: true, titresim: true, klavye: false, sinavlar: [] };
export const ayar = k => P.ayar[k] ? P.ayar[k].v : VARSAYILAN[k];
export function ayarla(k, v) { P.ayar[k] = { v, at: Date.now() }; kaydet(); }
export const D = kod => dilBolumu(P, kod || ayar("dil"));
export const bugun = () => gunNo();
export const vadesiGelen = kod => { const b = bugun(); return Object.values(D(kod).og).filter(k => k.v <= b).length; };
/** Öğe notları: {"w:canto": 3, "g:f1-praes": 1} */
export function ogeIsle(notlar) { const o = D().og, b = bugun(); for (const [a, n] of Object.entries(notlar)) o[a] = isle(o[a], b, n); kaydet(); }
export function dersBitti(id, basari) { const d = D().ders, e = d[id]; d[id] = { n: (e ? e.n : 0) + 1, b: Math.max(e ? e.b : 0, basari), at: Date.now() }; kaydet(true); }
export function gunEkle(s) { const g = ((P.gun[bugun()] ||= {})[CIHAZ] ||= { x: 0, s: 0, d: 0, y: 0, o: 0 }); for (const k in s) g[k] = Math.round(((g[k] || 0) + s[k]) * 10) / 10; kaydet(); }
export function raporla(r) { const id = Date.now().toString(36) + CIHAZ; P.rap[id] = { ...r, at: Date.now() }; kaydet(); return id; }
export function sifirla(kod) { const d = D(kod); d.sifir = Date.now(); d.og = {}; d.ders = {}; kaydet(true); }
export const yedek = () => JSON.stringify({ tur: "dil-yedek", v: 1, at: Date.now(), p: P });
export function yedekAl(metin) { const o = JSON.parse(metin); if (o.tur !== "dil-yedek" || !o.p) throw new Error("Bu dosya bu uygulamanın yedeği değil."); icineAl({ ...bosProfil(), ...o.p }); kaydet(true); }
