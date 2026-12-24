// Okuma: kısa metinler. Her kelimeye dokununca karşılığı ve biçimi çıkar.
import { $, $$, esc, ikon, yb } from "../yardim.js";
import { G, bitti, uniteBitti, siradaki } from "../durum.js";
import { D, ogeIsle } from "../depo.js";
import { uniteyeKadar } from "../kurs.js";
import { hazirSoru } from "../cekirdek/alistirma.js";
import { rasgele } from "../cekirdek/rasgele.js";
import { ipucu } from "../aciklama.js";
import { sesVar, soyle, sus } from "../ses.js";
import { git, geri, degistir } from "../yon.js";
import { kelimeAc } from "./sozluk.js";

export function okumaEkrani(kap) {
  const K = G.K, L = K.acik.filter(u => u.metin), s = siradaki(), simdi = s ? s.u.no : 99;
  kap.innerHTML = `<div class="sayfa"><h1>Okuma</h1><p class="soluk">Öğrendiğin kelimelerle yazılmış kısa metinler. Bilmediğin kelimeye dokun.</p>
    <ul class="liste" style="margin-top:18px">${L.map(u => `<li><button type="button" data-m="${u.metin.id}" data-no="${u.no}"><span class="g"><span class="yb" style="font-size:25px;font-weight:650;line-height:1.2;display:block">${esc(u.metin.ad)}</span><small>${esc(u.metin.alt)}. ${u.no > simdi ? `${u.no}. ünitenin kelimeleriyle; sırası gelmedi ama açabilirsin.` : bitti(u.metin.id) ? "Okudun." : "Hazır."}</small></span>${ikon(bitti(u.metin.id) ? "onay" : "ileri")}</button></li>`).join("")}</ul>
    <p class="soluk" style="margin-top:22px">Yeni ünitelerle yeni metinler gelir. Hedef, Horatius'un bu yolu anlattığı şiiri kendin okuyabilmen.</p></div>`;
  $$("[data-m]", kap).forEach(b => b.onclick = () => git("metin", { id: b.dataset.m, no: +b.dataset.no }));
}

export async function metinEkrani(kap, v) {
  const K = G.K;
  try { await uniteyeKadar(K, v.no); } catch (e) { kap.innerHTML = `<div class="sayfa"><p class="bosluk">Metin inmedi. İnternet gelince yeniden dene.</p></div>`; return; }
  if (!kap.isConnected) return;
  const m = K.m[v.id], ses = sesVar(K.kod), bakilan = new Set();
  kap.innerHTML = `<div class="bar"><button type="button" class="kd" data-geri aria-label="Geri">${ikon("geri")}</button><h1>${esc(m.alt)}</h1></div>
    <article class="okm"><h1 lang="${K.kod}">${esc(m.ad)}</h1><p class="gir">${m.giris}</p>
    ${m.cumle.map((c, i) => `<div class="okc"><div class="c" lang="${K.kod}">${c.p.map((p, j) => `<span class="nw"><button type="button" data-c="${i}" data-p="${j}">${esc(p[0])}</button>${esc(p[3])}</span>`).join(" ")}<div class="tr" lang="tr" hidden>${esc(c.tr[0])}</div></div>${ses ? `<button type="button" class="hop sade" data-oku="${i}" aria-label="Cümleyi dinle">${ikon("ses")}</button>` : ""}</div>`).join("")}
    <div class="sira" style="margin:22px 0 0"><button type="button" class="d" data-tr aria-pressed="false">Türkçesini göster</button><button type="button" class="d ana" data-soru style="flex:1">${m.soru.length} soruya geç</button></div></article>
    <div class="dalt" data-serit hidden style="position:sticky;bottom:0"><div></div></div>`;
  $("[data-geri]", kap).onclick = geri;
  const serit = $("[data-serit]", kap), ic = $("div", serit);
  $$(".okc .c button", kap).forEach(b => b.onclick = () => {
    const c = m.cumle[+b.dataset.c], i = +b.dataset.p, p = c.p[i], w = K.k[p[1]];
    $$(".okc .sec", kap).forEach(x => x.classList.remove("sec")); b.classList.add("sec"); if (!w.oz) bakilan.add("w:" + w.id);
    serit.hidden = false; ic.innerHTML = `<div style="display:flex;align-items:center;gap:10px"><p style="flex:1;font-size:17px">${ipucu(K, c, i)}</p>${ses ? `<button type="button" class="kd" data-s aria-label="Dinle">${ikon("ses")}</button>` : ""}${w.oz ? "" : `<button type="button" class="kd" data-k aria-label="Sözlükte aç">${ikon("sozluk")}</button>`}</div>`;
    const s = $("[data-s]", ic), k = $("[data-k]", ic); if (s) s.onclick = () => soyle(p[0], K.kod); if (k) k.onclick = () => kelimeAc(w.id);
  });
  $$("[data-oku]", kap).forEach(b => b.onclick = () => soyle(m.cumle[+b.dataset.oku].y, K.kod));
  const t = $("[data-tr]", kap); t.onclick = () => { const a = t.getAttribute("aria-pressed") !== "true"; t.setAttribute("aria-pressed", a); t.textContent = a ? "Türkçesini gizle" : "Türkçesini göster"; $$(".tr", kap).forEach(x => x.hidden = !a); };
  $("[data-soru]", kap).onclick = () => {
    const og = D().og, n = {}; for (const a of bakilan) if (og[a]) n[a] = 2; if (Object.keys(n).length) ogeIsle(n);
    const r = rasgele(v.id + Date.now()); degistir("ders", { tur: "metin", id: v.id, no: v.no, sorular: m.soru.map(s => hazirSoru(s, r)), son: m.son });
  };
  return sus;
}
