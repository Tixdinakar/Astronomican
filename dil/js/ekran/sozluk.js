// Sözlük ve gramer notları.
import { $, $$, esc, ikon, pencere, ekli, roma, tarihYaz } from "../yardim.js";
import { G } from "../durum.js";
import { D, bugun } from "../depo.js";
import { uniteYukle } from "../kurs.js";
import { sade } from "../cekirdek/metin.js";
import { guc, gunTarih } from "../cekirdek/tekrar.js";
import { DILLER, KISI, KISILER, zamanAd, halAd } from "../cekirdek/diller.js";
import { okunusSatir, cumleY } from "../aciklama.js";
import { sesVar, soyle } from "../ses.js";
import { git } from "../yon.js";

const S = { ara: "", sekme: "kelime", suz: "hepsi" };
export const gucHTML = k => { const g = guc(k); return `<span class="guc" role="img" aria-label="${["yeni", "taze", "oturuyor", "sağlam", "kalıcı"][g]}">${[1, 2, 3, 4].map(i => `<i${i <= g ? ' class="v"' : ""}></i>`).join("")}</span>`; };

export function sozlukEkrani(kap) {
  const K = G.K;
  kap.innerHTML = `<div class="sayfa"><h1>Sözlük</h1><div class="sekm" role="group" aria-label="Bölüm"><button type="button" data-b="kelime">Kelimeler</button><button type="button" data-b="gramer">Gramer</button></div><div data-ic></div></div>`;
  const ic = $("[data-ic]", kap), ciz = () => { $$("[data-b]", kap).forEach(b => b.setAttribute("aria-pressed", b.dataset.b === S.sekme)); S.sekme === "kelime" ? kelimeler() : gramer(); };
  $$("[data-b]", kap).forEach(b => b.onclick = () => { S.sekme = b.dataset.b; ciz(); });
  function gramer() {
    ic.innerHTML = `<ul class="liste">${K.acik.map(u => `<li><button type="button" data-n="${u.no}"><span class="g"><b>${esc(u.ad)}</b><small>${roma(u.no)}. ünite</small></span>${ikon("ileri")}</button></li>`).join("")}</ul>`;
    $$("[data-n]", ic).forEach(b => b.onclick = () => git("not", { no: +b.dataset.n }));
  }
  function kelimeler() {
    ic.innerHTML = `<div class="ara"><input id="sozluk-ara" type="search" placeholder="${esc(K.ad)} ya da Türkçe ara" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Sözlükte ara"><div class="hap">${[["hepsi", "Hepsi"], ["gorulen", "Öğrendiklerin"], ["zayif", "Zayıf olanlar"]].map(([a, y]) => `<button type="button" data-z="${a}" aria-pressed="${S.suz === a}">${y}</button>`).join("")}</div></div><div data-l></div>`;
    const g = $("#sozluk-ara", ic), l = $("[data-l]", ic);
    const liste = () => {
      const og = D().og, a = sade(S.ara, K.kod), t = sade(S.ara, "tr");
      const L = K.sozluk.filter(w => !w.oz && (S.suz === "hepsi" || (og["w:" + w.id] && (S.suz === "gorulen" || guc(og["w:" + w.id]) < 2))) && (!S.ara || sade(w.l, K.kod).includes(a) || w.a.some(x => sade(x, "tr").includes(t)))).sort((x, y) => sade(x.l, K.kod).localeCompare(sade(y.l, K.kod)));
      l.innerHTML = L.length ? `<ul class="liste kelb">${L.map(w => `<li><button type="button" data-w="${w.id}"><span class="g"><span class="yb" lang="${K.kod}">${esc(w.l)}</span><small>${esc(w.a.join(", "))}</small></span>${gucHTML(og["w:" + w.id])}</button></li>`).join("")}</ul>` : `<p class="bosluk">${S.ara ? "Bu aramaya uyan kelime yok." : S.suz === "zayif" ? "Zayıf kelimen yok." : "İlk dersi bitirince kelimelerin burada görünür."}</p>`;
      $$("[data-w]", l).forEach(b => b.onclick = () => kelimeAc(b.dataset.w));
    };
    g.value = S.ara; g.oninput = () => { S.ara = g.value.trim(); liste(); };
    $$("[data-z]", ic).forEach(b => b.onclick = () => { S.suz = b.dataset.z; $$("[data-z]", ic).forEach(x => x.setAttribute("aria-pressed", x === b)); liste(); });
    liste();
  }
  ciz();
}

export async function kelimeAc(id) {
  const K = G.K, o = K.sozluk.find(w => w.id === id); if (!o) return;
  try { await Promise.all(K.acik.map(u => uniteYukle(K, u.no))); } catch (e) { /* çevrimdışı: inmiş olanla yetin */ }
  const w = K.k[id]; if (!w) return;
  const k = D().og["w:" + id], orn = Object.values(K.c).filter(c => c.p.some(p => p[1] === id)).slice(0, 4), Dl = DILLER[K.kod];
  let tablo = "";
  if (w.t === "f") {
    const Z = Object.keys(w.f);
    tablo = `<div class="hap" data-zam>${Z.map((z, i) => `<button type="button" data-z="${z}" aria-pressed="${!i}">${zamanAd(K.kod, z)[0]}</button>`).join("")}</div><div data-tab></div>`;
  } else if (w.t === "i") {                           // zamirin ve yalnız çoğulu olan ismin tek sütunu var; sē'nin yalın hâli yok
    const Y = ["s", "p"].filter(s => w.f[s]), H = Dl.halSira.filter(h => Y.some(s => w.f[s][Dl.haller.indexOf(h)]));
    tablo = `<table>${w.s === "zamir" ? "" : `<tr><td></td>${Y.map(s => `<th>${{ s: "tekil", p: "çoğul" }[s]}</th>`).join("")}</tr>`}${H.map(h => { const i = Dl.haller.indexOf(h); return `<tr><th>${halAd(K.kod, h)[0]}</th>${Y.map(s => `<td><span lang="${K.kod}">${ekli(w.f[s][i])}</span><small>${esc(w.tr[s][i])}</small></td>`).join("")}</tr>`; }).join("")}</table>`;
  }
  const p = pencere(`<div class="sesli"><div class="met"><span class="kel" lang="${K.kod}">${esc(w.l)}</span>${w.k ? `<p class="soluk"><span lang="${K.kod}" style="font-size:18px">${esc(w.k)}</span></p>` : ""}<p class="soluk">${okunusSatir(K, w.l)}</p></div>${sesVar(K.kod) ? `<button type="button" class="hop" data-oku aria-label="Dinle">${ikon("ses")}</button>` : ""}</div>
    <p style="font-size:21px;font-weight:650;margin-top:10px">${esc(w.a.join(", "))}</p>${w.not ? `<p class="soluk">${esc(w.not)}</p>` : ""}${w.iz ? `<p class="soluk" style="margin-top:4px">Tanıdık: ${esc(w.iz)}</p>` : ""}
    <p class="soluk" style="display:flex;align-items:center;gap:9px;margin-top:12px">${gucHTML(k)}${k ? (k.v <= bugun() ? "Tekrar sırası geldi" : `Sıradaki tekrar ${tarihYaz(gunTarih(k.v))}`) : `${roma(w.u)}. ünitede`}</p>
    ${tablo}${orn.length ? `<h3>Cümlelerde</h3><ul class="liste">${orn.map(c => `<li><button type="button" data-c="${c.id}"><span class="g"><span style="font-size:18px">${cumleY(K, c)}</span><small>${esc(c.tr[0])}</small></span></button></li>`).join("")}</ul>` : ""}`, { ad: w.l });
  const h = p.el.querySelector("[data-oku]"); if (h) h.onclick = () => soyle(w.l, K.kod);
  if (sesVar(K.kod)) $$("[data-c]", p.el).forEach(b => b.onclick = () => soyle(K.c[b.dataset.c].y, K.kod));
  if (w.t === "f") {
    const t = $("[data-tab]", p.el), ciz = z => { t.innerHTML = `<table>${KISILER.map((s, i) => `<tr><th>${KISI[s]}</th><td lang="${K.kod}">${ekli(w.f[z][i])}</td><td><small style="font-size:15px">${esc(w.tr[z][i])}</small></td></tr>`).join("")}</table>`; };
    $$("[data-z]", p.el).forEach(b => b.onclick = () => { $$("[data-z]", p.el).forEach(x => x.setAttribute("aria-pressed", x === b)); ciz(b.dataset.z); });
    ciz(Object.keys(w.f)[0]);
  }
}
