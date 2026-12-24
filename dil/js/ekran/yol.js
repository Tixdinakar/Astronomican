// Yol: Roma yolu gibi döşenen ders sırası. Her biten adım kendi taşlarını yerine oturtur; ünite sınavı bir mil taşıdır.
import { $, $$, esc, ikon, pencere, roma, azHareket, tarihYaz, den, ye } from "../yardim.js";
import { G, adimlar, siradaki, bitti, uniteBitti, adimBul, oncekiDurak } from "../durum.js";
import { P, D, YARIM, ayar, ayarla, bugun, vadesiGelen } from "../depo.js";
import { gunToplam, seri, sinavda } from "../cekirdek/puan.js";
import { gunTarih } from "../cekirdek/tekrar.js";
import { dose, bordur } from "../tas.js";
import { git, sekme } from "../yon.js";
import { dilSec } from "./dil.js";

let acikUnite = 0, gecmisAcik = false, yeniBiten = null;     // acikUnite: elle açılan ünite (sıradaki zaten açık). gecmisAcik: geçilen üniteler tek satır yerine tek tek
/** Ders ekranı bitince çağırır: dönüşte bu adımın taşları yerine oturur. */
export const taslariOturt = id => { yeniBiten = id; };
export const adimHedef = a => a.tur === "not" ? ["not", { no: a.u.no }] : a.tur === "metin" ? ["metin", { id: a.id, no: a.u.no }] : ["ders", { tur: a.tur, id: a.id, no: a.u.no }];
export const adimaGit = a => git(...adimHedef(a));

const halka = (x, h) => { const c = 2 * Math.PI * 12, o = Math.min(1, x / h); return `<svg class="halka" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="12"/><circle class="dolu" cx="15" cy="15" r="12" stroke-dasharray="${c * o} ${c}"${o ? "" : ' style="stroke:none"'}/></svg>`; };
const milTasi = mil => { const m = roma(mil); return `<svg viewBox="0 0 74 112" aria-hidden="true"><path class="golge" d="M58 104V36c0-6 6-9 10-4v72z"/><path class="sutun" d="M13 98V34a24 24 0 0 1 48 0v64z"/><path class="sutun" d="M7 97h60v12H7z"/><path class="bant" d="M13 78h48v9H13z"/><text x="37" y="38" style="font-size:12px">M·P</text><text x="37" y="60"${m.length > 4 ? ' textLength="40" lengthAdjust="spacingAndGlyphs"' : ""}>${m}</text></svg>`; };

export function yolEkrani(kap) {
  const K = G.K, sir = siradaki(), g = gunToplam(P, bugun()), h = ayar("hedef"), vad = vadesiGelen(), sm = sinavda(P, bugun());
  const simdiU = sir ? sir.u : null;
  kap.innerHTML = `<div class="yolsay"><div>
    <header class="bas">
      <div class="ust">
        <button type="button" class="dil" data-dil aria-haspopup="dialog">${esc(K.ad)}${ikon("asagi")}</button>
        <button type="button" data-ben aria-label="Seri ${seri(P, bugun())} gün">${ikon("alev")}${seri(P, bugun())}</button>
        <button type="button" data-ben aria-label="Bugün ${g.x} puan, hedef ${h}">${halka(g.x, h)}${g.x}</button>
      </div>
      ${bastaNe(sir, vad, sm)}
    </header>
    <div class="yolkap">${K.bolum.map((b, i) => bolumHTML(b, i, sir)).join("")}</div>
  </div><aside class="yan">${yanHTML(simdiU, g, h)}</aside></div>`;
  $$("[data-ben]", kap).forEach(b => b.onclick = () => sekme("ben"));
  $("[data-dil]", kap).onclick = dilSec;
  const bas = $("[data-basla]", kap); if (bas) bas.onclick = () => adimaGit(sir);
  $$("[data-tekrar]", kap).forEach(b => b.onclick = () => git("ders", { tur: "tekrar" }));
  const sk = $("[data-sinavkapat]", kap); if (sk) sk.onclick = () => { const b = bugun(); ayarla("sinavlar", ayar("sinavlar").map(([a, z]) => b >= a && b <= z ? [a, b - 1] : [a, z]).filter(([a, z]) => z >= a)); yeniden(); };
  $$("[data-adim]", kap).forEach(b => b.onclick = () => adimSec(adimBul(b.dataset.adim), sir));
  const e = kap.parentElement;
  const yeniden = () => { const y = e.scrollTop; izle.disconnect(); kap.replaceChildren(); kapat = yolEkrani(kap); e.scrollTop = y; };
  $$("[data-kat]", kap).forEach(b => b.onclick = () => { acikUnite = acikUnite === +b.dataset.kat ? 0 : +b.dataset.kat; yeniden(); });
  $$("[data-gecmis]", kap).forEach(b => b.onclick = () => { gecmisAcik = !gecmisAcik; if (!gecmisAcik) acikUnite = 0; yeniden(); });
  $$("[data-atla]", kap).forEach(b => b.onclick = () => atla(K.acik.find(u => u.no === +b.dataset.atla)));
  const ciz = () => doseCiz($(".yolkap", kap));
  ciz();
  const biten = yeniBiten && $(`[data-adim="${yeniBiten}"]`, kap);
  if (biten && e) {                                   // taşların oturduğu yer ekranda olsun
    const r = biten.getBoundingClientRect(), k = e.getBoundingClientRect();
    if (r.bottom > k.bottom - 100) e.scrollTop += r.top - k.top - k.height * .42;
    kap.dataset.yer = 1;
  }
  let en = kap.clientWidth;
  const izle = new ResizeObserver(() => { if (kap.isConnected && kap.clientWidth !== en) { en = kap.clientWidth; yeniBiten = null; ciz(); } });
  izle.observe(kap);
  if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(() => kap.isConnected && ciz());
  yeniBiten = null;
  let kapat = () => izle.disconnect();
  return () => kapat();
}

const yarim = a => a && YARIM && YARIM.id === a.id && YARIM.h === a.u.h;
function bastaNe(sir, vad, sm) {
  if (sm) {
    const son = ayar("sinavlar").find(([a, z]) => bugun() >= a && bugun() <= z)[1];
    return `<h1>Sınav modu açık</h1><p>${tarihYaz(gunTarih(son))} akşamına kadar seri sayılmaz, bozulmaz da. Vaktin olursa kısa bir tekrar yeter.</p>
      <div class="sira">${vad ? `<button type="button" class="d sari" data-tekrar>Kısa tekrar</button>` : ""}<button type="button" class="d ikinci" data-sinavkapat>Sınav modunu bitir</button></div>`;
  }
  const tek = (sinif, yazi) => `<button type="button" class="d ${sinif}" data-tekrar>${yazi} <span class="say">${vad}</span></button>`;
  if (!sir) return `<h1>Hazır üniteler bitti</h1><p>Yeni ünite gelene kadar tekrarlarını sürdür.</p>${vad ? tek("sari", "Tekrar et") : ""}`;
  return `<h1>${esc(sir.tur === "not" || sir.tur === "sinav" ? sir.u.ad : sir.ad)}</h1><p>${esc(sir.tur === "not" ? `${roma(sir.u.no)}. ünite, önce kısa not` : sir.tur === "sinav" ? `${roma(sir.u.no)}. ünitenin sınavı` : `${roma(sir.u.no)}. ünite, ${sir.u.ad.toLocaleLowerCase("tr")}`)}</p>
    <div class="sira"><button type="button" class="d sari" data-basla>${yarim(sir) ? `Devam et, ${YARIM.kalan} soru kaldı` : esc(sir.cta)}</button>${vad ? tek("ikinci", "Tekrar et") : ""}</div>`;
}

function bolumHTML(b, i, sir) {
  const acik = b.unite.filter(u => u.id), taslak = b.unite.filter(u => !u.id);
  if (!acik.length) return i ? `<div class="sat taslak" data-d="0"><h2>${esc(b.ad)}</h2><p>${esc(b.ac)}</p><ul>${b.unite.map(u => `<li>${roma(u.no)}. ${esc(u.ad)}</li>`).join("")}</ul></div>` : "";
  // baştan beri geçilen üniteler tek satırda toplanır: sıradaki ünite hep üstte görünsün
  let n = 0; while (n < acik.length && uniteBitti(acik[n])) n++;
  const son = n && acik[n - 1], hedef = b.unite.at(-1), topla = sir && n > 1 && !gecmisAcik;
  const ac = son && son.mil && hedef.mil > son.mil ? `${son.mil} mil geride, ${ye(hedef.durak)} ${hedef.mil - son.mil} mil var.` : b.ac;
  return `<div class="sat bolum" data-d="${i ? 0 : 1}"><h2>${esc(b.ad)}</h2><p>${esc(ac)}</p>${sir && n > 1 && gecmisAcik ? `<button type="button" class="ln" data-gecmis>Geçtiklerini topla</button>` : ""}</div>`
    + (topla ? `<section class="unite"><button type="button" class="sat kat" data-gecmis data-d="1" aria-expanded="false"><span class="yer"></span><span class="met"><span class="g"><b class="ub">${roma(acik[0].no)}–${roma(son.no)}. üniteler</b><small>${son.durak ? `${esc(den(b.bas))} ${esc(ye(son.durak))}` : "Geçtin"}</small></span>${ikon("asagi")}</span></button></section>` : "")
    + acik.slice(topla ? n : 0).map(u => uniteHTML(u, sir)).join("")
    + (taslak.length ? `<div class="sat taslak" data-d="0"><h2>Sırada bekleyenler</h2><p>Bu üniteler henüz yazılmadı.</p><ul>${taslak.map(u => `<li><b>${roma(u.no)}. ${esc(u.ad)}</b>${u.durak ? `<br>${esc(u.durak)}, ${u.mil}. mil` : ""}</li>`).join("")}</ul></div>` : "");
}
function uniteHTML(u, sir) {
  const bit = uniteBitti(u), simdi = sir && sir.u === u, acik = simdi || acikUnite === u.no;
  const once = G.K.acik.filter(x => x.no < u.no).every(uniteBitti);
  if (!acik) return `<section class="unite"><button type="button" class="sat kat" data-kat="${u.no}" data-d="${bit ? 1 : 0}" aria-expanded="false"><span class="yer"></span><span class="met"><span class="g"><b class="ub">${roma(u.no)}. ${esc(u.ad)}</b><small>${esc(u.durak || "")}${u.mil ? `, ${u.mil}. mil` : ""}</small></span>${ikon("asagi")}</span></button></section>`;
  const ekle = !simdi ? `<button type="button" class="ln" data-kat="${u.no}">Kapat</button>` : "", gec = !bit && !(simdi && adimlar(u).some(a => bitti(a.id))) ? `<button type="button" class="ln" data-atla="${u.no}">Biliyorsan sınavla geç</button>` : "";
  return `<section class="unite">
    <div class="sat ubas" data-d="${once ? 1 : 0}"><span class="yer"></span><div class="met"><h2>${roma(u.no)}. ${esc(u.ad)}</h2><p>${u.durak ? `${esc(den(oncekiDurak(u)))} ${esc(ye(u.durak))}` : ""}. ${[gec, ekle].filter(Boolean).join(" ")}</p></div></div>
    ${adimlar(u).map((a, i) => {
      const d = bitti(a.id) || bit, s = sir && sir.id === a.id, sinif = (d ? " bitti" : s ? " simdi" : "") + (a.tur === "sinav" ? " mil" : "");
      const alt = a.tur === "sinav" && u.durak ? (d ? `${u.durak}, ${u.mil}. mil. ${u.bilgi || ""}` : `${u.durak} mil taşı. ${a.alt}.`) : a.alt;
      return `<button type="button" class="sat${sinif}" data-adim="${a.id}" data-d="${d ? 1 : 0}" data-t="${a.tur === "sinav" ? "" : i % 2 ? 13 : -13}"${s ? ' data-s="1" aria-current="step"' : ""} style="--kay:${i % 2 ? 5 : -21}px">
        <span class="yer">${a.tur === "sinav" ? milTasi(u.mil || u.no) : ikon(d && a.tur === "ders" ? "onay" : a.simge)}</span>
        <span class="met"><b>${esc(a.ad)}</b><small>${esc(alt)}</small></span></button>`;
    }).join("")}</section>`;
}
/** Yolun tamamını tek parça döşer; taşlar satırların ekrandaki gerçek yerine göre dizilir. */
function doseCiz(kutu) {
  const ust = kutu.getBoundingClientRect().top, sat = $$(".sat", kutu), en = parseFloat(getComputedStyle(kutu).getPropertyValue("--yol")) || 138, yolEn = en - 15, boy = kutu.offsetHeight;
  const bant = sat.map(s => { const r = s.getBoundingClientRect(); return [r.top - ust, r.bottom - ust]; });
  bant.at(-1)[1] = boy + 1;
  const dugum = sat.map((s, i) => s.dataset.t ? { x: yolEn / 2 - 0.5 + +s.dataset.t * en / 138, y: (bant[i][0] + bant[i][1]) / 2, r: 38 * Math.min(1.15, en / 138), i } : null).filter(Boolean);
  sat.forEach((s, i) => s.dataset.t && s.style.setProperty("--kay", `${yolEn / 2 - 0.5 + +s.dataset.t * en / 138 - en / 2}px`));
  const H = dose({ en: yolEn, boy, dugum, bant, tohum: G.K.kod }), B = bordur(boy, bant, G.K.kod);
  const d = i => sat[i].dataset.d === "1", s = i => sat[i].dataset.s === "1";
  const yeni = i => yeniBiten && sat[i].dataset.adim === yeniBiten && !azHareket();
  const gec = (i, x, y) => yeni(i) ? ` style="--g:${(Math.hypot(x - yolEn / 2, y - (bant[i][0] + bant[i][1]) / 2) / 260).toFixed(2)}s"` : "";
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", en); svg.setAttribute("height", boy); svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = `<rect class="zem" x="-40" width="${en + 40}" height="${boy}"/>`
    + H.map(h => `<path class="tas ${h.b && s(h.i) ? "sari" : d(h.i) ? "t" + h.t + (yeni(h.i) ? " yeni" : "") : "bos" + (h.b ? " b" : "")}" d="${h.d}"${gec(h.i, h.x, h.y)}/>`).join("")
    + B.map(b => `<rect class="brd ${d(b.i) ? (yeni(b.i) ? "yeni" : "") : "bos"}" x="${yolEn + 2.5}" y="${b.y.toFixed(1)}" width="${b.en.toFixed(1)}" height="${b.h.toFixed(1)}" rx="3"/>`).join("");
  const es = $(":scope > svg", kutu); es ? es.replaceWith(svg) : kutu.prepend(svg);
}

async function adimSec(a, sir) {
  if (!a) return;
  if ((sir && a.id === sir.id) || a.tur === "not" || (a.tur === "metin" && bitti(a.id))) return adimaGit(a);
  const d = D().ders[a.id], bit = bitti(a.id);
  const w = pencere(`<h2>${esc(a.ad)}</h2><p>${bit ? `En iyi sonucun yüzde ${d.b}. ${d.n > 1 ? `${d.n} kez bitirdin.` : ""}` : a.tur === "sinav" ? "Dersleri bitirmeden de girebilirsin; geçersen ünite tamamlanır." : `Sırada “${esc(sir ? sir.ad : "")}” var. Bunu yine de açabilirsin.`}</p><button type="button" class="d ana genis" data-git>${yarim(a) ? "Kaldığın yerden devam et" : bit ? (a.tur === "sinav" ? "Yeniden gir" : "Yeniden çöz") : esc(a.cta)}</button>`, { ad: a.ad });
  $("[data-git]", w.el).onclick = async () => { await w.kapat(); adimaGit(a); };
}
function atla(u) {
  const w = pencere(`<h2>${roma(u.no)}. ünite sınavı</h2><p>${esc(u.ad)}. Yüzde 80 alırsan ünite bitmiş sayılır, kelimeleri de tekrar listene girer. Geçemezsen bir şey kaybetmezsin.</p><button type="button" class="d ana genis" data-git>Sınava gir</button>`, { ad: "Sınavla geç" });
  $("[data-git]", w.el).onclick = async () => { await w.kapat(); git("ders", { tur: "sinav", id: u.id + "-s", no: u.no }); };
}
function yanHTML(u, g, h) {
  return `<section><h2>Bugün</h2><p class="soluk">${g.x} puan, hedefin ${h}. ${g.s >= 60 ? `${Math.round(g.s / 60)} dakika çalıştın.` : ""}</p></section>`
    + (u ? `<section><h2>Bu ünite</h2><p class="soluk">${esc(u.ad)}</p>${u.nk ? `<p class="soluk">${u.nk} yeni kelime, ${u.nc} cümle</p>` : ""}</section>` : "")
    + (u && u.bilgi ? `<section><h2>${esc(u.durak)}</h2><p class="soluk">${esc(u.bilgi)}</p></section>` : "");
}
