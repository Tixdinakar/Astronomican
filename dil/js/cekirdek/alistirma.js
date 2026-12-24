// Alıştırma üreteci: içerikteki kelime, cümle ve çekim tablolarından soru kurar. Ekran bilmez; her soru düz bir nesnedir.
// Ortak alanlar: t (tür), og (hangi öğeleri ölçüyor: "w:canto", "g:f1-praes"). Şıklar kurulurken karışır, d doğru şıkkın sırasıdır.
import { hecele, vurgu } from "./latince.js";
import { DILLER, KISILER } from "./diller.js";
import { sade } from "./metin.js";

export const duz = b => b.replace(/\|/g, "");
const sikSayi = 5;

// ---------- sözlük yardımcıları ----------
export function bicim(K, w, e) {
  const [a, b] = e.split(".");
  if (w.t === "f") return w.f[a] && w.f[a][KISILER.indexOf(b)];
  if (w.t === "i") return w.f[b] && w.f[b][DILLER[K.kod].haller.indexOf(a)];
  return w.l;
}
export function anlam(K, w, e) {
  const [a, b] = (e || "").split(".");
  if (w.tr && w.t === "f" && w.tr[a]) return w.tr[a][KISILER.indexOf(b)];
  if (w.tr && w.t === "i" && w.tr[b]) return w.tr[b][DILLER[K.kod].haller.indexOf(a)];
  return w.a[0];
}
/** Kelime sorusunda görünen biçim: fiilde mastar (Türkçesi de mastar), ötekilerde sözlük biçimi. */
export const gorunen = w => w.t === "f" && w.k ? w.k.split(", ")[1] : w.l;
const yalin = s => s.replace(/\s*\(.*?\)/g, "").toLocaleLowerCase("tr");
const cinsUyar = (n, w) => !n.cins || n.cins.includes(w.c);
/** Biçimin gramer noktası: hangi ünitede öğretildi? */
export function noktaBul(K, w, e) {
  const [a] = (e || "").split(".");
  const n = K.nokta.find(n => n.sinif === w.s && (w.t === "f" ? n.tur === "fiil" && n.zaman === a : w.t === "i" && n.tur === "isim" && n.hal.includes(a) && cinsUyar(n, w)));
  return n ? n.id : null;
}
/** Türkçesi ayırt etmeyen iki biçim: “idik” erāmus da olur fuimus da (habeō'da da öyle). Biri sorulurken öbürü yanlış şık olamaz, yazılırsa da doğrudur. */
export function esdeger(w, e) {
  const [z, s] = e.split("."), o = { impf: "perf", perf: "impf" }[z];
  return o && (w.s === "sum" || w.id === "habeo") && w.f[o] ? `${o}.${s}` : null;
}
const kelOg = w => w.oz ? [] : ["w:" + w.id];
export function cumleOg(K, c) {
  const o = new Set();
  for (const [, w, e] of c.p) { kelOg(K.k[w]).forEach(x => o.add(x)); const n = noktaBul(K, K.k[w], e); if (n) o.add("g:" + n); }
  return [...o];
}
function siklar(r, dogru, aday) {
  const gor = new Set([dogru]), y = [];
  for (const a of aday) { if (y.length === sikSayi - 1) break; if (!gor.has(a)) { gor.add(a); y.push(a); } }
  const x = r.karistir([dogru, ...y]);
  return { x, d: x.indexOf(dogru) };
}

// ---------- kelime ----------
export const tanit = (K, w, c) => ({ t: "tanit", k: w.id, c: c && c.id, og: [] });

export function kelimeSec(K, w, yon, r, havuz) {
  const ayri = havuz.filter(o => o.id !== w.id && !o.oz && !o.a.some(a => w.a.map(yalin).includes(yalin(a))));
  const once = r.karistir(ayri.filter(o => o.t === w.t)), sonra = r.karistir(ayri.filter(o => o.t !== w.t)), L = [...once, ...sonra];
  const m = yon === "yt" ? o => o.a[0] : gorunen;
  return { t: "sec", tur: "kelime", yon, k: w.id, soru: yon === "yt" ? gorunen(w) : w.a[0], ...siklar(r, m(w), L.map(m)), og: kelOg(w) };
}
export const kelimeYaz = (K, w) => ({ t: "yaz", tur: "kelime", k: w.id, soru: w.a.join(", "), cevap: gorunen(w), kabul: [w.l, gorunen(w)], og: kelOg(w) });

export function esle(K, ws, r) {
  const gor = new Set(), c = [];
  for (const w of ws) { const a = yalin(w.a[0]); if (!gor.has(a) && c.length < 5) { gor.add(a); c.push([gorunen(w), w.a[0], w.id]); } }
  return { t: "esle", c: r.karistir(c), sag: r.karistir(c.map(x => x[1])), og: c.map(x => "w:" + x[2]) };
}

// ---------- cümle ----------
const ozelMi = (K, m) => Object.values(K.k).some(w => w.oz && (m === w.l || m.startsWith(w.a[0])));
const kucukBas = (K, m, dil) => ozelMi(K, m) ? m : dil === "tr" ? m[0].toLocaleLowerCase("tr") + m.slice(1) : m[0].toLowerCase() + m.slice(1);
export const trParca = s => s.replace(/[.,;:!?…“”"]/g, "").split(/\s+/).filter(Boolean);

export function cumleDiz(K, c, yon, r, cumleler) {
  const og = cumleOg(K, c);
  if (yon === "yt") {
    const bek = trParca(c.tr[0]).map(m => kucukBas(K, m, "tr")), var_ = new Set(c.tr.flatMap(trParca).map(m => sade(m, "tr")));
    const cel = [];
    for (const o of r.karistir(cumleler.filter(x => x.id !== c.id))) for (const m of r.karistir(trParca(o.tr[0]))) {
      const s = sade(m, "tr"); if (!var_.has(s) && cel.length < Math.max(2, 5 - Math.floor(bek.length / 2))) { var_.add(s); cel.push(kucukBas(K, m, "tr")); }
    }
    return { t: "diz", yon, c: c.id, tas: r.karistir([...bek, ...cel]), og };
  }
  // hedef dile: çeldiriciler önce aynı kelimelerin başka biçimleri (ek farkını sorar), sonra başka kelimeler
  const bek = c.p.map(p => kucukBas(K, p[0])), var_ = new Set(bek.map(m => sade(m, K.kod))), cel = [];
  const ekle = m => { const s = sade(m, K.kod); if (m && !var_.has(s)) { var_.add(s); cel.push(m); return true; } return false; };
  for (const [, w, e] of r.karistir(c.p)) if (cel.length < 2 && "fi".includes(K.k[w].t)) r.karistir(yakinBicim(K, K.k[w], e)).some(ekle);
  for (const o of r.karistir(cumleler)) { if (cel.length >= (bek.length < 3 ? 4 : 3)) break; ekle(kucukBas(K, r.sec(o.p)[0])); }
  return { t: "diz", yon, c: c.id, tas: r.karistir([...bek, ...cel]), og };
}
export const cumleYaz = (K, c, yon) => ({ t: "yaz", tur: "cumle", yon, c: c.id, og: cumleOg(K, c) });

/** Şimdiye kadar öğretilen zamanlar (oturum kurulurken K.zaman'a "2.praes" diye yazılır): şıklarda hiç görülmemiş zaman çıkmasın. */
const zamanlar = (K, w) => Object.keys(w.f).filter(z => !K.zaman || K.zaman.has(`${w.s}.${z}`));
/** Şahıs zamirlerinin karıştırılabilecek biçimleri: [biçim, anlam, etiket]. Önce aynı zamirin öbür hâlleri ve öbür zamirlerin aynı hâli. */
function zamirler(K, w, e) {
  const h = e.split(".")[0], D = DILLER[K.kod].haller;
  const L = Object.values(K.k).filter(z => z.s === "zamir" && (!K.ogretilen || K.ogretilen.has(z.id))).flatMap(z => Object.keys(z.f).flatMap(s => z.f[s].map((b, i) => [b, z.tr[s][i], D[i], z.id])));
  const ok = L.filter(x => x[0] && x[2] !== "gen"), yakin = x => x[3] === w.id || x[2] === h;
  return [...ok.filter(yakin), ...ok.filter(x => !yakin(x))];
}
/** Aynı kelimenin karıştırılabilecek biçimleri: fiilde aynı zamanın öbür şahısları ve aynı şahsın öbür zamanları, isimde öbür hâller. */
export function yakinBicim(K, w, e) {
  const [a, b] = e.split("."), bu = duz(bicim(K, w, e)), D = DILLER[K.kod];
  if (w.s === "zamir") return [...new Set(zamirler(K, w, e).map(x => x[0]))].filter(x => x !== bu);
  const L = w.t === "f" ? [...KISILER.map(s => `${a}.${s}`), ...zamanlar(K, w).map(z => `${z}.${b}`)]
    : Object.keys(w.f).flatMap(s => D.haller.filter(h => h !== "voc").map(h => `${h}.${s}`));
  return [...new Set(L.map(x => duz(bicim(K, w, x) || "")))].filter(x => x && x !== bu);
}
/** Cümlede bir kelimenin yeri boş; şıklar aynı kelimenin biçimleri. Bir şey sorulamıyorsa null. */
export function bosluk(K, c, r, noktalar) {
  if (c.p.length < 2) return null;
  const uy = c.p.map((p, i) => [p, i]).filter(([p]) => "fi".includes(K.k[p[1]].t) && !K.k[p[1]].oz && p[2] && yakinBicim(K, K.k[p[1]], p[2]).length >= 4);
  if (!uy.length) return null;
  const on = noktalar ? uy.filter(([p]) => noktalar.includes(noktaBul(K, K.k[p[1]], p[2]))) : [];
  const [p, i] = r.sec(on.length ? on : uy), w = K.k[p[1]], n = noktaBul(K, w, p[2]);
  const olur = new Set((c.ya || []).filter(([j]) => j === i).map(([, b]) => b.toLowerCase()));      // Türkçesi aynı olan öbür biçim (eram / fuī) şık olmaz
  return { t: "sec", tur: "bosluk", c: c.id, i, k: w.id, e: p[2], ...siklar(r, duz(bicim(K, w, p[2])), r.karistir(yakinBicim(K, w, p[2])).filter(x => !olur.has(x.toLowerCase()))), og: n ? ["g:" + n] : kelOg(w) };
}

// ---------- çekim ----------
// yalnız çoğulu olan isimler (arma) çekim sorusuna girmez
export const noktaKelime = (K, n, ws) => ws.filter(w => !w.oz && w.s === n.sinif && w.t === (n.tur === "fiil" ? "f" : "i") && (w.t === "f" || cinsUyar(n, w) && (w.s === "zamir" ? noktaEtiket(K, n, w).length : w.f.s && w.f.p)));
export function noktaEtiket(K, n, w, sahis) {
  if (n.tur === "fiil") return (sahis || KISILER).map(s => `${n.zaman}.${s}`);
  return ["s", "p"].flatMap(s => n.hal.map(h => `${h}.${s}`)).filter(e => bicim(K, w, e));
}
/** Çekim tablosu: birkaç göz boş, taşlardan doldurulur. */
export function cekim(K, n, w, r, sahis) {
  const D = DILLER[K.kod];
  const goz = n.tur === "fiil" ? KISILER.map(s => `${n.zaman}.${s}`)
    : ["s", "p"].flatMap(s => D.halSira.filter(h => h !== "voc" || n.hal.includes("voc")).map(h => `${h}.${s}`));
  const uy = goz.filter(e => noktaEtiket(K, n, w, sahis).includes(e));
  const bos = r.al(uy, Math.min(uy.length, 3)).sort((a, b) => goz.indexOf(a) - goz.indexOf(b));
  const dogru = bos.map(e => duz(bicim(K, w, e)));
  const cel = r.karistir(yakinBicim(K, w, bos[0])).filter(x => !dogru.includes(x)).slice(0, 2);
  return { t: "cekim", k: w.id, n: n.id, goz, bos, tas: r.karistir([...dogru, ...cel]), og: ["g:" + n.id] };
}
/** Biçim ↔ anlam, şıklı. yon yt: "cantābāmus" ne demek · ty: "şarkı söylüyorduk" nasıl denir */
export function bicimSec(K, n, w, e, yon, r) {
  const b = duz(bicim(K, w, e)), a = anlam(K, w, e);
  if (w.s === "zamir") {
    const Z = zamirler(K, w, e), ayni = new Set(Z.filter(x => x[0] === b).map(x => x[1])), y = r.karistir(Z.slice(0, 7)).concat(Z.slice(7));
    return { t: "sec", tur: "bicim", yon, k: w.id, e, soru: yon === "yt" ? b : a, ...(yon === "yt" ? siklar(r, a, y.map(x => x[1]).filter(m => !ayni.has(m))) : siklar(r, b, y.map(x => x[0]))), og: ["g:" + n.id] };
  }
  const tum = w.t === "f" ? zamanlar(K, w).flatMap(z => KISILER.map(s => `${z}.${s}`)).filter(x => x !== esdeger(w, e)) : ["s", "p"].flatMap(s => DILLER[K.kod].haller.filter(h => h !== "voc").map(h => `${h}.${s}`));
  const [z, s] = e.split("."), yakin = tum.filter(x => x !== e && (x.startsWith(z + ".") || x.endsWith("." + s))), uzak = tum.filter(x => x !== e && !yakin.includes(x));
  // aynı yazılan biçimler (puellae) çift anlamlıdır: anlam sorarken öbür doğru karşılıklar şık olmasın
  const cakisan = new Set(tum.filter(x => duz(bicim(K, w, x)) === b).map(x => anlam(K, w, x)));
  const L = [...r.karistir(yakin), ...r.karistir(uzak)];
  const x = yon === "yt" ? siklar(r, a, L.map(x => anlam(K, w, x)).filter(m => !cakisan.has(m))) : siklar(r, b, L.map(x => duz(bicim(K, w, x))));
  return { t: "sec", tur: "bicim", yon, k: w.id, e, soru: yon === "yt" ? b : a, ...x, og: ["g:" + n.id] };
}
export const bicimYaz = (K, n, w, e) => ({ t: "yaz", tur: "bicim", k: w.id, e, soru: anlam(K, w, e), cevap: duz(bicim(K, w, e)), kabul: [e, esdeger(w, e)].filter(Boolean).map(x => duz(bicim(K, w, x))), og: ["g:" + n.id] });

// ---------- hazır sorular, vurgu ----------
export function hazirSoru(s, r) {
  const x = r.karistir(s.x.map((m, i) => [m, i]));
  return { t: "sec", tur: "hazir", s: s.id, soru: s.s, x: x.map(a => a[0]), d: x.findIndex(a => a[1] === 0), a: s.a, og: s.n ? ["g:" + s.n] : [] };
}
export function vurguSor(v) {
  const m = v.k, h = hecele(m.toLowerCase());
  let i = 0; const parca = h.map(x => { const p = m.slice(i, i + x.m.length); i += x.m.length; return p; });
  return { t: "vurgu", m, h: parca, d: vurgu(m), a: v.a, og: ["g:vurgu"] };
}
