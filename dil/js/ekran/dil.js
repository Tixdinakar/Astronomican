// Dil seçimi.
import { $$, esc, ikon, pencere, bildir } from "../yardim.js";
import { G } from "../durum.js";
import { ayar, ayarla } from "../depo.js";

let degistirici = async () => {};
export const dilDegisince = f => { degistirici = f; };
export function dilSec() {
  const w = pencere(`<h2>Diller</h2><ul class="liste" style="margin-top:8px">${G.diller.map(d => {
    const a = d.durum === "acik", s = a && d.kod === ayar("dil");
    return `<li><button type="button" data-k="${d.kod}"${a ? "" : ' aria-disabled="true"'}><span class="g"><b>${esc(d.ad)}</b><small>${a ? `${d.say.unite} ünite, ${d.say.kelime} kelime hazır` : esc(d.ne || "")}</small></span>${s ? ikon("onay") : ""}</button></li>`;
  }).join("")}</ul>`, { ad: "Diller" });
  $$("[data-k]", w.el).forEach(b => b.onclick = async () => {
    const d = G.diller.find(x => x.kod === b.dataset.k);
    if (d.durum !== "acik") return bildir(`${d.ad}: ${d.ne || "hazır değil"}`);
    await w.kapat(); if (d.kod !== ayar("dil")) { ayarla("dil", d.kod); await degistirici(d.kod); }
  });
}
