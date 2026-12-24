// Cevap denetimi. Harf büyüklüğü, noktalama ve uzunluk işareti sayılmaz; ek hatası her zaman hatadır.
const BIRLESIK = /[\u0300-\u036f]/g;
const ORTAK = { "æ": "ae", "œ": "oe", "’": "'", "‘": "'", "ʼ": "'" };
const DIL = {
  la: s => s.toLowerCase().normalize("NFD").replace(BIRLESIK, "").replace(/j/g, "i").replace(/v/g, "u"),
  ru: s => s.toLowerCase().normalize("NFC").replace(/\u0301/g, "").replace(/ё/g, "е"),
  it: s => s.toLowerCase().normalize("NFD").replace(BIRLESIK, ""),
  en: s => s.toLowerCase().normalize("NFC"),
  tr: s => s.toLocaleLowerCase("tr").normalize("NFC").replace(/â/g, "a").replace(/î/g, "i").replace(/û/g, "u").replace(/'/g, ""),
};
export const sade = (s, dil) => (DIL[dil] || DIL.en)(s.replace(/[æœ’‘ʼ]/g, c => ORTAK[c]));
export const kelimeler = (s, dil) => sade(s, dil).split(/[^\p{L}\p{M}\p{N}']+/u).filter(x => x && x !== "'");

/** Bir harflik fark (ekleme, silme, değiştirme, komşu yer değiştirme) mi? */
export function birHarf(a, b) {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  const [u, k] = a.length > b.length ? [a, b] : [b, a];
  return u.slice(i + 1) === k.slice(i);
}
/** Yazım kayması sayılır mı: uzun kelimenin gövdesinde bir harf. Ekler (son üç harf) ve başka bir gerçek biçim kayma sayılmaz. */
export const kayma = (yazilan, beklenen, bilinen) =>
  beklenen.length >= 5 && birHarf(yazilan, beklenen) && yazilan.slice(-3) === beklenen.slice(-3) && !(bilinen && bilinen.has(yazilan));

/** Serbest sırada kural denetimi. yer[i]: beklenen i. kelimenin cevaptaki yeri. */
export function siraUygun(yer, c, k) {
  const n = yer.length;
  if (c) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (c[i] >= 0 && c[i] < c[j] && yer[i] > yer[j]) return false;      // -1: seslenme, yeri serbest
  for (const [t, a, b, d] of k || []) {
    if (t === "b" && yer[a + 1] !== yer[a] + 1) return false;
    if (t === "y" && Math.abs(yer[a] - yer[b]) !== 1) return false;
    if (t === "e" && (Math.abs(yer[a] - yer[b]) !== 1 || Math.abs(yer[d] - yer[b]) !== 1)) return false;
    if (t === "i" && c) for (let j = 0; j < n; j++) if (j !== a && c[j] === c[a] && yer[j] < yer[a]) return false;
  }
  return true;
}
function yerlestir(bek, cev, uyar) {
  // aynı kelime iki kez geçebilir: kurallara uyan bir eşleme var mı?
  const aday = bek.map(b => cev.map((x, i) => x === b ? i : -1).filter(i => i >= 0));
  const yer = [], dolu = new Set(), dene = i => {
    if (i === bek.length) return uyar(yer);
    for (const p of aday[i]) if (!dolu.has(p)) { yer[i] = p; dolu.add(p); if (dene(i + 1)) return true; dolu.delete(p); }
    return false;
  };
  return dene(0) ? yer : null;
}

/** Hedef dilde yazılan ya da dizilen cümle. Türkçesi ayırt etmeyen biçimler de (ya: eram / fuī) doğrudur; baska o biçimi söyler. */
export function denetleHedef(cevap, cumle, dil, o = {}) {
  const r = tekDenetim(cevap, cumle, dil, o);
  if (!r.dogru) for (const [i, b, e] of cumle.ya || []) {
    const q = tekDenetim(cevap, { ...cumle, p: cumle.p.map((x, j) => j === i ? [b, x[1], e, x[3]] : x) }, dil, o);
    if (q.dogru) return { ...q, baska: b };
  }
  return r;
}
/** serbest: Latince ve Rusça gibi sırası serbest dil. bilinen: gerçek biçimler (sade). */
function tekDenetim(cevap, cumle, dil, { serbest = false, bilinen = null, yazili = false } = {}) {
  const bek = cumle.p.map(p => sade(p[0], dil));
  let cev = Array.isArray(cevap) ? cevap.map(x => sade(x, dil)) : kelimeler(cevap, dil);
  const kaymalar = [];
  if (yazili) cev = cev.map(x => {
    if (bek.includes(x)) return x;
    const b = bek.find(y => !cev.includes(y) && kayma(x, y, bilinen));
    if (b) { kaymalar.push(cumle.p[bek.indexOf(b)][0]); return b; }
    return x;
  });
  const ayni = bek.length === cev.length && [...bek].sort().join(" ") === [...cev].sort().join(" ");
  if (ayni) {
    const duz = bek.every((b, i) => b === cev[i]);
    if (duz || (serbest && yerlestir(bek, cev, y => siraUygun(y, cumle.c, cumle.k)))) return { dogru: true, baskaSira: !duz, kaymalar, eksik: [] };
    return { dogru: false, sira: true, kaymalar: [], eksik: [] };
  }
  // hangi beklenen kelimeler tutmadı?
  const kalan = [...cev], eksik = [];
  bek.forEach((b, i) => { const j = kalan.indexOf(b); if (j >= 0) kalan.splice(j, 1); else eksik.push(i); });
  return { dogru: false, eksik, fazla: kalan, kaymalar: [] };
}
/** Türkçe karşılık: yazılan çevirilerden biri mi? Sonuç hangi çeviriyle eşleştiğini de söyler. */
export function denetleTurkce(cevap, tr) {
  const c = (Array.isArray(cevap) ? cevap.join(" ") : cevap), a = kelimeler(c, "tr").join(" ");
  const i = tr.findIndex(t => kelimeler(t, "tr").join(" ") === a), kume = x => x.split(" ").sort().join(" ");
  return { dogru: i >= 0, tr: i, sira: i < 0 && tr.some(t => kume(kelimeler(t, "tr").join(" ")) === kume(a)) };   // sira: kelimeler tamam, dizilişi başka
}
/** Tek biçim (çekim alıştırması). */
export function denetleBicim(cevap, bicim, dil, bilinen) {
  const a = sade(cevap.trim(), dil), b = sade(bicim, dil);
  if (a === b) return { dogru: true, kaymalar: [] };
  return kayma(a, b, bilinen) ? { dogru: true, kaymalar: [bicim] } : { dogru: false, kaymalar: [] };
}
