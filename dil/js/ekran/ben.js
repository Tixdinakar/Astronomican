// İlerleme ve ayarlar.
import { $, $$, esc, ikon, pencere, bildir, tarihYaz, titresimAyarla } from "../yardim.js";
import { G } from "../durum.js";
import { P, D, ayar, ayarla, bugun, kaydet, yedek, yedekAl, sifirla } from "../depo.js";
import { gunToplam, calisti, sinavda, seri } from "../cekirdek/puan.js";
import { guc, gunTarih, gunNo } from "../cekirdek/tekrar.js";
import { sesVar, kendiliginden } from "../ses.js";
import { SY, esitle, gistKur, gistBirak, gistBilgi } from "../senkron.js";
import { git, geri } from "../yon.js";
import { kelimeAc } from "./sozluk.js";
import { denetimAnlat } from "./denetim.js";

const GUC = ["Yeni", "Taze", "Oturuyor", "Sağlam", "Kalıcı"];
export function benEkrani(kap) {
  const K = G.K, b = bugun(), og = D().og, n = seri(P, b), h = ayar("hedef"), g = gunToplam(P, b);
  const pzt = b - (gunTarih(b).getUTCDay() + 6) % 7, W = K.sozluk.filter(w => !w.oz), bil = W.filter(w => og["w:" + w.id]);
  const sira = [...W].sort((x, y) => guc(og["w:" + y.id]) - guc(og["w:" + x.id]) || x.u - y.u), t = W.length > 900 ? 9 : W.length > 350 ? 13 : W.length > 120 ? 18 : 26;
  const haftalik = Array.from({ length: 7 }, (_, i) => gunToplam(P, pzt + i)).reduce((a, x) => ({ x: a.x + x.x, s: a.s + x.s }), { x: 0, s: 0 });
  const zayif = K.nokta.filter(x => og["g:" + x.id]).map(x => [x, og["g:" + x.id]]).filter(([, k]) => k.l > 0 || k.s < 2).sort((a, z) => z[1].l - a[1].l || a[1].s - z[1].s).slice(0, 4);
  kap.innerHTML = `<div class="sayfa"><div style="display:flex;align-items:flex-start"><h1 style="flex:1;font-size:30px">${n ? `${n} günlük seri` : "Seri bugün başlayabilir"}</h1><button type="button" class="kd" data-ayar aria-label="Ayarlar">${ikon("ayar")}</button></div>
    <p class="soluk">${g.x >= h ? `Bugünkü hedefini doldurdun: ${g.x} puan.` : `Bugün ${g.x} puan, hedefin ${h}.`} Haftada bir gün ara seriyi bozmaz.</p>
    <div class="hafta">${Array.from({ length: 7 }, (_, i) => { const d = pzt + i, v = calisti(P, d); return `<div class="${v ? "v" : ""}${d === b ? " b" : ""}${sinavda(P, d) ? " s" : ""}"><i>${v ? ikon("onay") : ""}</i>${gunTarih(d).toLocaleDateString("tr", { weekday: "short" })}</div>`; }).join("")}</div>
    ${haftalik.s >= 60 ? `<p class="soluk" style="margin-top:12px">Bu hafta ${haftalik.x} puan, ${Math.round(haftalik.s / 60)} dakika.</p>` : ""}
    <h2>Kelimelerin</h2><p class="soluk">${bil.length ? `${W.length} kelimeden ${bil.length} tanesini gördün. Her taş bir kelime; hatırlaman güçlendikçe rengi koyulaşır.` : `Her taş bir kelime. Öğrendikçe renklenir, hatırlaman güçlendikçe koyulaşır.`}</p>
    <div class="mozaik" style="--t:${t}px">${sira.map(w => { const x = guc(og["w:" + w.id]); return `<button type="button" data-w="${w.id}"${x ? ` class="g${x}"` : ""} aria-label="${esc(w.l)}: ${GUC[x]}" title="${esc(w.l)}"></button>`; }).join("")}</div>
    <div class="lej">${GUC.map((x, i) => `<span><i${i ? ` class="g${i}"` : ""}></i>${x}</span>`).join("")}</div>
    ${zayif.length ? `<h2>Üstünde durulacak yerler</h2><ul class="liste">${zayif.map(([x, k]) => `<li><button type="button" data-n="${x.u}"><span class="g"><b>${esc(x.ad)}</b><small>${k.l ? `${k.l} kez unutuldu` : "henüz oturmadı"}. Notuna bak</small></span>${ikon("ileri")}</button></li>`).join("")}</ul>` : ""}</div>`;
  $("[data-ayar]", kap).onclick = () => git("ayarlar");
  $$("[data-w]", kap).forEach(x => x.onclick = () => kelimeAc(x.dataset.w));
  $$("[data-n]", kap).forEach(x => x.onclick = () => git("not", { no: +x.dataset.n }));
}

const zaman = t => new Date(t).toLocaleTimeString("tr", { hour: "2-digit", minute: "2-digit" });
export function ayarlarEkrani(kap) {
  const b = bugun(), sm = ayar("sinavlar").find(([a, z]) => z >= b), rap = Object.entries(P.rap).filter(([, r]) => !r.sil), claude = !!globalThis.claude;
  const anah = (k, ad, alt) => `<li><label class="sec"><span class="g"><b>${ad}</b><small>${alt}</small></span><input type="checkbox" class="anah" id="ayar-${k}" data-a="${k}"${ayar(k) ? " checked" : ""}></label></li>`;
  kap.innerHTML = `<div class="bar"><button type="button" class="kd" data-geri aria-label="Geri">${ikon("geri")}</button><h1>Ayarlar</h1></div><div class="sayfa" style="padding-top:4px">
    <h2 style="margin-top:8px">Çalışma</h2><ul class="liste">
      <li><div class="oge" style="flex-wrap:wrap"><span class="g"><b>Günlük hedef</b><small>Bir ders 10–15 puan</small></span><div class="sekm" style="margin:0" role="group" aria-label="Günlük hedef">${[15, 30, 50].map(x => `<button type="button" data-h="${x}" aria-pressed="${ayar("hedef") === x}" style="padding:0 16px">${x}</button>`).join("")}</div></div></li>
      ${anah("klavye", "Dizmek yerine yaz", "Hedef dile çevirileri klavyeyle yaparsın; daha zor, daha kalıcı")}
      ${anah("sesli", "Ses", kendiliginden(G.K.kod) ? "Kelimeleri kendiliğinden okur, dinleme sorusu sorar" : sesVar(G.K.kod) ? "Hoparlöre dokununca okur, dinleme sorusu sorar" : "Bu tarayıcıda okuyacak ses bulunamadı. Telefonda Google Konuşma Hizmetleri'nden İtalyanca sesi indirince açılır")}
      ${anah("titresim", "Titreşim", "Cevap verince kısa titreşim")}
    </ul>
    <h2>Sınav modu</h2><p class="soluk">Seçtiğin güne kadar seri sayılmaz ve bozulmaz; istersen kısa tekrar yaparsın.</p>
    <div class="alan" style="grid-template-columns:minmax(0,1fr) auto"><input type="date" id="sinav-son" min="${gunTarih(b).toISOString().slice(0, 10)}" value="${sm ? gunTarih(sm[1]).toISOString().slice(0, 10) : ""}" aria-label="Sınav modunun son günü"><button type="button" class="d" data-sinav>${sm ? "Değiştir" : "Aç"}</button></div>${sm ? `<button type="button" class="d" data-sinavkapat style="margin-top:10px">Sınav modunu bitir</button>` : ""}
    <h2>Senkron</h2><div data-sy></div>
    <h2>Bildirimlerin</h2><p class="soluk">${rap.length ? `${rap.length} bildirim birikti. Kopyalayıp Claude'a yapıştır, içerik ona göre düzelsin.` : "Türkçesi garip gelen ya da anlamadığın bir yer olursa soruda bayrağa dokun, burada birikir."} <button type="button" class="ln" data-den>${esc(G.K.ad)} nasıl denetleniyor?</button></p>${rap.length ? `<div class="sira" style="margin-top:12px"><button type="button" class="d" data-kopya>Kopyala</button><button type="button" class="d" data-raptemiz>Temizle</button></div>` : ""}
    <h2>Yedek</h2><p class="soluk">İlerlemenin tamamı tek dosyada. Geri yüklerken bu cihazdakiyle birleşir, bir şey silinmez.</p><div class="sira" style="margin-top:12px"><button type="button" class="d" data-yedek>Dosyaya kaydet</button><label class="d" style="cursor:pointer">Geri yükle<input type="file" id="yedek-dosya" accept=".json,application/json" hidden></label><button type="button" class="d" data-sifir>${esc(G.K.ad)} ilerlemesini sıfırla</button></div>
    <p class="soluk kucuk" style="margin-top:34px">Yol taşları ve miller Itinerarium Antonini'ye göre. Yazı yüzleri Commissioner ve Piazzolla (SIL OFL). Tekrar zamanlaması FSRS-6.</p></div>`;
  const yine = () => ayarlarEkrani(kap);
  $("[data-geri]", kap).onclick = geri;
  $$("[data-a]", kap).forEach(x => x.onchange = () => { ayarla(x.dataset.a, x.checked); if (x.dataset.a === "titresim") titresimAyarla(x.checked); });
  $$("[data-h]", kap).forEach(x => x.onclick = () => { ayarla("hedef", +x.dataset.h); $$("[data-h]", kap).forEach(z => z.setAttribute("aria-pressed", z === x)); });
  $("[data-sinav]", kap).onclick = () => {
    const v = $("#sinav-son", kap).value; if (!v) return bildir("Önce son günü seç");
    const [y, a, g] = v.split("-").map(Number), son = gunNo(new Date(y, a - 1, g, 12)); if (son < b) return bildir("Bugünden sonra bir gün seç");
    ayarla("sinavlar", [...ayar("sinavlar").filter(([, z]) => z < b), [sm ? sm[0] : b, son]]); bildir(`Sınav modu ${tarihYaz(gunTarih(son))} akşamına kadar açık`); yine();
  };
  const sk = $("[data-sinavkapat]", kap); if (sk) sk.onclick = () => { ayarla("sinavlar", ayar("sinavlar").map(([a, z]) => z >= b ? [a, b - 1] : [a, z]).filter(([a, z]) => z >= a)); yine(); };
  senkronCiz($("[data-sy]", kap));
  $("[data-den]", kap).onclick = () => denetimAnlat(G.K);
  const kp = $("[data-kopya]", kap); if (kp) kp.onclick = async () => { try { await navigator.clipboard.writeText(raporMetni(rap)); bildir("Kopyalandı"); } catch (e) { pencere(`<h2>Bildirimler</h2><textarea class="giris" rows="10" readonly style="font-size:14px">${esc(raporMetni(rap))}</textarea>`, { ad: "Bildirimler" }); } };
  const rt = $("[data-raptemiz]", kap); if (rt) rt.onclick = () => { for (const [k, r] of rap) P.rap[k] = { sil: 1, at: Date.now(), k: r.k }; kaydet(); yine(); };
  $("[data-yedek]", kap).onclick = async () => {
    const ad = `dil-yedek-${new Date().toLocaleDateString("sv")}.json`, m = yedek();
    try {
      if (claude) { const d = await globalThis.claude.use("downloads"); if (!d) throw 0; await d.save({ filename: ad, data: m }); }
      else { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([m], { type: "application/json" })); a.download = ad; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); }
    } catch (e) { if (e && e.code === "declined") return; try { await navigator.clipboard.writeText(m); bildir("Dosya indirilemedi, yedek panoya kopyalandı"); } catch (x) { bildir("Yedek alınamadı"); } }
  };
  $("#yedek-dosya", kap).onchange = async e => { const f = e.target.files[0]; if (!f) return; try { yedekAl(await f.text()); bildir("Yedek birleştirildi"); } catch (x) { bildir(x.message && /yedeği/.test(x.message) ? x.message : "Dosya okunamadı"); } yine(); };
  $("[data-sifir]", kap).onclick = () => { const w = pencere(`<h2>${esc(G.K.ad)} sıfırlansın mı?</h2><p>Biten dersler ve kelime kayıtları bütün cihazlarından silinir. Puanların ve serin durur.</p><div class="sira"><button type="button" class="d" data-vaz>Vazgeç</button><button type="button" class="d ana" data-evet>Sıfırla</button></div>`, { ad: "Sıfırla" }); $("[data-vaz]", w.el).onclick = w.kapat; $("[data-evet]", w.el).onclick = async () => { sifirla(G.K.kod); esitle(); await w.kapat(); bildir("Sıfırlandı"); yine(); }; };
}
async function senkronCiz(kap) {
  const durum = () => SY.hata ? SY.hata : SY.son ? `Son eşitleme ${zaman(SY.son)}` : "Bağlanıyor";
  if (SY.yontem === "claude") { kap.innerHTML = `<p class="soluk">Claude hesabınla açtığın her cihazda aynı ilerleme. ${esc(durum())}</p>`; return; }
  const g = await gistBilgi(); if (!kap.isConnected) return;
  if (g) {
    kap.innerHTML = `<p class="soluk">“${esc(g.ad)}” adıyla eşitleniyor. ${esc(durum())}</p><div class="sira" style="margin-top:12px"><button type="button" class="d" data-e>Şimdi eşitle</button><button type="button" class="d" data-b>Bu cihazda kapat</button></div>`;
    $("[data-e]", kap).onclick = async () => { await esitle(); senkronCiz(kap); }; $("[data-b]", kap).onclick = async () => { await gistBirak(); senkronCiz(kap); }; return;
  }
  if (globalThis.claude) { kap.innerHTML = `<p class="soluk">Şu an yalnız bu cihazda kayıtlı. ${esc(SY.hata)}</p>`; return; }
  let ml = ""; try { ml = JSON.parse(localStorage.getItem("ml.st") || '""'); } catch (e) { /* yok */ }
  kap.innerHTML = `<p class="soluk">Telefon ve tablette aynı ilerleme için GitHub anahtarın (yalnız gist yetkisi). Anahtar bu cihazda kalır. Bütün cihazlarda aynı adı yaz.</p><form class="alan"><input id="sy-ad" placeholder="Adın" autocomplete="off" required aria-label="Adın"><input id="sy-tok" type="password" placeholder="${ml ? "Boş bırakırsan MedLock'taki anahtar kullanılır" : "GitHub anahtarı"}" autocomplete="off" ${ml ? "" : "required"} aria-label="GitHub anahtarı"><button class="d ana">Senkronu aç</button></form>`;
  $("form", kap).onsubmit = async e => { e.preventDefault(); const d = $("button", kap); d.disabled = true; d.textContent = "Bağlanıyor"; try { await gistKur($("#sy-tok", kap).value.trim() || ml, $("#sy-ad", kap).value); bildir("Senkron açık"); senkronCiz(kap); } catch (x) { bildir(x.message); d.disabled = false; d.textContent = "Senkronu aç"; } };
}
function raporMetni(R) {
  const K = G.K;
  return `Dil uygulaması bildirimleri (${R.length})\n` + R.map(([id, r], i) => {
    const c = r.c && K.c[r.c], ne = c ? `${c.y} = ${c.tr[0]} [${r.c}]` : r.w ? `${r.w}${r.e ? " " + r.e : ""}` : r.s || "";
    return `${i + 1}) ${r.k === "ceviri" ? "Benim çevirim de doğru" : r.neden} · ${r.dil} · ${ne}${r.m ? ` · cevabım: ${r.m}` : ""} · ${tarihYaz(new Date(r.at))}`;
  }).join("\n");
}
