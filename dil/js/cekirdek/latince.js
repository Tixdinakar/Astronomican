// Latince ses bilgisi: hece, vurgu, klasik okunuş ve sentezleyici için İtalyanca yazım.
const UZUN = "āēīōūȳ", KISA = "aeiouy";
const unluMu = c => !!c && (UZUN + KISA).includes(c);
const kisalt = c => { const i = UZUN.indexOf(c); return i < 0 ? c : KISA[i]; };
const CIFT = ["ae", "oe", "au"];

/** Kelimeyi seslere ayırır: {s: harf(ler), u: ünlü mü, z: uzun mu} */
function sesler(k) {
  const a = [...k.toLowerCase().normalize("NFC").replace(/j/g, "i")], o = [];
  for (let i = 0; i < a.length; i++) {
    const c = a[i], n = a[i + 1], on = o[o.length - 1];
    if (c === "q" && n === "u") { o.push({ s: "qu" }); i++; continue; }
    if (c === "g" && n === "u" && on && on.s === "n" && unluMu(a[i + 2])) { o.push({ s: "gu" }); i++; continue; }
    if ((c === "t" || c === "p" || c === "c") && n === "h") { o.push({ s: c + "h" }); i++; continue; }
    if (c === "i" && unluMu(n) && (!i || (on && on.u))) { o.push({ s: "i", y: 1 }); continue; }   // iam, maior
    if (unluMu(c)) {
      if (CIFT.includes(c + n)) { o.push({ s: c + n, u: 1, z: 1 }); i++; continue; }
      o.push({ s: c, u: 1, z: UZUN.includes(c) ? 1 : 0 });
      continue;
    }
    o.push({ s: c });
  }
  return o;
}
const PATLAR = "pbtdcgf";
/** "rēgīna" -> [{m:"rē",agir:true}, {m:"gī",…}, {m:"na",…}] */
export function hecele(k) {
  const s = sesler(k), un = s.map((x, i) => x.u ? i : -1).filter(i => i >= 0), h = [];
  if (!un.length) return [{ m: k, agir: true, p: s }];
  let bas = 0;
  for (let n = 0; n < un.length; n++) {
    let son = s.length;
    if (n + 1 < un.length) {
      const ara = un[n + 1] - un[n] - 1;                         // iki ünlü arasındaki ünsüz sayısı
      const c1 = s[un[n + 1] - 2], c2 = s[un[n + 1] - 1];
      const kume = ara >= 2 && c1 && PATLAR.includes(c1.s[0]) && (c2.s === "l" || c2.s === "r");   // tr, bl, cr… ayrılmaz
      son = un[n + 1] - (ara === 0 ? 0 : kume ? 2 : 1);
      if (ara === 1 && c2.s === "x") son = un[n + 1];            // x iki ses: rēx-it
    }
    const p = s.slice(bas, son), u = s[un[n]];
    h.push({ m: p.map(x => x.s).join(""), agir: !!u.z || son - 1 > un[n], p });
    bas = son;
  }
  return h;
}
/** Vurgulu hecenin sırası. */
export function vurgu(k) {
  const h = hecele(k), n = h.length;
  return n <= 2 ? 0 : h[n - 2].agir ? n - 2 : n - 3;
}
const OKU = { c: "k", ch: "k", ph: "p", th: "t", qu: "kw", gu: "gw", v: "w", x: "ks", k: "k", y: "ü", "ȳ": "ü" };
/** Türkçe harflerle klasik okunuş: [["rē", false], ["gī", true], ["na", false]] */
export function okunus(k) {
  const v = vurgu(k);
  return hecele(k).map((h, i) => [h.p.map(x => x.y ? "y" : x.s === "ae" ? "ay" : x.s === "oe" ? "oy" : x.s === "au" ? "aw" : OKU[x.s] || x.s).join(""), i === v]);
}
/** Latince sentezleyici yok. İtalyanca ses aynı ünlü ve vurgu düzenini taşıdığı için metin ona göre yazılır. */
export function italyancaYaz(metin) {
  return metin.replace(/[A-Za-zĀ-ž\u0232\u0233]+/g, k => {
    const h = hecele(k), v = vurgu(k);
    return h.map((x, i) => x.p.map((s, j) => {
      const c = s.s, son = x.p[j + 1] || (h[i + 1] && h[i + 1].p[0]), ince = son && /^[eiēīy]/.test(son.s);
      if (s.u) {
        const y = c === "ae" ? "ai" : c === "oe" ? "oi" : c, t = kisalt(y[0]) === "y" ? "i" : kisalt(y[0]);
        const isaret = i === v && h.length > 1;
        return (isaret ? (t === "e" ? (s.z ? "é" : "è") : t === "o" ? (s.z ? "ó" : "ò") : { a: "à", i: "ì", u: "ù" }[t]) : t) + y.slice(1);
      }
      if (c === "c" || c === "ch" || c === "k") return ince ? "ch" : "c";
      if (c === "g") return ince ? "gh" : "g";
      return { v: "u", ph: "p", th: "t", qu: "qu", gu: "gu" }[c] || c;
    }).join("")).join("");
  });
}
