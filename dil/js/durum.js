// Uygulamanın o anki kursu ve yol üzerindeki adımlar.
import { D } from "./depo.js";
import { roma } from "./yardim.js";

export const G = { K: null, diller: [] };
export const bitti = id => !!D().ders[id];
/** Bir ünitenin adımları: önce not, dersler, varsa okuma, sonda sınav. */
export function adimlar(u) {
  if (!u.id) return [];
  return [
    { id: u.id + "-n", tur: "not", ad: "Önce not", alt: "Kural ve tablolar", simge: "not", cta: "Notu oku" },
    ...u.ders.map(d => ({ id: d.id, tur: "ders", ad: d.ad, alt: d.alt, simge: "oyna", cta: "Derse başla" })),
    ...(u.metin ? [{ id: u.metin.id, tur: "metin", ad: "Okuma: " + u.metin.ad, alt: u.metin.alt, simge: "kitap", cta: "Oku" }] : []),
    { id: u.id + "-s", tur: "sinav", ad: "Ünite sınavı", alt: "Yüzde 80 ile geçilir", simge: "sinav", cta: "Sınava gir" },
  ].map(a => ({ ...a, u }));
}
export const uniteBitti = u => bitti(u.id + "-s");
export function siradaki() {
  for (const u of G.K.acik) if (!uniteBitti(u)) { const a = adimlar(u).find(a => !bitti(a.id)); if (a) return a; }
  return null;
}
export const adimBul = id => { for (const u of G.K.acik) for (const a of adimlar(u)) if (a.id === id) return a; return null; };
export const sonraki = id => { const L = G.K.acik.flatMap(adimlar), i = L.findIndex(a => a.id === id); return L.slice(i + 1).find(a => !bitti(a.id) && !uniteBitti(a.u)) || null; };
/** Tekrar ve serbest alıştırma için bitmiş dersler (atlanan ünitelerinki de). */
export function bitenDersler() {
  const o = {};
  for (const u of G.K.acik) for (const d of u.ders) if (bitti(d.id) || uniteBitti(u)) o[d.id] = 1;
  return o;
}
export const oncekiDurak = u => { const L = G.K.unite, i = L.indexOf(u); return i > 0 ? L[i - 1].durak : G.K.bolum[0].bas; };
export const uniteAd = u => `${roma(u.no)}. ${u.ad}`;
