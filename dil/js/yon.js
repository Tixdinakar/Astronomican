// Gezinme. Ekranlar bir yığında durur; tarayıcı geçmişi aynı derinlikte tutulur, böylece Android geri tuşu
// önce açık pencereyi kapatır, sonra ekrandan çıkar, sekmelerde bir kez Yol'a döner, Yol'da uygulamadan çıkar.
// Adres (URL) değişmez: aynı kod GitHub Pages'te de claude.ai sayfasında da çalışır.
const yigin = [{ ekran: "yol", veri: null }];
let ciz = () => {}, atla = 0;

export const simdi = () => yigin.filter(x => x.ekran).at(-1);
export const kok = () => yigin[0].ekran === "yol" && yigin[1] && yigin[1].sekme ? yigin[1].ekran : "yol";
const derinlik = () => yigin.length - 1;

/** Yeni ekran aç. */
export function git(ekran, veri = null) { yigin.push({ ekran, veri }); history.pushState({ d: derinlik() }, ""); ciz("ileri"); }
/** Üstteki ekranın yerine geç (ders bitti -> sonuç gibi). */
export function degistir(ekran, veri = null) { const i = yigin.findLastIndex(x => x.ekran); yigin[i] = { ekran, veri, sekme: yigin[i].sekme }; ciz("yerine"); }
export function geri() { if (derinlik()) history.back(); else ciz("geri"); }
/** Yol'a kadar bütün ekranları kapat. */
export function basa() { return new Promise(r => { if (!derinlik()) { ciz("geri"); return r(); } bitince = r; history.go(-derinlik()); }); }
let bitince = null;
export function sekme(ad) {
  const s = simdi();
  if (s.ekran === ad) return ciz("ayni");
  if (ad === "yol") return basa();
  if (yigin.length === 2 && yigin[1].sekme) { yigin[1] = { ekran: ad, veri: null, sekme: true }; return ciz("sekme"); }
  if (yigin.length === 1) { yigin.push({ ekran: ad, veri: null, sekme: true }); history.pushState({ d: 1 }, ""); return ciz("sekme"); }
  basa().then(() => sekme(ad));
}
/** Pencere, panel gibi ekran üstü katman. */
export function ustAc(kapat) {
  const k = { kapat, acik: true };
  yigin.push(k); history.pushState({ d: derinlik() }, "");
  return { kapat: () => new Promise(r => { if (!k.acik) return r(); if (yigin.at(-1) !== k) { k.acik = false; kapat(); yigin.splice(yigin.indexOf(k), 1); atla++; history.back(); return r(); } bitince = r; history.back(); }) };
}
export function baslat(f) {
  ciz = f;
  history.replaceState({ d: 0 }, "");
  addEventListener("popstate", e => {
    if (atla) { atla--; return; }
    const d = e.state && typeof e.state.d === "number" ? e.state.d : 0;
    let ekranDegisti = false;
    while (derinlik() > Math.max(0, d)) {
      const x = yigin.pop();
      if (x.ekran) ekranDegisti = true; else if (x.acik) { x.acik = false; x.kapat(); }
    }
    if (d > derinlik()) history.replaceState({ d: derinlik() }, "");
    const b = bitince; bitince = null;
    if (ekranDegisti) ciz("geri");
    if (b) b();
  });
}
