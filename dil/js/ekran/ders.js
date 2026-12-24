// Soru ekranı. Ders, tekrar, serbest alıştırma ve ünite sınavı aynı motoru kullanır.
// Akış: soru -> cevap -> alttaki sonuç şeridi (doğrusu ve nedeni) -> devam. Yanlışlar sonda bir kez daha gelir.
// Sınavda sonuç şeridi yoktur, değerlendirme sondadır.
// Ders ve sınav her cevaptan sonra cihazda saklanır: geri tuşu onay istemez, uygulama kapansa da kaldığı yerden sürer.
import { $, $$, esc, yb, ikon, pencere, bildir, titre, dilE, dilDe } from "../yardim.js";
import { G, bitenDersler, adimBul, sonraki } from "../durum.js";
import { D, P, YARIM, yarimKoy, ayar, ayarla, bugun, ogeIsle, dersBitti, gunEkle, raporla } from "../depo.js";
import { uniteyeKadar, uniteYukle } from "../kurs.js";
import { dersKur, tekrarKur, serbestKur, sinavKur } from "../cekirdek/oturum.js";
import { bicim, duz, gorunen, noktaBul } from "../cekirdek/alistirma.js";
import { DILLER, KISI, halAd } from "../cekirdek/diller.js";
import { denetleHedef, denetleTurkce, denetleBicim, sade, kelimeler } from "../cekirdek/metin.js";
import { oturumPuan, gunToplam } from "../cekirdek/puan.js";
import { rasgele } from "../cekirdek/rasgele.js";
import { bicimAcik, yerindeAcik, kelimeAcik, cumleY, nedenler, vurguAcik, okunusSatir, ipucu } from "../aciklama.js";
import { sesVar, kendiliginden, soyle, sus } from "../ses.js";
import { basa, degistir, geri } from "../yon.js";
import { taslariOturt, adimHedef } from "./yol.js";

const ovgu = ["Doğru", "Evet", "Tam isabet", "Oldu"];

export async function dersEkrani(kap, v) {
  const K = G.K, sinav = v.tur === "sinav";
  kap.innerHTML = `<div class="acilis">Yükleniyor</div>`;
  try { v.tur === "ders" || sinav ? await uniteyeKadar(K, v.no) : await Promise.all(K.acik.map(u => uniteYukle(K, u.no))); }
  catch (e) { kap.innerHTML = `<div class="sonuc"><h1>Ders inmedi</h1><p>İnternet yokken yalnız daha önce açtığın üniteler çalışır.</p><button type="button" class="d ana genis" style="margin-top:20px">Geri dön</button></div>`; $("button", kap).onclick = geri; return; }
  if (!kap.isConnected) return;
  const sesli = () => ayar("sesli") && sesVar(K.kod), o = { r: rasgele(v.tohum || `${v.id || v.tur}-${Date.now()}`), no: v.id && D().ders[v.id] ? D().ders[v.id].n : 0, ses: sesli(), klavye: ayar("klavye") };
  // aynı ders yarım kaldıysa ve içeriği değişmediyse kaldığı yerden
  const uh = (K.unite.find(u => u.no === v.no) || {}).h, sakli = v.id && !v.sorular && YARIM && YARIM.id === v.id && YARIM.h === uh ? JSON.parse(JSON.stringify(YARIM.O)) : null;
  const sorular = sakli ? [1] : v.sorular || (v.tur === "ders" ? dersKur(K, v.id, o) : sinav ? sinavKur(K, v.no, o) : v.tur === "tekrar" ? tekrarKur(K, D().og, bitenDersler(), bugun(), { ...o, en: v.en || 15 }) : serbestKur(K, D().og, bitenDersler(), v.alt, o));
  if (!sorular.length) return bosEkran(kap, v);
  const bilinen = new Set(Object.values(K.k).flatMap(w => w.f ? Object.values(w.f).flat().filter(Boolean).map(b => sade(duz(b), K.kod)) : [sade(w.l, K.kod)]));
  // hangi biçim hangi kelimenin? (ek hatasını kelime hatasından ayırmak için)
  const sahip = {}; for (const w of Object.values(K.k)) if (w.f) for (const b of Object.values(w.f).flat()) if (b) (sahip[sade(duz(b), K.kod)] ||= new Set()).add(w.id);

  // yS, yD, yY: günlük sayıma çoktan yazılmış süre, doğru ve yanlış
  const O = { ...(sakli || { kuyruk: sorular.map(s => ({ s, ilk: true })), i: 0, toplam: sorular.filter(s => s.t !== "tanit").length, tamam: 0, dogru: 0, yanlis: [], sure: 0, cevap: 0, yS: 0, yD: 0, yY: 0 }), son: Date.now(), bitti: false };
  kap.innerHTML = `<div class="ders"><div class="dust"><button type="button" class="kd" data-kapat aria-label="Kapat">${ikon("kapat")}</button><div class="ilerleme" role="progressbar" aria-label="İlerleme"><i style="width:0"></i></div>${v.tur === "ders" ? `<button type="button" class="kd" data-not aria-label="Ünitenin notu">${ikon("not")}</button>` : ""}${sesVar(K.kod) && !sinav ? `<button type="button" class="kd" data-ses></button>` : ""}</div><div class="soru"><div></div></div><div class="dalt"><div></div></div></div>`;
  const govde = $(".soru>div", kap), alt = $(".dalt", kap), ic = $(".dalt>div", kap), cubuk = $(".ilerleme i", kap);
  const sesDugme = $("[data-ses]", kap), sesCiz = () => { if (sesDugme) { sesDugme.innerHTML = ikon(ayar("sesli") ? "ses" : "sessiz"); sesDugme.setAttribute("aria-label", ayar("sesli") ? "Sesi kapat" : "Sesi aç"); } };
  sesCiz(); if (sesDugme) sesDugme.onclick = () => { ayarla("sesli", !ayar("sesli")); sesCiz(); sus(); bildir(ayar("sesli") ? "Ses açık" : "Sessiz: kendiliğinden okumaz, dinleme sorusu gelmez"); };
  $("[data-kapat]", kap).onclick = geri;
  const nt = $("[data-not]", kap); if (nt) nt.onclick = () => pencere(`<div class="nots" style="padding:0">${K.u[v.no].not}</div>`, { ad: "Ünitenin notu" });
  const say = () => { const s = Date.now(); O.sure += Math.min(60, (s - O.son) / 1000); O.son = s; };
  const sakla = () => { if (v.id && !v.sorular && O.cevap) { const { son, bitti, cevaplandi, ...o } = O; yarimKoy({ id: v.id, h: uh, at: Date.now(), kalan: O.toplam - O.tamam, O: o }); } };
  const kapanis = () => { say(); sus(); const s = Math.round(O.sure - O.yS), dg = O.dogru - O.yD, yn = O.yanlis.length - O.yY; if (dg + yn > 0) { gunEkle({ s, d: dg, y: yn }); O.yS += s; O.yD += dg; O.yY += yn; } };

  // ---------- akış ----------
  let etkin = null;
  const altCiz = (sinif, html) => { alt.className = "dalt" + (sinif ? " " + sinif : ""); alt.hidden = !html; ic.innerHTML = html; };
  const kontrolDugmesi = (yazi, hazir, is) => { altCiz("", `<button type="button" class="d ana genis" data-is ${hazir ? "" : "disabled"}>${yazi}</button>`); $("[data-is]", ic).onclick = is; };
  function goster() {
    cubuk.style.width = Math.min(100, 100 * O.tamam / O.toplam) + "%";
    sus(); const q = O.kuyruk[O.i]; if (!q) return bitir();
    globalThis.DIL.soru = q.s;
    const s = q.s, C = { K, s, govde, sinav, sesli, bilinen, sahip, bakilan: new Set(), hazir: a => { const b = $("[data-is]", ic); if (b) b.disabled = !a; }, bas: () => { const b = $("[data-is]", ic); if (b && !b.disabled && !O.cevaplandi) b.click(); }, cevapla: r => sonuclandir(q, r, C) };
    govde.innerHTML = ""; govde.parentElement.scrollTop = 0; O.cevaplandi = false;
    etkin = TUR[s.t](C);
    if (s.t === "tanit") kontrolDugmesi("Devam", true, () => { O.i++; goster(); });
    else if (etkin.kontrol) kontrolDugmesi(!sinav ? "Kontrol et" : O.i === O.kuyruk.length - 1 ? "Sınavı bitir" : "Sonraki", false, () => { const r = etkin.kontrol(); if (r) sonuclandir(q, r, C); });
    else altCiz("", "");
    if (etkin.odak) etkin.odak();
  }
  function sonuclandir(q, r, C) {
    if (O.cevaplandi) return; O.cevaplandi = true; say(); O.cevap++;
    const ileri = () => {
      if (q.ilk) { const n = r.kendim ? Object.fromEntries(q.s.og.map(a => [a, 3])) : r.notlar; if (n && Object.keys(n).length) O.notlar = birles(O.notlar, n); if (!sinav && n) ogeIsle(n); if (r.dogru) O.dogru++; else O.yanlis.push({ s: q.s, r }); }
      // yanlış soru sonda yeniden gelir (en çok iki kez); eşleştirme zaten bitmeden geçilmez
      if (r.dogru || r.gecti || sinav || (q.kez || 0) >= 2) O.tamam++; else O.kuyruk.push({ s: q.s, ilk: false, kez: (q.kez || 0) + 1 });
      O.i++; sakla(); goster();
    };
    if (sinav) return ileri();
    titre(r.dogru ? 12 : [18, 50, 18]);
    if (etkin.isaretle) etkin.isaretle(r);
    if (C.sesli() && r.oku && kendiliginden(K.kod)) soyle(r.oku, K.kod);
    const ciz = () => {
      const iyi = r.dogru || r.gecti;
      altCiz(iyi ? "iyi" : "kotu", `<div class="ust"><div><h3>${iyi ? (r.kendim ? "Doğru sayıldı" : r.baslik || ovgu[O.cevap % ovgu.length]) : r.baslik || "Doğrusu"}</h3>${r.acik ? `<div class="acik">${r.acik}</div>` : ""}</div><button type="button" class="kd" data-bildir aria-label="Bu soruda hata bildir">${ikon("bayrak")}</button></div>
        <div class="sira">${!r.dogru && r.serbest ? `<button type="button" class="d ikinci" data-say>Benimki de doğru</button>` : ""}<button type="button" class="d" data-is>Devam</button></div>`);
      $("[data-is]", ic).onclick = ileri;
      $("[data-bildir]", ic).onclick = () => hataBildir(K, q.s, r);
      const b = $("[data-say]", ic); if (b) b.onclick = () => { raporla({ k: "ceviri", dil: K.kod, c: q.s.c, yon: q.s.yon, m: r.yazilan }); r.dogru = true; r.kendim = true; ciz(); };
    };
    ciz();
  }
  const birles = (a = {}, b) => { const o = { ...a }; for (const k in b) o[k] = o[k] ? Math.min(o[k], b[k]) : b[k]; return o; };

  function bitir() {
    O.bitti = true; kapanis(); if (sakli || (YARIM && YARIM.id === v.id)) yarimKoy(null);
    const oran = O.toplam ? Math.round(100 * O.dogru / O.toplam) : 0, once = gunToplam(P, bugun()).x, gecti = !sinav || oran >= 80;
    let puan = oturumPuan(v.tur, O.dogru, O.toplam); if (!gecti) puan = 5;
    if (sinav && O.notlar) ogeIsle(O.notlar);
    if (sinav && gecti) atlananlar(K, v.no);
    if (v.id && gecti) { dersBitti(v.id, oran); taslariOturt(v.id); }
    gunEkle({ x: puan, o: 1 });
    titre(gecti ? [20, 40, 20, 40, 60] : 30);
    sonucEkrani(kap, { v, K, O, oran, puan, gecti, once });
  }
  // ---------- klavye ----------
  const tus = e => {
    if ($(".ortu.ac") || !kap.isConnected || O.bitti) return;
    if (e.key === "Enter" && !e.shiftKey) { const b = $("[data-is]", ic); if (b && !b.disabled && document.activeElement !== b) { e.preventDefault(); b.click(); } return; }
    if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (/^[1-9]$/.test(e.key) && !O.cevaplandi) { const b = $$(".sik,.hec button", govde)[+e.key - 1]; if (b && !b.disabled) b.click(); }
    if (e.key === " " && e.target.tagName !== "BUTTON") { const h = $(".hop", govde); if (h) { e.preventDefault(); h.click(); } }
  };
  document.addEventListener("keydown", tus);
  goster();
  if (sakli && !O.bitti) { govde.insertAdjacentHTML("afterbegin", `<p class="kald">Kaldığın yerden sürüyor. <button type="button" class="ln">Baştan başla</button></p>`); $(".kald button", govde).onclick = () => { kapanis(); O.bitti = true; yarimKoy(null); degistir("ders", { ...v, tohum: null }); }; }
  return () => { document.removeEventListener("keydown", tus); if (!O.bitti) { kapanis(); sakla(); } sus(); };
}

/** Sınavla geçilen ünitenin hiç görülmemiş öğeleri de tekrara girer (ilk aralığı uzun). */
function atlananlar(K, no) {
  const og = D().og, n = {};
  for (const w of K.u[no].kelime) if (!w.oz && !og["w:" + w.id]) n["w:" + w.id] = 4;
  for (const x of K.u[no].nokta) if (!og["g:" + x.id]) n["g:" + x.id] = 4;
  if (Object.keys(n).length) ogeIsle(n);
}
function bosEkran(kap, v) {
  kap.innerHTML = `<div class="sonuc"><h1>${v.tur === "tekrar" ? "Bekleyen tekrar yok" : "Henüz malzeme yok"}</h1><p>${v.tur === "tekrar" ? "Öğrendiklerin vakti gelince burada birikir." : "Birkaç ders bitirince bu alıştırma dolar."}</p><button type="button" class="d ana genis" style="margin-top:22px">Tamam</button></div>`;
  $("button", kap).onclick = geri;
}
function hataBildir(K, s, r) {
  // dili bilmeyen birine "cümlede hata var mı" diye sorulmaz; yalnız kendi görebileceği şeyler (denetim: arac/dogrula.py)
  const N = ["Cevabım neden yanlış, anlamadım", "Açıklamayı anlamadım", "Türkçesi garip", "Ses yanlış okuyor"];
  const w = pencere(`<h2>Nesine bakılsın?</h2><p>Bildirimin Ayarlar'da birikir, oradan Claude'a kopyalarsın.</p><ul class="liste" style="margin-top:10px">${N.map((n, i) => `<li><button type="button" data-n="${i}"><span class="g">${esc(n)}</span>${ikon("ileri")}</button></li>`).join("")}</ul>`, { ad: "Hata bildir" });
  $$("[data-n]", w.el).forEach(b => b.onclick = async () => { raporla({ k: "hata", dil: K.kod, neden: N[+b.dataset.n], c: s.c, s: s.s, w: s.k, e: s.e, t: s.t, m: r.yazilan }); await w.kapat(); bildir("Bildirildi"); });
}

// ---------- soru türleri ----------
// Her biri C alır, gövdeyi çizer ve {kontrol?, isaretle?, odak?} döndürür. kontrol() yoksa soru kendi kendine C.cevapla(sonuç) der.
// sonuç: {dogru, baslik?, acik?, notlar: {öğe: 1–3}, oku?: okunacak metin, serbest?: "benimki de doğru" denebilir (yalnız Türkçe çeviride), yazilan?}
/** Ekinden belli olmayan cins: nauta eril, dōnum nötr. Beklenen (1. çekim dişil, 2. çekim eril) söylenmez. */
const cinsAd = w => w.t !== "i" || w.s === "zamir" ? "" : w.s === "1" && w.c === "m" || w.s === "2" && w.c === "f" ? { m: "eril", f: "dişil" }[w.c] : w.c === "n" ? "nötr" : "";
const hop = (K, m, sinif = "") => sesVar(K.kod) ? `<button type="button" class="hop ${sinif}" data-oku="${esc(m)}" aria-label="Dinle">${ikon("ses")}</button>` : "";
const hopBagla = (C, kok = C.govde) => $$("[data-oku]", kok).forEach(b => b.onclick = () => soyle(b.dataset.oku, C.K.kod));
const kendiOku = (C, m) => { if (C.sesli() && !C.sinav && kendiliginden(C.K.kod)) setTimeout(() => C.govde.isConnected && soyle(m, C.K.kod), 250); };
const hepsi = (s, n) => Object.fromEntries(s.og.map(a => [a, n]));
/** Dokununca anlamı çıkan cümle. Bakılan kelime "bilinmiyordu" sayılır. */
function ipucluCumle(C, c, bos = -1) {
  return c.p.map((p, i) => `<span class="nw">${i === bos ? `<span class="ipl" data-bos>&emsp;&emsp;&emsp;</span>` : C.sinav || C.K.k[p[1]].oz ? esc(p[0]) : `<button type="button" class="ipl" data-ip="${i}">${esc(p[0])}</button>`}${esc(p[3])}</span>`).join(" ");      // nw: nokta tek başına alt satıra düşmesin
}
function ipucuBagla(C, c) {
  const y = $("[data-altn]", C.govde);
  $$("[data-ip]", C.govde).forEach(b => b.onclick = () => { const i = +b.dataset.ip; b.classList.add("acik"); C.bakilan.add("w:" + c.p[i][1]); y.innerHTML = ipucu(C.K, c, i); y.hidden = false; });
}
const bakinca = (C, n) => { for (const a of C.bakilan) if (a in n) n[a] = 1; return n; };
function siklar(C, x, d, yazi, son) {
  const { govde } = C;
  govde.insertAdjacentHTML("beforeend", `<div class="itici"></div><div class="siklar">${x.map((m, i) => `<button type="button" class="sik${yazi ? " yb" : ""}"${yazi ? ` lang="${C.K.kod}"` : ""} data-i="${i}"><span class="no">${i + 1}</span><span>${esc(m)}</span></button>`).join("")}</div>`);
  const B = $$(".sik", govde); let sec = -1;
  if (C.sinav) { B.forEach((b, i) => b.onclick = () => { sec = i; B.forEach((z, j) => z.setAttribute("aria-pressed", j === i)); C.hazir(true); }); return { kontrol: () => son(sec) }; }
  B.forEach((b, i) => b.onclick = () => { B.forEach((z, j) => { z.disabled = true; if (j === d) { z.classList.add("d1"); z.insertAdjacentHTML("beforeend", ikon("onay")); } else if (j === i) { z.classList.add("y1"); z.insertAdjacentHTML("beforeend", ikon("kapat")); } else z.classList.add("kapali"); }); C.cevapla(son(i)); });
  return {};
}
const TUR = {
  tanit(C) {
    const { K, s, govde } = C, w = K.k[s.k], c = s.c && K.c[s.c], ilk = w.k ? w.k.split(", ") : [w.l];
    govde.innerHTML = `<p class="yon">Yeni kelime</p><div class="kart"><div class="sesli"><div class="met">${yb(ilk[0], K.kod, "kel")}${ilk.length > 1 ? `<span class="dig" lang="${K.kod}">${esc(ilk.slice(1).join(", "))}</span>` : ""}<p class="oku">Okunuşu: ${okunusSatir(K, w.l)}</p></div>${hop(K, w.l)}</div>
      <p class="anl">${esc(w.a.join(", "))}</p>${w.not ? `<p class="soluk">${esc(w.not)}</p>` : ""}${cinsAd(w) ? `<p class="soluk">${cinsAd(w)} isim</p>` : ""}${w.s === "zamir" ? `<p class="soluk">${["dat", "acc"].map(h => { const i = DILLER[K.kod].haller.indexOf(h), s = Object.keys(w.f)[0]; return `${esc(w.tr[s][i])} <span lang="${K.kod}" style="color:var(--yazi);font-size:18px">${esc(w.f[s][i])}</span>`; }).join(", ")}</p>` : ""}
      ${c ? `<div class="orn"><div class="sesli"><div class="met">${cumleY(K, c)}<p class="soluk">${esc(c.tr[0])}</p></div>${hop(K, c.y, "sade")}</div></div>` : ""}${w.iz ? `<p class="iz">Tanıdık: ${esc(w.iz)}</p>` : ""}</div>`;
    hopBagla(C); kendiOku(C, w.l); return {};
  },
  sec(C) {
    const { K, s, govde } = C;
    if (s.tur === "hazir") {
      govde.innerHTML = `<div class="metin" style="font-size:22px">${s.soru}</div>`;
      return siklar(C, s.x, s.d, false, i => ({ dogru: i === s.d, acik: s.a, notlar: hepsi(s, i === s.d ? 3 : 1), yazilan: s.x[i], bek: s.x[s.d] }));
    }
    const w = K.k[s.k];
    if (s.tur === "bosluk") {
      const c = K.c[s.c];
      govde.innerHTML = `<p class="yon">Boşluğa hangisi gelir?</p><div class="metin yb" lang="${K.kod}">${ipucluCumle(C, c, s.i)}</div><p class="altn">${esc(c.tr[0])}</p><p class="altn" data-altn hidden></p>`;
      ipucuBagla(C, c);
      return siklar(C, s.x, s.d, true, i => ({ dogru: i === s.d, acik: `<p>${yerindeAcik(K, c, s.i)}</p>`, notlar: bakinca(C, hepsi(s, i === s.d ? 3 : 1)), oku: c.y, yazilan: s.x[i], bek: s.x[s.d] }));
    }
    const yt = s.yon === "yt", oku = yt ? s.soru : s.x[s.d];
    govde.innerHTML = `<p class="yon">${yt ? "Ne demek?" : `${dilDe(K.ad)} nasıl denir?`}</p><div class="sesli"><div class="met">${yt ? `<div class="metin yb" lang="${K.kod}">${esc(s.soru)}</div>` : `<div class="metin">${esc(s.soru)}</div>`}${s.tur === "bicim" ? `<p class="altn">${yt ? "" : yb(gorunen(w), K.kod)}</p>` : ""}</div>${yt ? hop(K, s.soru) : ""}</div>`;
    hopBagla(C); if (yt) kendiOku(C, s.soru);
    return siklar(C, s.x, s.d, !yt, i => ({ dogru: i === s.d, acik: `<p>${s.tur === "bicim" ? bicimAcik(K, w, s.e) : kelimeAcik(K, w)}</p>`, notlar: hepsi(s, i === s.d ? 3 : 1), oku: yt ? "" : oku, yazilan: s.x[i], bek: s.x[s.d] }));
  },
  esle(C) {
    const { K, s, govde } = C, hata = new Set(); let a = null, kalan = s.c.length;
    govde.innerHTML = `<p class="yon">Eşleştir</p><div class="esle">${s.c.map((c, i) => `<button type="button" class="sik yb" lang="${K.kod}" data-l="${c[2]}">${esc(c[0])}</button><button type="button" class="sik" data-r="${esc(s.sag[i])}">${esc(s.sag[i])}</button>`).join("")}</div>`;
    const B = $$(".sik", govde);
    B.forEach(b => b.onclick = () => {
      if (b.dataset.l) soyleIf(C, b.textContent);
      if (!a || !!a.dataset.l === !!b.dataset.l) { if (a) a.setAttribute("aria-pressed", "false"); a = a === b ? null : b; if (a) a.setAttribute("aria-pressed", "true"); return; }
      const [l, r] = a.dataset.l ? [a, b] : [b, a], c = s.c.find(x => x[2] === l.dataset.l); a.setAttribute("aria-pressed", "false"); a = null;
      if (c[1] === r.dataset.r) { [l, r].forEach(z => { z.classList.add("tamam"); z.disabled = true; }); titre(8); if (!--kalan) C.cevapla({ dogru: !hata.size, gecti: true, baslik: hata.size ? "Hepsi eşleşti, şunlara dikkat" : "", acik: hata.size ? s.c.filter(x => hata.has(x[2])).map(x => `<p>${kelimeAcik(K, K.k[x[2]])}</p>`).join("") : "", notlar: Object.fromEntries(s.c.map(x => ["w:" + x[2], hata.has(x[2]) ? 1 : 3])), bek: "" }); }
      else { hata.add(l.dataset.l); titre([14, 40, 14]); [l, r].forEach(z => { z.classList.remove("sars"); void z.offsetWidth; z.classList.add("sars"); setTimeout(() => z.classList.remove("sars"), 320); }); }
    });
    return {};
  },
  diz(C) {
    const { K, s, govde } = C, c = K.c[s.c], yt = s.yon === "yt", din = s.yon === "dinle", sec = [];
    govde.innerHTML = `<p class="yon">${din ? "Duyduğunu diz" : yt ? "Türkçeye çevir" : `${dilE(K.ad)} çevir`}</p>${din ? `<button type="button" class="hop buyuk" data-oku="${esc(c.y)}" aria-label="Yeniden dinle">${ikon("ses")}</button>` : yt ? `<div class="sesli"><div class="met"><div class="metin yb" lang="${K.kod}">${ipucluCumle(C, c)}</div></div>${hop(K, c.y)}</div><p class="altn" data-altn hidden></p>` : `<div class="metin">${esc(c.tr[0])}</div>`}
      <div class="satirlar" aria-label="Cevabın"></div><div class="itici"></div><div class="taslar">${s.tas.map((m, i) => `<button type="button" class="tk${yt ? "" : " yb"}"${yt ? "" : ` lang="${K.kod}"`} data-i="${i}">${esc(m)}</button>`).join("")}</div>`;
    hopBagla(C); if (yt) ipucuBagla(C, c); if (yt) kendiOku(C, c.y); if (din) setTimeout(() => govde.isConnected && soyle(c.y, K.kod), 250);
    const ust = $(".satirlar", govde), A = $$(".taslar .tk", govde);
    const ciz = () => { ust.innerHTML = sec.map((i, n) => `<button type="button" class="tk${yt ? "" : " yb"}"${yt ? "" : ` lang="${K.kod}"`} data-n="${n}">${esc(s.tas[i])}</button>`).join(""); A.forEach((b, i) => b.classList.toggle("bosy", sec.includes(i))); C.hazir(sec.length > 0); $$(".tk", ust).forEach(b => b.onclick = () => { if (bit) return; sec.splice(+b.dataset.n, 1); ciz(); }); };
    let bit = false;
    A.forEach((b, i) => b.onclick = () => { if (bit) return; sec.push(i); titre(6); if (!yt) soyleIf(C, s.tas[i], true); ciz(); });
    return { kontrol: () => { bit = true; const m = sec.map(i => s.tas[i]); return yt ? turkceSonuc(C, c, m) : hedefSonuc(C, c, m, false); }, isaretle: r => $$(".tk", ust).forEach(b => b.classList.add(r.dogru || !r.fazla.includes(sade(b.textContent, yt ? "tr" : K.kod)) ? "d1" : "y1")) };
  },
  yaz(C) {
    const { K, s, govde } = C, c = s.c && K.c[s.c], w = s.k && K.k[s.k], L = DILLER[K.kod].tuslar, cumle = s.tur === "cumle";
    govde.innerHTML = `<p class="yon">${K.ad} yaz</p><div class="metin">${esc(cumle ? c.tr[0] : s.soru)}</div>${s.tur === "bicim" ? `<p class="altn">${yb(gorunen(w), K.kod)}</p>` : ""}
      <form><input class="giris yb" id="cevap" lang="${K.kod}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Cevabın"></form>${L.length ? `<div class="tus">${L.map(t => `<button type="button" tabindex="-1">${t}</button>`).join("")}</div>` : ""}<div class="itici"></div>`;
    const g = $("#cevap", govde); g.oninput = () => C.hazir(g.value.trim().length > 0);
    $("form", govde).onsubmit = e => { e.preventDefault(); C.bas(); };                 // telefon klavyesinin "bitti" tuşu
    $$(".tus button", govde).forEach(b => { b.onpointerdown = e => e.preventDefault(); b.onclick = () => { const [a, z] = [g.selectionStart, g.selectionEnd]; g.setRangeText(b.textContent, a, z, "end"); g.oninput(); }; });
    return {
      odak: () => setTimeout(() => g.isConnected && g.focus({ preventScroll: true }), 60),
      isaretle: () => { g.readOnly = true; g.blur(); },
      kontrol: () => {
        const m = g.value.trim();
        if (cumle) return hedefSonuc(C, c, m, true);
        const r = s.kabul.map(b => denetleBicim(m, b, K.kod, C.bilinen)).find(r => r.dogru);
        return { dogru: !!r, baslik: r && r.kaymalar.length ? "Doğru, yazımına bak" : "", acik: `<p>${s.tur === "bicim" ? bicimAcik(K, w, s.e) : kelimeAcik(K, w)}</p>`, notlar: hepsi(s, r ? (r.kaymalar.length ? 2 : 3) : 1), oku: s.cevap, yazilan: m, bek: s.cevap };
      },
    };
  },
  cekim(C) {
    const { K, s, govde } = C, w = K.k[s.k], fiil = w.t === "f", koy = {}; let bit = false;
    const goz = e => { const i = s.bos.indexOf(e); return i < 0 ? `<span lang="${K.kod}">${duz(bicim(K, w, e))}</span>` : `<button type="button" class="tk yb" lang="${K.kod}" data-e="${e}" style="min-width:112px">&nbsp;</button>`; };
    const D2 = DILLER[K.kod];
    govde.innerHTML = `<p class="yon">Tabloyu tamamla</p><div class="metin yb" lang="${K.kod}">${esc(fiil ? w.k.split(", ").slice(0, 2).join(", ") : w.l)}</div><p class="altn" style="margin-top:0">${esc(w.a[0])}${fiil ? `, ${D2.zaman[s.goz[0].split(".")[0]][1]}` : ""}</p>
      <div class="nots" style="padding:0"><div class="kay cekt"><table>${fiil ? s.goz.map(e => `<tr><th>${KISI[e.split(".")[1]]}</th><td>${goz(e)}</td></tr>`).join("") : `<tr><td></td><th>tekil</th><th>çoğul</th></tr>` + [...new Set(s.goz.map(e => e.split(".")[0]))].map(h => `<tr><th>${halAd(K.kod, h)[0]}<small>${halAd(K.kod, h)[1]}</small></th><td>${goz(h + ".s")}</td><td>${goz(h + ".p")}</td></tr>`).join("")}</table></div></div>
      <div class="itici"></div><div class="taslar">${s.tas.map((m, i) => `<button type="button" class="tk yb" lang="${K.kod}" data-i="${i}">${esc(m)}</button>`).join("")}</div>`;
    if (!fiil) $$("[data-e]", govde).forEach(b => b.style.minWidth = "78px");
    const G2 = $$("[data-e]", govde), A = $$(".taslar .tk", govde);
    let sira = 0;
    const ciz = () => { G2.forEach((b, i) => { const t = koy[b.dataset.e]; b.innerHTML = t === undefined ? "&nbsp;" : esc(s.tas[t]); b.setAttribute("aria-pressed", i === sira && !bit); b.style.borderColor = i === sira && !bit ? "var(--sari)" : ""; }); A.forEach((b, i) => b.classList.toggle("bosy", Object.values(koy).includes(i))); C.hazir(Object.keys(koy).length === s.bos.length); };
    const ilkBos = () => { const i = G2.findIndex(b => koy[b.dataset.e] === undefined); return i < 0 ? -1 : i; };
    G2.forEach((b, i) => b.onclick = () => { if (bit) return; delete koy[b.dataset.e]; sira = i; ciz(); });
    A.forEach((b, i) => b.onclick = () => { if (bit) return; if (sira < 0 || koy[G2[sira].dataset.e] !== undefined) sira = ilkBos(); if (sira < 0) return; koy[G2[sira].dataset.e] = i; titre(6); sira = ilkBos(); ciz(); });
    queueMicrotask(ciz);
    return {
      kontrol: () => {
        bit = true; const y = s.bos.filter(e => s.tas[koy[e]] !== duz(bicim(K, w, e)));
        return { dogru: !y.length, y, acik: y.length ? y.slice(0, 2).map(e => `<p>${bicimAcik(K, w, e)}</p>`).join("") : "", notlar: hepsi(s, !y.length ? 3 : y.length > 1 ? 1 : 2), yazilan: s.bos.map(e => s.tas[koy[e]]).join(", "), bek: s.bos.map(e => duz(bicim(K, w, e))).join(", ") };
      },
      isaretle: r => G2.forEach(b => { const y = r.y.includes(b.dataset.e); b.classList.add(y ? "y1" : "d1"); b.style.borderColor = ""; if (y) b.textContent = duz(bicim(K, w, b.dataset.e)); }),
    };
  },
  vurgu(C) {
    const { K, s, govde } = C;
    govde.innerHTML = `<p class="yon">Vurgu hangi hecede?</p><div class="hec">${s.h.map((h, i) => `<button type="button" lang="${K.kod}" data-i="${i}">${esc(h)}</button>`).join("")}</div><p class="altn" style="text-align:center">${esc(s.a || "")}</p>`;
    const B = $$(".hec button", govde), son = i => ({ dogru: i === s.d, acik: `<p>${vurguAcik(s.m)}</p>`, notlar: hepsi(s, i === s.d ? 3 : 1), oku: s.m, yazilan: s.h[i], bek: s.h[s.d] });
    let sec = -1;
    B.forEach((b, i) => b.onclick = () => { if (C.sinav) { sec = i; B.forEach((z, j) => z.classList.toggle("d1", j === i)); return C.hazir(true); } B.forEach((z, j) => { z.disabled = true; if (j === s.d) z.classList.add("d1"); else if (j === i) z.classList.add("y1"); }); C.cevapla(son(i)); });
    return C.sinav ? { kontrol: () => son(sec) } : {};
  },
};
const soyleIf = (C, m, kisa) => { if (C.sesli() && !C.sinav && kendiliginden(C.K.kod) && !(kisa && m.length < 2)) soyle(m, C.K.kod); };

function turkceSonuc(C, c, m) {
  const { K, s } = C, r = denetleTurkce(m, c.tr);
  if (r.sira) return { dogru: false, fazla: [], baslik: "Kelimeler doğru, sıra değil", acik: `<p>${esc(c.tr[0])}</p>`, notlar: {}, serbest: true, yazilan: m.join(" "), bek: c.tr[0] };
  const notlar = bakinca(C, hepsi(s, r.dogru ? 3 : 2)), dogrular = new Set(c.tr.flatMap(t => kelimeler(t, "tr")));
  return { fazla: m.map(x => sade(x, "tr")).filter(x => !dogrular.has(x)), dogru: r.dogru, acik: r.dogru ? (r.tr > 0 ? `<p>Şu da olur: ${esc(c.tr[0])}</p>` : "") : `<p>${esc(c.tr[0])}</p>`, notlar, serbest: true, yazilan: m.join(" "), bek: c.tr[0] };
}
function hedefSonuc(C, c, m, yazili) {
  const { K, s } = C, r = denetleHedef(m, c, K.kod, { serbest: DILLER[K.kod].serbest, bilinen: C.bilinen, yazili });
  const n = hepsi(s, 3), yazilan = Array.isArray(m) ? m.join(" ") : m;
  if (r.dogru) {
    if (r.baska) return { dogru: true, baslik: "", acik: `<p>Bu da olur. Cümlenin kendisi: ${cumleY(K, c)}</p>`, notlar: n, oku: c.y, yazilan, bek: c.y };
    const ek = r.kaymalar.length ? `<p>Yazımı: ${r.kaymalar.map(x => yb(x, K.kod)).join(", ")}</p>` : r.baskaSira ? `<p>Sıra serbest, bu da olur. Alışılmışı: ${cumleY(K, c)}</p>` : "";
    return { dogru: true, baslik: r.kaymalar.length ? "Doğru, yazımına bak" : "", acik: ek || (s.yon === "dinle" ? `<p>${esc(c.tr[0])}</p>` : ""), notlar: n, oku: s.yon === "dinle" ? "" : c.y, yazilan, bek: c.y };
  }
  if (r.sira) return { dogru: false, fazla: [], baslik: "Kelimeler doğru, sıra değil", acik: `<p>${cumleY(K, c)}</p>`, notlar: {}, oku: c.y, yazilan, bek: c.y };
  // eksik kelimenin başka bir biçimi yazıldıysa kelimeyi biliyor, eki karıştırıyor
  const ekH = new Set();
  for (const i of r.eksik) {
    const [, id, e] = c.p[i], nk = noktaBul(K, K.k[id], e);
    if (r.fazla.some(f => C.sahip[f] && C.sahip[f].has(id))) { ekH.add(i); if (nk) n["g:" + nk] = 1; } else if ("w:" + id in n) n["w:" + id] = 1;
  }
  return { dogru: false, fazla: r.fazla, acik: `<p>${cumleY(K, c, r.eksik)}</p>${s.yon === "dinle" ? `<p>${esc(c.tr[0])}</p>` : ""}${nedenler(K, c, r.eksik, ekH)}`, notlar: n, oku: c.y, yazilan, bek: c.y };
}

// ---------- sonuç ----------
function sonucEkrani(kap, { v, K, O, oran, puan, gecti, once }) {
  const sinav = v.tur === "sinav", a = v.id && adimBul(v.id), son = a && gecti ? sonraki(v.id) : null, h = ayar("hedef"), dk = Math.max(1, Math.round(O.sure / 60));
  const yeni = v.tur === "ders" && O.kuyruk.filter(q => q.s.t === "tanit").map(q => K.k[q.s.k]);
  const u = a && a.u, vardi = sinav && gecti && u && u.durak;
  const b = sinav ? (gecti ? (vardi ? `${u.durak}, ${u.mil}. mil` : "Ünite bitti") : "Bu sefer olmadı") : v.tur === "ders" ? "Ders bitti" : v.tur === "metin" ? "Okuma bitti" : v.tur === "serbest" ? "Alıştırma bitti" : "Tekrar bitti";
  const p = sinav ? (gecti ? (vardi && u.bilgi ? u.bilgi : "Yolun devamı açıldı.") : `Yüzde 80 gerekiyordu. Aşağıdakilere bakıp yeniden girebilirsin.`) : once < h && once + puan >= h ? "Bugünkü hedefini doldurdun." : oran === 100 ? "Hiç yanlışın yok." : O.yanlis.length ? "Yanlışların tekrar listene girdi." : "";
  kap.innerHTML = `<div class="sonuc"><h1>${esc(b)}</h1>${v.son || p ? `<p>${v.son || esc(p)}</p>` : ""}
    <div class="sayilar"><div><b>${O.dogru}/${O.toplam}</b><span>${sinav ? "doğru" : "ilk denemede doğru"}</span></div><div><b>+${puan}</b><span>puan</span></div><div><b>${dk}</b><span>dakika</span></div></div>
    ${yeni && yeni.length ? `<h2 style="font-size:18px;margin-bottom:10px">Yeni kelimelerin</h2><div class="dizi">${yeni.map(w => `<span class="tk yb" lang="${K.kod}">${esc(w.l)}</span>`).join("")}</div>` : ""}
    ${O.yanlis.length ? `<h2 style="font-size:18px;margin:26px 0 2px">${sinav ? "Yanlışların" : "Bir daha bak"}</h2><ul class="yanl">${O.yanlis.slice(0, sinav ? 30 : 6).map(({ s, r }) => yanlisSatir(K, s, r)).join("")}</ul>` : ""}
    <div class="sira" style="margin-top:28px">${son ? `<button type="button" class="d ana" data-son style="flex:1">${esc(son.tur === "sinav" ? "Sınava gir" : son.tur === "metin" ? "Okumaya geç" : son.u !== u ? "Sıradaki ünite" : "Sıradaki ders")}</button>` : ""}${sinav && !gecti ? `<button type="button" class="d ana" data-yine style="flex:1">Yeniden gir</button>` : ""}<button type="button" class="d${son || (sinav && !gecti) ? "" : " ana"}" data-yol style="flex:1">${v.tur === "ders" || sinav ? "Yola dön" : "Bitir"}</button></div></div>`;
  kap.scrollTop = 0;
  $("[data-yol]", kap).onclick = () => v.tur === "ders" || sinav ? basa() : geri();
  const s = $("[data-son]", kap); if (s) s.onclick = () => degistir(...adimHedef(son));
  const y = $("[data-yine]", kap); if (y) y.onclick = () => degistir("ders", { ...v, tohum: null });
  (s || y || $("[data-yol]", kap)).focus({ preventScroll: true });
}
function yanlisSatir(K, s, r) {
  const soru = s.t === "vurgu" ? yb(s.m, K.kod) : s.tur === "hazir" ? s.soru : s.t === "cekim" ? `${yb(gorunen(K.k[s.k]), K.kod)} tablosu` : s.t === "esle" ? "Eşleştirme" : s.c ? (s.yon === "yt" ? cumleY(K, K.c[s.c]) : esc(K.c[s.c].tr[0])) : s.yon === "yt" ? yb(s.soru, K.kod) : esc(s.soru);
  const hedefte = s.t !== "vurgu" && s.tur !== "hazir" && s.yon !== "yt";
  return `<li><div>${soru}</div>${s.t === "esle" ? r.acik : `<p>${r.yazilan ? `Senin: ${hedefte ? yb(r.yazilan, K.kod) : esc(r.yazilan)}` : ""}</p><p class="dg">${hedefte ? yb(r.bek, K.kod) : esc(r.bek)}</p>`}</li>`;
}
