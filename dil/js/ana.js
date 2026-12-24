// Açılış, sekme çubuğu, ekranlar arası geçiş.
import { $, $$, esc, ikon, bildir, titresimAyarla } from "./yardim.js";
import * as Yon from "./yon.js";
import { basla, ayar, vadesiGelen, tazele as depodanTazele } from "./depo.js";
import { dizin, kursYukle, uniteYukle, onbellege } from "./kurs.js";
import { G } from "./durum.js";
import { sesBaslat } from "./ses.js";
import { senkronBaslat } from "./senkron.js";
import { yolEkrani } from "./ekran/yol.js";
import { dersEkrani } from "./ekran/ders.js";
import { notEkrani } from "./ekran/not.js";
import { okumaEkrani, metinEkrani } from "./ekran/okuma.js";
import { tekrarEkrani } from "./ekran/tekrar.js";
import { sozlukEkrani } from "./ekran/sozluk.js";
import { benEkrani, ayarlarEkrani } from "./ekran/ben.js";
import { dilDegisince } from "./ekran/dil.js";

const EKRAN = { yol: yolEkrani, tekrar: tekrarEkrani, okuma: okumaEkrani, sozluk: sozlukEkrani, ben: benEkrani, ders: dersEkrani, not: notEkrani, metin: metinEkrani, ayarlar: ayarlarEkrani };
const SEKME = [["yol", "Yol", "yol"], ["tekrar", "Tekrar", "tekrar"], ["okuma", "Okuma", "kitap"], ["sozluk", "Sözlük", "sozluk"], ["ben", "İlerleme", "mozaik"]];
const uyg = $("#uyg"), ekran = $("#ekran"), cubuk = $("#sekme");
globalThis.DIL = { G };                                   // denemeler (arac/dene.mjs) ve hata ayıklama için

let aktif = null, birak = null;
function sekmeler() {
  const k = Yon.kok(), v = vadesiGelen();
  if (!cubuk.firstChild) { cubuk.innerHTML = `<span class="marka">Dil</span>` + SEKME.map(([a, ad, i]) => `<button type="button" data-s="${a}">${ikon(i)}<span>${ad}</span></button>`).join(""); $$("button", cubuk).forEach(b => b.onclick = () => Yon.sekme(b.dataset.s)); }
  $$("button", cubuk).forEach(b => { b.dataset.s === k ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"); if (b.dataset.s === "tekrar") { const s = $(".say", b); if (s) s.remove(); if (v) b.insertAdjacentHTML("beforeend", `<span class="say">${v > 99 ? "99+" : v}</span>`); } });
}
function ciz(yon) {
  const s = Yon.simdi();
  if (yon === "ayni") return ekran.scrollTo({ top: 0, behavior: "smooth" });
  if (aktif && aktif !== s) aktif.kaydir = ekran.scrollTop;
  if (birak) { const b = birak; birak = null; Promise.resolve(b).then(f => f && f()); }
  const k = document.createElement("div");
  uyg.classList.toggle("tam", s.ekran === "ders");
  ekran.replaceChildren(k); ekran.scrollTop = 0;
  sekmeler();
  const r = EKRAN[s.ekran](k, s.veri || {});
  birak = r || null; aktif = s;
  surumSoyle();
  if ((yon === "geri" || yon === "tazele") && s.kaydir && !k.dataset.yer) Promise.resolve(r).then(() => { ekran.scrollTop = s.kaydir; });
}
const tazele = () => { const s = Yon.simdi(); if (!$(".ortu") && ["yol", "tekrar", "ben", "okuma"].includes(s.ekran)) { s.kaydir = ekran.scrollTop; ciz("tazele"); } else sekmeler(); };

// yeni sürüm arka planda iner; ders ortasında rahatsız etmeden sekme ekranında haber verilir
let surumVar = false;
function surumSoyle() { if (surumVar && SEKME.some(([a]) => a === Yon.simdi().ekran)) { surumVar = false; bildir("Yeni sürüm indi", "Yenile", () => location.reload()); } }
async function isciKur() {
  // sayfayı üst klasörün işçisi (atlas) yönetiyor olabilir: bizimki mi diye adresine bakılır
  const W = navigator.serviceWorker, bizim = () => W.controller && W.controller.scriptURL === new URL("sw.js", document.baseURI).href, ilk = !bizim();
  try {
    if (!ilk) W.addEventListener("controllerchange", () => { surumVar = true; surumSoyle(); }, { once: true });
    await W.register("sw.js", { updateViaCache: "none" });
    if (!ilk) return;
    while (!bizim()) await new Promise(r => W.addEventListener("controllerchange", r, { once: true }));
    await onbellege(G.diller.find(d => d.kod === G.K.kod), G.K);
  } catch (e) { /* çevrimdışı çalışmaz, gerisi çalışır */ }
}
async function ac() {
  await basla();
  titresimAyarla(ayar("titresim"));
  try {
    G.diller = (await dizin()).diller;
    G.K = await kursYukle(G.diller.find(d => d.kod === ayar("dil") && d.durum === "acik") || G.diller.find(d => d.durum === "acik"));
  } catch (e) {
    ekran.innerHTML = `<div class="sonuc"><h1>İçerik inmedi</h1><p>İnternet bağlantını kontrol edip yeniden dene.</p><button type="button" class="d ana genis" style="margin-top:20px">Yeniden dene</button></div>`;
    $("button", ekran).onclick = () => location.reload(); return;
  }
  dilDegisince(async kod => { G.K = await kursYukle(G.diller.find(d => d.kod === kod)); ciz("tazele"); });
  Yon.baslat(ciz); ciz("ilk");
  // claude.ai'de yeni sürüm yayımlanınca açık sayfa yenilenir: bulunduğu ekran geri gelsin (yarım ders zaten saklı)
  try {
    const h = globalThis.claude && globalThis.claude.hot;
    if (h) {
      h.snapshot(() => { const s = Yon.simdi(); return s.veri && s.veri.sorular ? { ekran: "metin", veri: { id: s.veri.id, no: s.veri.no } } : { ekran: s.ekran, veri: s.veri }; });
      h.ready(d => { if (!d || !EKRAN[d.ekran] || d.ekran === "yol") return; SEKME.some(([a]) => a === d.ekran) ? Yon.sekme(d.ekran) : Yon.git(d.ekran, d.veri); });
    }
  } catch (e) { /* eski görüntüleyici */ }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) depodanTazele().then(d => d && tazele()); });
  sesBaslat(() => sekmeler());
  senkronBaslat(degisti => { if (degisti) tazele(); else if (Yon.simdi().ekran === "ayarlar" && !$(".ortu") && !ekran.contains(document.activeElement)) ciz("tazele"); });
  // geri kalan üniteler arka planda iner: internet gidince de çalışsın
  (globalThis.requestIdleCallback || (f => setTimeout(f, 1500)))(() => G.K.acik.forEach(u => uniteYukle(G.K, u.no).catch(() => {})));
  if ("serviceWorker" in navigator && /(^|\.)github\.io$|^localhost$|^127\./.test(location.hostname)) isciKur();
}
ac().catch(e => { ekran.innerHTML = `<div class="sonuc"><h1>Açılamadı</h1><p>${esc(e && e.message)}</p></div>`; throw e; });
