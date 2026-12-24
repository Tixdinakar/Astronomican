// Profilin biçimi, birleştirme ve parçalama. Saf işlevler: cihaz, ağ ve ekran bilmez.
// Birleştirme sırası önemsizdir (a+b = b+a) ve tekrarı zararsızdır; iki cihaz çevrimdışı çalışıp sonra eşitlenebilir.
import { karma } from "./rasgele.js";
import { sadelestir } from "./tekrar.js";

export const bosProfil = () => ({ v: 1, ayar: {}, gun: {}, rap: {}, dil: {} });
export const dilBolumu = (P, kod) => (P.dil[kod] ||= { og: {}, ders: {}, sifir: 0 });

const yeni = (a, b, uste = (x, y) => JSON.stringify(x) > JSON.stringify(y)) =>
  !a ? b : !b ? a : (a.at || 0) !== (b.at || 0) ? ((a.at || 0) > (b.at || 0) ? a : b) : uste(a, b) ? a : b;
const herBiri = (a = {}, b = {}, f) => {
  const o = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = f(a[k], b[k], k); if (x !== undefined) o[k] = x; }
  return o;
};
const enCok = (a, b) => !a ? b : !b ? a : herBiri(a, b, (x, y) => Math.max(x || 0, y || 0));

export function birlestir(a, b) {
  const o = bosProfil();
  o.ayar = herBiri(a.ayar, b.ayar, (x, y) => yeni(x, y));
  o.gun = herBiri(a.gun, b.gun, (x, y) => herBiri(x, y, enCok));       // gün › cihaz: aynı cihazın sayıları hep artar
  o.rap = herBiri(a.rap, b.rap, (x, y) => yeni(x, y));
  o.dil = herBiri(a.dil, b.dil, (x, y) => {
    const s = Math.max((x && x.sifir) || 0, (y && y.sifir) || 0), kal = r => r && (r.at || 0) > s ? r : undefined;
    return {
      sifir: s,
      og: herBiri(x && x.og, y && y.og, (p, q) => yeni(kal(p), kal(q))),
      ders: herBiri(x && x.ders, y && y.ders, (p, q) => yeni(kal(p), kal(q))),
    };
  });
  return o;
}

// ---------- parçalar ----------
// Senkron yerlerinde belge başına sınır var (256 KB). Kelime kayıtları dilde 4 kovaya bölünür, her kayıt kısa diziyle yazılır.
const KOVA = 4;
const kisalt = k => { const a = [k.s, k.d, k.t, k.n, k.l || 0, k.v, k.at]; if (k.g) a.push(k.g, k.o ? [k.o.s, k.o.d, k.o.t, k.o.n, k.o.l || 0] : 0); return a; };
const ac = a => { const [s, d, t, n, l, v, at, g, o] = a, k = { s, d, t, n, l, v, at }; if (g) k.g = g; if (o) k.o = { s: o[0], d: o[1], t: o[2], n: o[3], l: o[4] }; return k; };
export function parcala(P, bugun) {
  const p = { genel: { v: P.v, ayar: P.ayar, gun: P.gun, rap: P.rap } };
  for (const [kod, D] of Object.entries(P.dil)) {
    p[kod] = { sifir: D.sifir || 0, ders: D.ders };
    for (let i = 0; i < KOVA; i++) p[`${kod}-${i}`] = { og: {} };
    for (const a of Object.keys(D.og).sort()) p[`${kod}-${karma(a) % KOVA}`].og[a] = kisalt(sadelestir(D.og[a], bugun));
  }
  return p;
}
export function topla(p) {
  const P = bosProfil();
  if (p.genel) Object.assign(P, { ayar: p.genel.ayar || {}, gun: p.genel.gun || {}, rap: p.genel.rap || {} });
  for (const [ad, x] of Object.entries(p)) {
    const m = ad.match(/^([a-z]{2})(?:-(\d+))?$/); if (!m) continue;
    const D = dilBolumu(P, m[1]);
    if (m[2] === undefined) { D.sifir = x.sifir || 0; D.ders = x.ders || {}; }
    else for (const [a, k] of Object.entries(x.og || {})) D.og[a] = ac(k);
  }
  return P;
}
