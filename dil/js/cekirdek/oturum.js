// Oturum kurucu: ders, tekrar, ünite sınavı ve serbest alıştırma. Hepsi bir soru listesi döndürür.
import * as A from "./alistirma.js";
import { guc, hatirlama } from "./tekrar.js";

/** Derse kadar (dahil) öğretilen kelimeler ve cümleler. */
export function kapsam(K, id) {
  const i = K.sira.indexOf(id), D = K.sira.slice(0, i + 1).map(x => K.d[x]);
  return { kelime: D.flatMap(d => d.yeni).map(x => K.k[x]), cumle: D.flatMap(d => d.c).map(x => K.c[x]) };
}
const ogrenilen = (K, biten) => {
  zamanKur(K, K.sira.filter(x => biten[x]));
  const D = K.sira.filter(x => biten[x]).map(x => K.d[x]);
  return { kelime: D.flatMap(d => d.yeni).map(x => K.k[x]), cumle: D.flatMap(d => d.c).map(x => K.c[x]), nokta: [...new Set(D.flatMap(d => d.n))], vurgu: D.flatMap(d => d.vurgu || []), soru: D.flatMap(d => d.soru || []) };
};
const zamanKur = (K, dersler) => {
  K.zaman = new Set(dersler.flatMap(d => K.d[d].n).map(n => K.n[n]).filter(n => n && n.zaman).map(n => `${n.sinif}.${n.zaman}`));
  K.ogretilen = new Set(dersler.flatMap(d => K.d[d].yeni));
};
const uniteKelime = (K, no) => Object.values(K.k).filter(w => w.u <= no && !w.oz);

function cumleSoru(K, c, tur, r, L, o, noktalar) {
  if (tur === "dinle" && !o.ses) tur = "yt";
  if (tur === "ty" && o.klavye) tur = "yaz";
  if (tur === "bosluk") { const b = A.bosluk(K, c, r, noktalar); if (b) return b; tur = "ty"; }
  if (tur === "yaz") return A.cumleYaz(K, c, "ty");
  if (tur === "dinle") return { ...A.cumleDiz(K, c, "ty", r, L), yon: "dinle" };
  return A.cumleDiz(K, c, tur, r, L);
}
function noktaSoru(K, nid, ws, r, tur, sahis) {
  const n = K.n[nid], uy = A.noktaKelime(K, n, ws);
  if (!uy.length) return null;
  const w = r.sec(uy), e = r.sec(A.noktaEtiket(K, n, w, sahis));
  if (tur === "tablo" && n.sinif === "zamir") tur = "yt";
  if (tur === "tablo") return A.cekim(K, n, w, r, sahis);
  if (tur === "yaz") return A.bicimYaz(K, n, w, e);
  return A.bicimSec(K, n, w, e, tur, r);
}

/** o: {no: kaçıncı kez (0 ilk), r, ses, klavye} */
export function dersKur(K, id, o) {
  const d = K.d[id], r = o.r, q = [];
  if (d.soru || d.vurgu) {
    const S = r.al(d.soru || [], d.vurgu ? 4 : 10).map(s => A.hazirSoru(s, r)), V = r.al(d.vurgu || [], S.length ? 10 : 12).map(A.vurguSor);
    if (!V.length) return S;
    return [...S.splice(0, 1), ...V.slice(0, 4), ...S.splice(0, 1), ...V.slice(4, 8), ...S, ...V.slice(8)];
  }
  zamanKur(K, K.sira.slice(0, K.sira.indexOf(id) + 1));
  const { kelime, cumle } = kapsam(K, id), yeni = d.yeni.map(x => K.k[x]), eski = kelime.filter(w => !d.yeni.includes(w.id));
  const havuz = uniteKelime(K, d.u), ilk = !o.no, S = d.c.map(x => K.c[x]);
  if (ilk) for (let i = 0; i < yeni.length; i += 2) {
    const [a, b] = [yeni[i], yeni[i + 1]], orn = w => S.find(c => c.p.some(p => p[1] === w.id));
    q.push(A.tanit(K, a, orn(a))); if (b) q.push(A.tanit(K, b, orn(b)));
    q.push(A.kelimeSec(K, a, "yt", r, havuz)); if (b) q.push(A.kelimeSec(K, b, "ty", r, havuz));
  } else for (const w of r.al(yeni, 3)) q.push(A.kelimeSec(K, w, r() < .5 ? "yt" : "ty", r, havuz));
  const es = [...yeni, ...r.karistir(eski)].slice(0, 5);
  if (es.length >= 4) q.push(A.esle(K, es, r));
  // gramer ve cümleler iç içe; ilk seferde kolaydan zora, tekrar çözüşte daha çok yazarak
  const nk = r.karistir(d.n), nok = i => nk.length ? nk[i % nk.length] : null, G = (i, tur) => { const n = nok(i); const s = n && noktaSoru(K, n, kelime, r, tur, d.sahis); if (s) q.push(s); };
  const sec = ilk ? S.slice(0, 7) : r.al(S, 6), T = ilk ? ["yt", "bosluk", "ty", "dinle", "yt", "ty", "yaz"] : ["ty", "bosluk", "yaz", "dinle", "yt", "yaz"];
  G(0, "tablo");
  sec.forEach((c, i) => {
    q.push(cumleSoru(K, c, T[i], r, cumle, o, d.n));
    if (i === 1) G(1, "yt"); if (i === 3) G(2, "ty"); if (i === sec.length - 1) G(3, "yaz");
  });
  return q;
}

/** Vadesi gelen öğeler. Bir cümle birkaç kelimeyi birden sorabildiği için önce en çok öğe taşıyan cümle seçilir. */
export function tekrarKur(K, og, biten, bugun, o) {
  const r = o.r, en = o.en || 15, H = ogrenilen(K, biten), var_ = a => a.startsWith("w:") ? K.k[a.slice(2)] : K.n[a.slice(2)];
  const L = Object.entries(og).filter(([a, k]) => k.v <= bugun && var_(a)).sort((a, b) => hatirlama(bugun - a[1].t, a[1].s) - hatirlama(bugun - b[1].t, b[1].s));
  return ogelerden(K, H, L, r, en, o);
}
function ogelerden(K, H, L, r, en, o) {
  const q = [], bekler = new Map(L), kul = new Set(), havuz = Object.values(K.k).filter(w => !w.oz);
  const zayif = L.filter(([a]) => a.startsWith("w:")).map(([a]) => K.k[a.slice(2)]);
  if (zayif.length >= 8) { const e = A.esle(K, zayif.slice(0, 5), r); if (e.c.length >= 4) q.push(e); }   // ısınma: kelimeler ayrıca da sorulur
  for (const [a, k] of L) {
    if (q.length >= en) break;
    if (!bekler.has(a)) continue;
    const g = guc(k), id = a.slice(2);
    let s = null;
    if (a[0] === "g") {
      const n = K.n[id];
      if (n.tur === "vurgu") s = H.vurgu.length ? A.vurguSor(r.sec(H.vurgu)) : null;
      else if (!n.tur) { const S = H.soru.filter(x => x.n === id); s = S.length ? A.hazirSoru(r.sec(S), r) : null; }
      else s = noktaSoru(K, id, H.kelime, r, g <= 1 ? r.sec(["yt", "tablo"]) : g === 2 ? r.sec(["ty", "yt", "tablo"]) : "yaz");
    } else {
      const w = K.k[id];
      const S = H.cumle.filter(c => !kul.has(c.id) && c.p.some(p => p[1] === id)).map(c => [c, A.cumleOg(K, c).filter(x => bekler.has(x)).length + r() * .9]).sort((x, y) => y[1] - x[1]);
      if (S.length && (S[0][1] >= 2 || r() < .5)) {
        const c = S[0][0]; kul.add(c.id);
        s = cumleSoru(K, c, g <= 1 ? r.sec(["yt", "yt", "bosluk"]) : g === 2 ? r.sec(["ty", "dinle", "yt"]) : r.sec(["yaz", "ty", "dinle"]), r, H.cumle, o);
        if (!s.og.includes(a)) s = A.kelimeSec(K, w, "yt", r, havuz);
      } else s = g <= 1 ? A.kelimeSec(K, w, "yt", r, havuz) : g === 2 ? A.kelimeSec(K, w, "ty", r, havuz) : A.kelimeYaz(K, w);
    }
    if (s) { q.push(s); s.og.forEach(x => bekler.delete(x)); }
    bekler.delete(a);
  }
  return q;
}

/** Serbest alıştırma: vade beklemez. tur: "zayif" | "cekim" | "dinle" | "kelime" */
export function serbestKur(K, og, biten, tur, o) {
  const r = o.r, H = ogrenilen(K, biten), havuz = Object.values(K.k).filter(w => !w.oz);
  if (tur === "cekim") {
    const N = H.nokta.filter(n => K.n[n] && K.n[n].tur && K.n[n].tur !== "vurgu");
    if (!N.length) return [];
    return Array.from({ length: 12 }, (_, i) => noktaSoru(K, r.sec(N), H.kelime, r, ["tablo", "yt", "ty", "yaz"][i % 4])).filter(Boolean);
  }
  if (tur === "dinle") return r.al(H.cumle, 10).map(c => cumleSoru(K, c, "dinle", r, H.cumle, { ...o, ses: true }));
  if (tur === "kelime") return r.al(H.kelime, 14).map((w, i) => i % 3 === 2 ? A.kelimeYaz(K, w) : A.kelimeSec(K, w, i % 3 ? "ty" : "yt", r, havuz));
  const L = Object.entries(og).filter(([a, k]) => k.l > 0 || k.s < 3).filter(([a]) => K.k[a.slice(2)] || K.n[a.slice(2)]).sort((a, b) => b[1].l - a[1].l || a[1].s - b[1].s).slice(0, 15);
  return ogelerden(K, H, L, r, 12, o);
}

/** Ünite sınavı: ipucu ve anında sonuç yok, sonunda değerlendirilir. */
export function sinavKur(K, no, o) {
  const u = K.u[no], r = o.r, D = u.ders.map(d => K.d[d.id]), S = D.flatMap(d => d.soru || []), V = D.flatMap(d => d.vurgu || []);
  if (S.length) return r.karistir([...r.al(S, 10).map(s => A.hazirSoru(s, r)), ...r.al(V, 5).map(A.vurguSor)]);
  const son = u.ders[u.ders.length - 1].id;
  zamanKur(K, K.sira.slice(0, K.sira.indexOf(son) + 1));
  const { kelime, cumle } = kapsam(K, son), yeni = D.flatMap(d => d.yeni).map(x => K.k[x]), havuz = uniteKelime(K, no);
  const kendi = D.flatMap(d => d.c).map(x => K.c[x]), N = u.nokta.filter(n => n.tur).map(n => n.id), q = [];
  r.al(yeni, 4).forEach((w, i) => q.push(A.kelimeSec(K, w, i % 2 ? "ty" : "yt", r, havuz)));
  for (let i = 0; i < 6; i++) q.push(noktaSoru(K, N[i % N.length], kelime, r, ["yt", "ty", "yaz"][i % 3]));
  const C = r.al(kendi, 8);
  ["bosluk", "bosluk", "ty", "ty", "yt", "yt", "yaz", "yaz"].forEach((t, i) => C[i] && q.push(cumleSoru(K, C[i], t, r, cumle, { ...o, ses: false }, N)));
  return r.karistir(q.filter(Boolean));
}
