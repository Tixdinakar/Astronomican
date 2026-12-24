// Tekrar: vadesi gelenler, önümüzdeki günler, serbest alıştırma.
import { $, $$, esc, ikon } from "../yardim.js";
import { G, bitenDersler } from "../durum.js";
import { D, bugun, vadesiGelen } from "../depo.js";
import { gunTarih } from "../cekirdek/tekrar.js";
import { sesVar } from "../ses.js";
import { git } from "../yon.js";

export function tekrarEkrani(kap) {
  const b = bugun(), og = Object.values(D().og), v = vadesiGelen(), var_ = Object.keys(bitenDersler()).length > 0;
  const gun = Array.from({ length: 7 }, (_, i) => og.filter(k => i ? k.v === b + i : k.v <= b).length), en = Math.max(...gun, 1);
  const S = [["zayif", "Zorlandıkların", "Yanlış yaptığın ve henüz oturmamış olanlar"], ["cekim", "Çekim", "Tablolar ve ekler"], ["kelime", "Kelime", "Karışık kelime soruları"], ...(sesVar(G.K.kod) ? [["dinle", "Dinleme", "Duyduğunu diz"]] : [])];
  kap.innerHTML = `<div class="sayfa"><h1>${v ? `${v} öğe bekliyor` : og.length ? "Bugünlük tekrar yok" : "Tekrar"}</h1>
    <p class="soluk">${v ? "Unutmaya en yakın olanlardan başlar. Bir oturum 15 soru, dört beş dakika." : og.length ? "Sıradakiler vakti gelince burada olacak." : "Ders bitirdikçe kelimeler ve ekler burada, unutmana yakın bir günde yeniden sorulur."}</p>
    ${v ? `<button type="button" class="d ana genis" data-bas style="margin-top:18px">Tekrara başla</button>` : ""}
    ${og.length ? `<h2>Önümüzdeki günler</h2><div class="cub">${gun.map((n, i) => `<div><b>${n || ""}</b><i style="height:${Math.round(64 * n / en)}px"></i>${i ? gunTarih(b + i).toLocaleDateString("tr", { weekday: "short" }) : "Bugün"}</div>`).join("")}</div>` : ""}
    ${var_ ? `<h2>Serbest alıştırma</h2><p class="soluk">Sırası gelmeden de çalışabilirsin.</p><ul class="liste" style="margin-top:4px">${S.map(([a, ad, alt]) => `<li><button type="button" data-s="${a}"><span class="g"><b>${ad}</b><small>${esc(alt)}</small></span>${ikon("ileri")}</button></li>`).join("")}</ul>` : ""}</div>`;
  const t = $("[data-bas]", kap); if (t) t.onclick = () => git("ders", { tur: "tekrar" });
  $$("[data-s]", kap).forEach(x => x.onclick = () => git("ders", { tur: "serbest", alt: x.dataset.s }));
}
