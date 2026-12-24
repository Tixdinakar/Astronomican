// Cevaptan sonraki kısa açıklamalar: ne doğruydu, neden. HTML döndürür.
import { esc, ekli } from "./yardim.js";
import { bicim, anlam, duz, gorunen } from "./cekirdek/alistirma.js";
import { DILLER, KISI, zamanAd, halAd } from "./cekirdek/diller.js";
import { hecele, vurgu, okunus } from "./cekirdek/latince.js";
import { bulunma } from "./cekirdek/turkce.js";

const y = (K, h) => `<i lang="${K.kod}">${h}</i>`;
const SAYI = { s: "tekil", p: "çoğul" }, sayi = (w, b) => w.s === "zamir" ? "" : SAYI[b], KISIYI = { "1s": "“ben”i", "2s": "“sen”i", "3s": "“o”yu", "1p": "“biz”i", "2p": "“siz”i", "3p": "“onlar”ı" };
/** Cümledeki i. kelimenin orada ne dediği. Edat hâli tek anlama indirir: in silvā "ormanda", cum fīliā "kızıyla"; tek başına "ormanla / ormandan". */
export function anlamC(K, c, i) {
  const [, id, e, , yerinde] = c.p[i], w = K.k[id], once = i && c.p[i - 1][1], a = yerinde || (e ? anlam(K, w, e) : w.a[0]);
  if (yerinde || K.kod !== "la" || !e || !e.startsWith("abl") || w.t !== "i") return a;
  return once === "in" ? bulunma(w.tr[e.split(".")[1]][0]) : once === "cum" ? a.split(" / ")[0] : a;
}
/** "cantā·bā·mus: imperfectum, biz. bā zamanı, mus kişiyi gösterir." an: cümledeki anlamı biliniyorsa */
export function bicimAcik(K, w, e, an) {
  const [a, b] = e.split("."), s = bicim(K, w, e), p = s.split("|");
  if (w.t === "f") {
    const z = zamanAd(K.kod, a);
    const ek = p.length === 3 ? ` ${y(K, `<u>-${esc(p[1])}-</u>`)} zamanı, ${y(K, `<b>-${esc(p[2])}</b>`)} ${KISIYI[b]} gösterir.` : p.length === 2 ? ` ${y(K, `<b>-${esc(p[1])}</b>`)} “${KISI[b]}” eki.` : "";
    return `${y(K, ekli(s))}: ${z[0]} (${z[1]}).${ek}`;
  }
  if (w.t === "i") { const h = halAd(K.kod, a), n = sayi(w, b); return `${y(K, ekli(s))}: ${h[0]}${n && ", " + n} (${h[1]}).${an === "" ? "" : ` “${esc(an || anlam(K, w, e))}”`}`; }
  return `${y(K, esc(w.l))}: ${esc(w.a[0])}`;
}
/** Cümledeki i. kelimenin biçimi. Fiil nesnesini Türkçedekinden başka hâlle istiyorsa bunu da söyler: silvam timet, “ormandan”. */
export function yerindeAcik(K, c, i) {
  const [, id, e, , yerinde] = c.p[i], w = K.k[id], f = yerinde && e.startsWith("acc") && c.p.map(p => K.k[p[1]]).find(x => x.yh);
  return f ? `${bicimAcik(K, w, e, "")} ${y(K, esc(f.l))} nesnesini bu hâlle ister, Türkçede “${esc(yerinde)}” deriz.` : bicimAcik(K, w, e, anlamC(K, c, i));
}
export const kelimeAcik = (K, w) => `${y(K, esc(gorunen(w)))}: ${esc(w.a.join(", "))}`;
export const cumleY = (K, c, eksik = []) => y(K, c.p.map((p, i) => (eksik.includes(i) ? `<b>${esc(p[0])}</b>` : esc(p[0])) + esc(p[3])).join(" "));
/** Yanlış kelimeler için neden: aynı kelimenin başka biçimi yazıldıysa ek açıklanır, yoksa anlamı söylenir. */
export function nedenler(K, c, eksik, bicimHatasi) {
  return eksik.slice(0, 2).map(i => { const [, id, e] = c.p[i], w = K.k[id]; return `<p>${bicimHatasi.has(i) && e ? yerindeAcik(K, c, i) : `${y(K, esc(c.p[i][0]))}: ${esc(anlamC(K, c, i))}`}</p>`; }).join("");
}
export function vurguAcik(m) {
  const h = hecele(m), n = h.length, v = vurgu(m), s = h[n - 2];
  const g = okunus(m).map(([x, a]) => a ? `<b>${esc(x)}</b>` : esc(x)).join("·");
  if (n <= 2) return `${g}. İki heceli kelimede vurgu ilk hecededir.`;
  const uzun = s.p.find(x => x.u);
  return v === n - 2 ? `${g}. Sondan ikinci hece uzun (${uzun.s.length > 1 ? "çift sesli" : uzun.z ? "ünlüsü uzun" : "ünsüzle kapanıyor"}), vurgu onda kalır.` : `${g}. Sondan ikinci hece kısa, vurgu bir geri gider.`;
}
/** Sözlük ve tanıtım kartındaki okunuş satırı. */
export const okunusSatir = (K, m) => K.kod === "la" ? m.split(/\s+/).map(k => okunus(k).map(([x, a], i, L) => a && L.length > 1 ? `<b>${esc(x)}</b>` : esc(x)).join("·")).join(" ") : "";
/** Cümlenin i. kelimesine dokununca çıkan kısa karşılık. */
export function ipucu(K, c, i) {
  const [m, id, e] = c.p[i], w = K.k[id];
  if (!e || w.oz) return `${y(K, esc(m))}: ${esc(w.a.join(", "))}`;
  const [a, b] = e.split("."), D = DILLER[K.kod];
  return `${y(K, esc(m))}: ${esc(anlamC(K, c, i))}. <span class="soluk">${y(K, esc(w.t === "f" ? gorunen(w) : w.l))}, ${w.t === "f" ? D.zaman[a][0] : `${D.hal[a][0]} ${sayi(w, b)}`.trim()}</span>`;
}
export { duz };
