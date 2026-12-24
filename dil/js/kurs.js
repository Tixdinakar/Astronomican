// Kurs içeriği: iskelet (kurs.json) hemen, ünite dosyaları gerektikçe iner. K, üreteçlerin beklediği dizindir.
let getir = async (yol, h) => {
  const r = await fetch(`veri/${yol}${h ? "?h=" + h : ""}`);
  if (!r.ok) throw new Error(`${yol}: ${r.status}`);
  return r.json();
};
/** Denemelerde dosyadan okumak için. */
export const getirici = f => { getir = f; };
export const dizin = () => getir("dizin.json");

export async function kursYukle(dil) {
  const s = await getir(`${dil.kod}/kurs.json`, dil.h);
  const K = { kod: dil.kod, ad: dil.ad, yol: s.yol, birim: s.birim, liste: s.liste, bolum: s.bolum, sozluk: s.kelime, nokta: s.nokta,
    k: {}, c: {}, d: {}, n: Object.fromEntries(s.nokta.map(n => [n.id, n])), u: {}, m: {}, sira: [], unite: [] };
  for (const b of s.bolum) for (const u of b.unite) K.unite.push(u);
  K.acik = K.unite.filter(u => u.id);
  K.sira = K.acik.flatMap(u => u.ders.map(d => d.id));
  return K;
}
/** İlk açılışta çevrimdışı işçisi henüz yokken inen içerik önbelleğe girmez; işçi gelince aynı adresler bir kez daha istenir. */
export const onbellege = (dil, K) => Promise.all([getir("dizin.json"), getir(`${K.kod}/kurs.json`, dil.h), ...K.acik.map(u => getir(`${K.kod}/${u.id}.json`, u.h))]);
const suren = new Map();
export function uniteYukle(K, no) {
  if (K.u[no]) return Promise.resolve(K.u[no]);
  const a = K.kod + no;
  if (!suren.has(a)) suren.set(a, (async () => {
    const u = K.unite.find(x => x.no === no), v = await getir(`${K.kod}/${u.id}.json`, u.h);
    for (const w of v.kelime) K.k[w.id] = w;
    for (const c of v.cumle) K.c[c.id] = { ...c, u: no };
    for (const d of v.ders) K.d[d.id] = { ...d, u: no };
    if (v.metin) { K.m[v.metin.id] = { ...v.metin, u: no }; }
    return (K.u[no] = v);
  })().finally(() => suren.delete(a)));
  return suren.get(a);
}
/** Bir ünitenin dersi önceki ünitelerin kelimelerini de kullanır: hepsi yüklenir. */
export const uniteyeKadar = (K, no) => Promise.all(K.acik.filter(u => u.no <= no).map(u => uniteYukle(K, u.no)));
export const uniteNo = (K, dersId) => (K.acik.find(u => u.ders.some(d => d.id === dersId) || (u.metin && u.metin.id === dersId)) || {}).no;
