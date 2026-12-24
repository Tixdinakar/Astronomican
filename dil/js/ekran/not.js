// Ünite notu: önce okunur, sonra derslere geçilir. Sonunda ünitenin kaynağı (kitap konusu, video).
import { $, esc, ikon, roma } from "../yardim.js";
import { G, adimlar, bitti, siradaki } from "../durum.js";
import { dersBitti } from "../depo.js";
import { uniteYukle } from "../kurs.js";
import { sesVar, soyle, sus } from "../ses.js";
import { geri, degistir } from "../yon.js";
import { denetimAnlat } from "./denetim.js";
import { adimHedef, taslariOturt } from "./yol.js";

export async function notEkrani(kap, v) {
  const K = G.K, u = K.unite.find(x => x.no === v.no);
  let d; try { d = await uniteYukle(K, v.no); } catch (e) { kap.innerHTML = `<div class="sayfa"><p class="bosluk">Not inmedi. İnternet gelince yeniden dene.</p></div>`; return; }
  if (!kap.isConnected) return;
  const id = u.id + "-n", ilk = adimlar(u).find(a => a.tur !== "not" && !bitti(a.id)), k = d.kaynak || {};
  kap.innerHTML = `<div class="bar"><button type="button" class="kd" data-geri aria-label="Geri">${ikon("geri")}</button><h1>${roma(u.no)}. ünitenin notu</h1></div>
    <article class="nots"><h1>${esc(u.ad)}</h1>${d.not}
    ${ilk && siradaki() && siradaki().u === u ? `<button type="button" class="d ana genis" data-son style="margin-top:30px">${esc(ilk.tur === "ders" ? `Derse geç: ${ilk.ad}` : ilk.cta)}</button>` : ""}
    <footer class="kayn">${k.perek ? `<p class="soluk">Perek'te bu konu: ${esc(k.perek)}</p>` : ""}${k.familia ? `<p class="soluk">Familia Romana'da: ${esc(k.familia)}</p>` : ""}${(k.cevik || []).map(c => `<a href="${esc(c.url || K.liste)}" target="_blank" rel="noopener">${ikon("dis")}Çevik, ${c.no}. video: ${esc(c.ad)}</a>`).join("")}<button type="button" class="ln" data-den>${esc(K.ad)} nasıl denetleniyor?</button></footer></article>`;
  $("[data-den]", kap).onclick = () => denetimAnlat(K);
  $("[data-geri]", kap).onclick = geri;
  const oku = () => { if (!bitti(id)) { dersBitti(id, 100); taslariOturt(id); } };
  const s = $("[data-son]", kap); if (s) s.onclick = () => { oku(); degistir(...adimHedef(ilk)); };
  if (sesVar(K.kod)) kap.addEventListener("click", e => { const l = e.target.closest(`[lang=${K.kod}]`); if (l) soyle(l.textContent.replace(/\s+/g, " "), K.kod); });
  const g = new IntersectionObserver(L => { if (L.some(x => x.isIntersecting)) { oku(); g.disconnect(); } }, { root: kap.parentElement });
  g.observe($(".kayn", kap));
  return () => { g.disconnect(); sus(); };
}
