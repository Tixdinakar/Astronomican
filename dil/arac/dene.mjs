// Uçtan uca deneme: uygulamayı gerçek tarayıcıda baştan sona kullanır.
//   PW=<playwright/index.js> CHROME=<chrome> node arac/dene.mjs [foto klasörü] [senaryo adı]
// Ders çözer (doğru ve yanlış), sınava girer, metin okur, tekrar yapar, geri tuşuna basar, interneti keser,
// iki cihazı (taklit gist ile) eşitler, bütün ekranları dört boyutta ve koyu temada ölçer. Sonda "sorun yok" yazmalı.
import http from "node:http";
import { readFileSync, existsSync, statSync, mkdirSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const pw = (await import(process.env.PW || "playwright")).default;

const KOK = join(dirname(fileURLToPath(import.meta.url)), ".."), FOTO = process.argv[2], TEK = process.argv[3];
if (FOTO) mkdirSync(FOTO, { recursive: true });
const TUR = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2", ".png": "image/png", ".webmanifest": "application/manifest+json" };
let yeniSurum = false;                                // true: sw.js başka sürüm gibi sunulur
const sunucu = http.createServer((q, y) => {
  let p = decodeURIComponent(new URL(q.url, "http://x").pathname); if (p.endsWith("/")) p += "index.html";
  const f = join(KOK, p);
  if (!f.startsWith(KOK) || !existsSync(f) || statSync(f).isDirectory()) { y.writeHead(404); return y.end(); }
  y.writeHead(200, { "content-type": TUR[extname(f)] || "application/octet-stream" });
  y.end(yeniSurum && p === "/sw.js" ? readFileSync(f, "utf8").replace('SURUM = "', 'SURUM = "x') : readFileSync(f));
});
await new Promise(r => sunucu.listen(0, "127.0.0.1", r));
const URL_ = `http://127.0.0.1:${sunucu.address().port}/`;
const tarayici = await pw.chromium.launch({ executablePath: process.env.CHROME || undefined });

const sorun = [];
let ad = "";
const bekle = (k, m) => { if (k) return true; sorun.push(`${ad}: ${m}`); console.log("  ✗", m); return false; };
async function cihaz({ en = 412, boy = 915, tema = "light", sw = false, ek = {} } = {}) {
  const c = await tarayici.newContext({ viewport: { width: en, height: boy }, deviceScaleFactor: 2, colorScheme: tema, hasTouch: en < 1000, isMobile: en < 1000, locale: "tr-TR", timezoneId: "Europe/Istanbul", serviceWorkers: sw ? "allow" : "block", ...ek });
  const p = await c.newPage();
  p.on("pageerror", e => bekle(false, "hata: " + e.message + " " + (e.stack || "").split("\n")[1]));
  p.on("console", m => { if (m.type() === "error" && !/ERR_INTERNET_DISCONNECTED|Failed to load resource/.test(m.text())) bekle(false, "konsol: " + m.text()); });
  await p.addInitScript(() => { window.__titre = []; navigator.vibrate = d => { window.__titre.push(d); return true; }; });
  return { c, p, ac: async () => { await p.goto(URL_); await p.waitForSelector("#sekme button"); await p.waitForTimeout(250); } };
}
const foto = async (p, n) => { if (FOTO) await p.screenshot({ path: join(FOTO, n + ".png") }); };
const metin = p => p.evaluate(() => document.querySelector("#ekran").innerText);
const profil = p => p.evaluate(async () => { const d = await import("./js/depo.js"); return JSON.parse(JSON.stringify(d.P)); });
const gitEkran = (p, e, v) => p.evaluate(async ([e, v]) => { (await import("./js/yon.js")).git(e, v); }, [e, v]);
/** Yapılmış gibi göster: verilen dersler bitmiş, kelimeleri gunOnce gün önce öğrenilmiş. */
const doldur = (p, kac, gunOnce = 4) => p.evaluate(async ([kac, gunOnce]) => {
  const { G } = await import("./js/durum.js"), { D, P, CIHAZ, bugun, kaydet } = await import("./js/depo.js"), { isle } = await import("./js/cekirdek/tekrar.js"), { uniteYukle } = await import("./js/kurs.js");
  await Promise.all(G.K.acik.map(u => uniteYukle(G.K, u.no)));
  const L = G.K.acik.flatMap(u => [u.id + "-n", ...u.ders.map(d => d.id), ...(u.metin ? [u.metin.id] : []), u.id + "-s"]).slice(0, kac), b = bugun();
  for (const id of L) { D().ders[id] = { n: 1, b: 90, at: Date.now() }; const d = G.K.d[id]; if (d) for (const a of [...d.yeni.map(x => "w:" + x), ...d.n.map(x => "g:" + x)]) if (!D().og[a]) D().og[a] = isle(null, b - gunOnce, 3); }
  for (const i of [1, 2, 3, 5]) (P.gun[b - i] ||= {})[CIHAZ] = { x: 25, s: 600, d: 20, y: 3, o: 2 };
  await kaydet(true); const Y = await import("./js/yon.js"); Y.git("ayarlar"); await new Promise(r => setTimeout(r, 60)); Y.geri(); await new Promise(r => setTimeout(r, 200));
}, [kac, gunOnce]);

/** Ekrandaki soruyu çözer. dogru=false ise bilerek yanlış cevaplar. Sonuç şeridi varsa altında "Devam"a basar. */
async function cevapla(p, s, dogru, sinav, sonra) {
  const bas = i => p.click(i);
  if (s.t === "tanit") { await bas("[data-is]"); return; }
  if (s.t === "sec") await bas(`.sik[data-i="${dogru ? s.d : (s.d + 1) % s.x.length}"]`);
  else if (s.t === "vurgu") await bas(`.hec button[data-i="${dogru ? s.d : (s.d + 1) % s.h.length}"]`);
  else if (s.t === "esle") {
    if (!dogru) { await bas(`.sik[data-l="${s.c[0][2]}"]`); await bas(`.sik[data-r="${s.c[1][1]}"]`); }
    for (const c of s.c) { await bas(`.sik[data-l="${c[2]}"]`); await bas(`.sik[data-r="${c[1]}"]`); }
  } else if (s.t === "diz") {
    const hedef = await p.evaluate(s => { const c = DIL.G.K.c[s.c]; return s.yon === "yt" ? c.tr[0].replace(/[.,;:!?“”"]/g, "").split(/\s+/).filter(Boolean) : c.p.map(p => p[0]); }, s);
    const n = x => x.normalize("NFC").toLocaleLowerCase(s.yon === "yt" ? "tr" : "en"), kul = new Set(), L = dogru ? hedef : hedef.slice(0, -1);
    for (const h of L) { const i = s.tas.findIndex((x, i) => !kul.has(i) && n(x) === n(h)); if (i < 0) { bekle(false, `taşlarda "${h}" yok: ${s.tas}`); break; } kul.add(i); await bas(`.taslar .tk[data-i="${i}"]`); }
    if (!dogru) { const i = s.tas.findIndex((x, i) => !kul.has(i) && !hedef.some(h => n(h) === n(x))); await bas(`.taslar .tk[data-i="${i}"]`); }
  } else if (s.t === "yaz") {
    const c = s.cevap || await p.evaluate(s => DIL.G.K.c[s.c].y, s);
    await p.fill("#cevap", dogru ? c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() : "xyz");
    if (!sinav) {                                     // klavyenin "bitti" tuşu yalnız cevabı denetler, sonuç şeridini atlamaz
      await p.press("#cevap", "Enter"); await p.waitForTimeout(80); bekle(await p.$(".dalt.iyi,.dalt.kotu"), "bitti tuşu cevabı göndermedi ya da şeridi atladı");
    }
  } else if (s.t === "cekim") {
    const D = await p.evaluate(async s => { const { bicim, duz } = await import("./js/cekirdek/alistirma.js"); return s.bos.map(e => duz(bicim(DIL.G.K, DIL.G.K.k[s.k], e))); }, s), kul = new Set();
    for (const [n, d] of (dogru ? D : [...D].reverse()).entries()) { const i = s.tas.findIndex((x, i) => !kul.has(i) && x === d); kul.add(i); await bas(`[data-e="${s.bos[n]}"]`); await bas(`.taslar .tk[data-i="${i}"]`); }
  }
  if (sinav || ["diz", "cekim"].includes(s.t)) await bas("[data-is]");
  if (sinav) return;
  await p.waitForSelector(".dalt.iyi,.dalt.kotu");
  const iyi = await p.$(".dalt.iyi") !== null;
  bekle(iyi === dogru || (s.t === "esle" && iyi) || (s.t === "cekim" && !dogru), `${s.t}/${s.tur || s.yon || ""} ${dogru ? "doğru cevap yanlış sayıldı" : "yanlış cevap doğru sayıldı"}: ${JSON.stringify(s).slice(0, 200)}`);
  if (sonra) await sonra(s, iyi);
  await bas("[data-is]");
}
const tur = s => [s.t, s.tur, s.yon].filter(Boolean).join("-");
/** Açık oturumu sonuna kadar çözer. yanlis(i, s): bu soruya yanlış cevap ver. */
async function oturum(p, { yanlis = () => false, sinav = false, her, sonra } = {}) {
  await p.waitForSelector(".soru,.sonuc");
  const gorulen = [];
  for (let i = 0; i < 80; i++) {
    const s = await p.evaluate(() => document.querySelector(".sonuc") ? null : DIL.soru); if (!s) break;
    const y = s.t !== "tanit" && yanlis(gorulen.length, s); if (her) await her(s, gorulen.length); gorulen.push(tur(s));
    await cevapla(p, s, !y, sinav, sonra);
  }
  await p.waitForSelector(".sonuc", { timeout: 4000 }).catch(() => bekle(false, "oturum bitmedi"));
  return gorulen;
}

/** Taşan, kırpılan, küçük kalan bir şey var mı? */
async function olc(p, nerede) {
  const L = await p.evaluate(() => {
    const o = [], W = innerWidth, gorunur = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width && r.height && c.visibility !== "hidden"; };
    if (document.documentElement.scrollWidth > W || document.querySelector("#ekran").scrollWidth > document.querySelector("#ekran").clientWidth + 1) o.push("yana kayıyor");
    for (const e of document.querySelectorAll("#uyg *,.pen *")) {
      if (e.closest("svg,.kay,.hap,.mozaik") || !gorunur(e)) continue;
      const r = e.getBoundingClientRect(), c = getComputedStyle(e), m = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
      if (r.right > W + 1 || r.left < -1) o.push(`ekran dışı: ${e.tagName}.${e.className} ${e.textContent.slice(0, 30)}`);
      if (m && parseFloat(c.fontSize) < 13) o.push(`küçük yazı ${c.fontSize}: ${e.textContent.slice(0, 30)}`);
      if (m && e.scrollWidth > e.clientWidth + 2 && c.overflowX === "hidden" && c.textOverflow !== "ellipsis") o.push(`kırpık: ${e.textContent.slice(0, 30)}`);
      if (/^(BUTTON|INPUT|SELECT|A)$/.test(e.tagName) && e.type !== "file" && !e.closest("label,p,.metin,.okc .c") && (r.height < 32 || r.width < 32)) o.push(`küçük düğme ${Math.round(r.width)}×${Math.round(r.height)}: ${e.outerHTML.slice(0, 60)}`);
    }
    return [...new Set(o)].slice(0, 6);
  });
  for (const x of L) bekle(false, `${nerede}: ${x}`);
}

const SENARYO = {
  async "ilk ünite"() {
    const { c, p, ac } = await cihaz(); await ac();
    bekle((await metin(p)).includes("Harfler ve okunuş"), "yol açılmadı");
    await foto(p, "01-ilk-acilis");
    await p.click("[data-basla]"); await p.waitForSelector(".nots h1"); await foto(p, "02-not");
    await p.click("[data-son]"); await p.waitForSelector(".soru");
    await oturum(p, { her: (s, i) => i ? 0 : foto(p, "03-ilk-soru"), yanlis: i => i === 1 });
    bekle(/Ders bitti/.test(await metin(p)), "ders sonucu yok"); await foto(p, "04-sonuc");
    let P = await profil(p); bekle(P.dil.la.ders["la01-1"], "ders kaydedilmedi"); bekle(Object.keys(P.dil.la.og).length > 0, "öğe kaydı yok");
    await p.click("[data-yol]"); await p.waitForTimeout(80); await foto(p, "05-tas-oturuyor-1"); await p.waitForTimeout(200); await foto(p, "05-tas-oturuyor-2"); await p.waitForTimeout(700); await foto(p, "06-yol");
    for (const d of ["la01-2", "la01-3"]) { await p.click("[data-basla]"); await oturum(p); await p.click("[data-yol]"); await p.waitForTimeout(300); P = await profil(p); bekle(P.dil.la.ders[d], d + " kaydedilmedi"); }
    bekle(/sınavı/.test(await metin(p)), "sıra sınava gelmedi");
    await p.click("[data-basla]"); await oturum(p, { sinav: true, yanlis: i => i < 5, her: (s, i) => i ? 0 : foto(p, "07-sinav") });
    bekle(/Bu sefer olmadı/.test(await metin(p)), "kalması gereken sınav geçti"); await foto(p, "08-sinav-kaldi");
    await p.click("[data-yine]"); await p.waitForSelector(".soru"); await oturum(p, { sinav: true, yanlis: i => i === 2 });
    bekle(/Ar[īi]cia, 16\. mil/.test(await metin(p)), "sınav sonucu yok"); await foto(p, "09-sinav-gecti");
    await p.click("[data-yol]"); await p.waitForTimeout(1100); await foto(p, "10-yol-ii");
    bekle(/Şimdiki zaman|II\. /.test(await metin(p)), "ikinci ünite açılmadı");
    const x = Object.values((await profil(p)).gun).at(-1); bekle(Object.values(x)[0].x >= 50, "puan toplanmadı: " + JSON.stringify(x));
    await c.close();
  },
  async "bütün dersler"() {
    const { c, p, ac } = await cihaz(); await ac(); const T = {};
    const L = await p.evaluate(() => DIL.G.K.acik.flatMap(u => [...u.ders.map(d => [d.id, u.no, "ders"]), [u.id + "-s", u.no, "sinav"]]));
    for (const [id, no, t] of L) {
      ad = "bütün dersler " + id; await gitEkran(p, "ders", { tur: t, id, no, tohum: id });
      for (const x of await oturum(p, { sinav: t === "sinav", yanlis: t === "ders" ? i => i % 7 === 3 : undefined })) T[x] = (T[x] || 0) + 1;
      bekle(t !== "sinav" || /\. mil/.test(await metin(p)), "hatasız sınav geçilmedi");
      await p.click("[data-yol]"); await p.waitForTimeout(60);
    }
    console.log("  soru türleri:", JSON.stringify(T)); bekle(/Hazır üniteler bitti/.test(await metin(p)), "kurs bitti ekranı yok"); await foto(p, "11-hazir-uniteler-bitti");
    await c.close();
  },
  async "yanlışlar ve şerit"() {
    const { c, p, ac } = await cihaz(); await ac(); await doldur(p, 25);
    await gitEkran(p, "ders", { tur: "ders", id: "la05-3", no: 5, tohum: "y" });
    const gor = {}; let say = 0, sayilan = false;
    const L = await oturum(p, { yanlis: (i, s) => { const t = tur(s); return (gor[t] = (gor[t] || 0) + 1) === 1; }, sonra: async (s, iyi) => {
      if (!iyi || s.t === "esle") { await p.waitForTimeout(230); await foto(p, "20-yanlis-" + tur(s)); await olc(p, "şerit " + tur(s)); }
      const b = await p.$("[data-say]"); bekle(!b || s.yon === "yt", "Latince yazılan cevapta “Benimki de doğru” çıktı");      // dili bilmeyen bunu bilemez
      if (b && !sayilan) { await b.click(); sayilan = true; bekle(/Doğru sayıldı/.test(await metin(p)), "benimki de doğru çalışmadı"); }
      if (!say++) { await p.click("[data-bildir]"); await p.waitForSelector(".ortu.ac"); await foto(p, "21-hata-bildir"); bekle(!/Latince cümlede/.test(await p.innerText(".ortu")), "kullanıcıya Latince hatası soruluyor"); await p.click("[data-n='2']"); await p.waitForTimeout(350); }
    } });
    bekle(L.length > 18, "yanlışlar yeniden sorulmadı: " + L.length); bekle(/Bir daha bak/.test(await metin(p)), "yanlış listesi yok");
    await p.waitForTimeout(200); await foto(p, "22-yanlisli-sonuc"); await olc(p, "yanlışlı sonuç");
    const P = await profil(p); bekle(Object.values(P.rap).length === 2, "bildirimler kaydolmadı: " + Object.values(P.rap).length); await c.close();
  },
  async "okuma"() {
    const { c, p, ac } = await cihaz(); await ac(); await doldur(p, 26);
    await p.click("[data-s=okuma]"); await p.waitForTimeout(80); await foto(p, "30-okuma"); await p.click("[data-m]"); await p.waitForSelector(".okc");
    await p.click(".okc .c button >> nth=2"); await p.waitForTimeout(80); await foto(p, "31-metin-kelime"); bekle(/silva|orman/.test(await p.innerText("[data-serit]")), "kelime karşılığı çıkmadı");
    await olc(p, "metin"); await p.click("[data-k]"); await p.waitForSelector(".ortu.ac .kel"); await p.waitForTimeout(250); await p.goBack(); await p.waitForTimeout(300); bekle(!(await p.$(".ortu")), "geri tuşu pencereyi kapatmadı"); bekle(await p.$(".okm"), "geri tuşu metinden de çıkardı");
    await p.click("[data-tr]"); await foto(p, "32-metin-turkce"); await p.click("[data-soru]"); await oturum(p, { yanlis: i => i === 0 });
    const m = await metin(p); bekle(/Okuma bitti/.test(m) && /Aeneis/.test(m), "okuma sonucu yok: " + m.slice(0, 80)); await foto(p, "33-okuma-sonuc");
    await p.click("[data-yol]"); await p.waitForTimeout(150); bekle(/Okudun/.test(await metin(p)), "okuma listesine dönmedi"); await c.close();
  },
  async "tekrar"() {
    const { c, p, ac } = await cihaz(); await ac(); await doldur(p, 25, 6);
    const n = await p.evaluate(async () => (await import("./js/depo.js")).vadesiGelen()); bekle(n > 20, "vadesi gelen yok: " + n);
    await p.click("[data-s=tekrar]"); await p.waitForTimeout(80); await foto(p, "40-tekrar"); await p.click("[data-bas]"); const L = await oturum(p, { yanlis: i => i % 5 === 4 });
    bekle(L.length >= 15, "tekrar kısa: " + L.length); const n2 = await p.evaluate(async () => (await import("./js/depo.js")).vadesiGelen()); bekle(n2 < n - 10, `tekrar listesi azalmadı: ${n} → ${n2}`);
    await foto(p, "41-tekrar-sonuc"); await p.click("[data-yol]"); await p.waitForTimeout(150); bekle(await p.$("[data-bas]"), "tekrar ekranına dönmedi");
    for (const s of ["zayif", "cekim", "kelime"]) { await p.click(`.liste [data-s=${s}]`); const L = await oturum(p); bekle(L.length >= 3, `serbest ${s} kısa: ${L.length}`); await p.click("[data-yol]"); await p.waitForTimeout(120); }
    await c.close();
  },
  async "geri tuşu"() {
    const { c, p, ac } = await cihaz(); await ac(); await doldur(p, 7); const ekran = () => p.evaluate(async () => (await import("./js/yon.js")).simdi().ekran), geri = async () => { await p.goBack(); await p.waitForTimeout(320); };
    await p.click("#sekme [data-s=sozluk]"); await p.click("#sekme [data-s=ben]"); bekle(await ekran() === "ben", "sekme"); await geri(); bekle(await ekran() === "yol", "sekmeden geri Yol'a dönmedi: " + await ekran());
    await p.click("#sekme [data-s=ben]"); await p.click("[data-ayar]"); await p.waitForTimeout(60); await geri(); bekle(await ekran() === "ben", "ayarlardan geri"); await geri(); bekle(await ekran() === "yol", "ilerlemeden geri");
    await p.click("[data-basla]"); await p.waitForSelector(".soru");
    if (await ekran() === "not") await geri();
    await geri(); bekle(await ekran() === "yol" && !/soru kaldı/.test(await metin(p)), "cevap vermeden geri: " + await ekran());
    await p.click("[data-basla]"); await p.waitForSelector(".soru"); let s = await p.evaluate(() => DIL.soru);
    while (s.t === "tanit") { await p.click("[data-is]"); s = await p.evaluate(() => DIL.soru); }
    // yarım ders: geri tuşu onaysız çıkar, ders kaldığı yerden sürer, uygulama kapansa da
    const kalan = async () => +((await p.innerText("[data-basla]")).match(/(\d+) soru kaldı/) || [])[1], coz1 = async d => { let s = await p.evaluate(() => DIL.soru); while (s.t === "tanit") { await p.click("[data-is]"); s = await p.evaluate(() => DIL.soru); } await cevapla(p, s, d); };
    await cevapla(p, s, true); await geri(); bekle(await ekran() === "yol", "yarım dersten geri: " + await ekran()); const k1 = await kalan(); bekle(k1 > 5, "yolda devam düğmesi yok: " + k1); await foto(p, "50-yarim-ders");
    await p.click("[data-basla]"); await p.waitForSelector(".kald"); await foto(p, "51-kaldigin-yer"); await olc(p, "kaldığın yer"); await coz1(true); await coz1(false); await p.waitForTimeout(60); await p.reload(); await p.waitForSelector("[data-basla]");
    bekle(await kalan() === k1 - 1, `kapanınca kaldığı yer kayboldu: ${k1} → ${await kalan()}`);
    await p.click("[data-basla]"); await p.waitForSelector(".kald"); const L = await oturum(p); bekle(L.length > 5 && /Ders bitti/.test(await metin(p)), "yarım ders bitmedi");
    const g = await p.evaluate(async () => { const { gunToplam } = await import("./js/cekirdek/puan.js"), d = await import("./js/depo.js"); return { ...gunToplam(d.P, d.bugun()), yarim: d.YARIM }; }), [, sonuc] = (await metin(p)).match(/\/(\d+)\s/) || []; bekle(g.d + g.y === +sonuc, `günlük sayı ${g.d}+${g.y}, derste ${sonuc} soru`); bekle(g.yarim === null, "biten ders yarım duruyor");
    await p.click("[data-yol]"); await p.waitForTimeout(150); await p.click("[data-basla]"); await p.waitForSelector(".soru"); await coz1(true); await p.click("[data-kapat]"); await p.waitForTimeout(320); await p.click("[data-basla]"); await p.click(".kald button"); await p.waitForTimeout(100); bekle(!(await p.$(".kald")) && await p.evaluate(() => parseFloat(document.querySelector(".ilerleme i").style.width)) === 0, "baştan başla"); await p.click("[data-kapat]"); await p.waitForTimeout(320);
    bekle(await ekran() === "yol", "çık: " + await ekran());
    const u = await p.evaluate(() => history.state && history.state.d); bekle(u === 0, "geçmiş derinliği 0 değil: " + u);
    await p.click("#sekme [data-s=sozluk]"); await p.click("[data-w]"); await p.waitForSelector(".ortu.ac"); await p.waitForTimeout(260); await p.mouse.click(200, 20); await p.waitForTimeout(320); bekle(!(await p.$(".ortu")), "dışına dokununca kapanmadı"); bekle(await ekran() === "sozluk", "sözlükte kalmadı");
    await c.close();
  },
  async "çevrimdışı"() {
    const { c, p, ac } = await cihaz({ sw: true }); await ac(); await p.waitForTimeout(2500);      // yalnız bir kez açıldı, sonra internet gitti
    await c.setOffline(true); await p.reload(); await p.waitForSelector("#sekme button", { timeout: 5000 }).catch(() => bekle(false, "internetsiz açılmadı"));
    await gitEkran(p, "ders", { tur: "ders", id: "la04-1", no: 4 }); await oturum(p); bekle(/Ders bitti/.test(await metin(p)), "internetsiz ders çözülmedi");
    await p.reload(); await p.waitForSelector("#sekme button"); bekle((await profil(p)).dil.la.ders["la04-1"], "internetsiz ilerleme kaydolmadı");
    const q = await c.newPage(); await q.goto(URL_); await q.waitForSelector("#sekme button"); await q.evaluate(async () => (await import("./js/depo.js")).dersBitti("la04-2", 100)); await q.waitForTimeout(100);      // iki sekme
    await p.evaluate(async () => (await import("./js/depo.js")).dersBitti("la04-3", 100)); await p.waitForTimeout(150); const iki = (await profil(p)).dil.la.ders; bekle(iki["la04-2"] && iki["la04-3"], "iki sekme birbirini ezdi: " + Object.keys(iki)); await q.close();
    await c.setOffline(false); yeniSurum = true; await p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r.update(); }); await p.waitForTimeout(1500); yeniSurum = false;
    bekle(/Yeni sürüm indi/.test(await p.innerText("#bildirim")), "yeni sürüm haberi çıkmadı"); await p.click("#bildirim button"); await p.waitForSelector("#sekme button"); await p.waitForTimeout(300);
    const k = await p.evaluate(() => caches.keys()); bekle(k.filter(x => x.startsWith("dil-kabuk")).length === 1 && k.some(x => x.startsWith("dil-kabuk-x")), "eski kabuk silinmedi: " + k); bekle(k.every(x => x.startsWith("dil-")), "yabancı önbellek adı: " + k); await c.close();
  },
  async "senkron"() {
    const gist = { id: "g1", description: "Dil senkron", files: {} }; let istek = 0, var_ = false;
    const taklit = async c => c.route("https://api.github.com/**", async r => {
      istek++; const q = r.request(), u = new URL(q.url()), bas = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
      if (q.method() === "OPTIONS") return r.fulfill({ status: 204, headers: bas });
      if (q.headers().authorization !== "Bearer deneme") return r.fulfill({ status: 401, headers: bas, json: { message: "Bad credentials" } });
      if (u.pathname === "/gists" && q.method() === "GET") return r.fulfill({ headers: bas, json: var_ ? [{ id: gist.id, description: gist.description }] : [] });
      if (q.method() === "POST") { var_ = true; Object.assign(gist.files, q.postDataJSON().files); return r.fulfill({ headers: bas, json: gist }); }
      if (q.method() === "PATCH") for (const [a, f] of Object.entries(q.postDataJSON().files)) gist.files[a] = { content: f.content, truncated: false };
      return r.fulfill({ headers: bas, json: gist });
    });
    const kur = async (X, tok) => { await gitEkran(X.p, "ayarlar"); await X.p.waitForSelector("#sy-ad"); await X.p.fill("#sy-ad", "Deneme"); await X.p.fill("#sy-tok", tok); await X.p.click("form .d.ana"); await X.p.waitForTimeout(500); };
    const A = await cihaz(), B = await cihaz({ en: 800, boy: 1280 }); await taklit(A.c); await taklit(B.c); await A.ac(); await B.ac();
    await kur(A, "yanlis"); bekle(/geçersiz/.test(await A.p.innerText("#bildirim")), "yanlış anahtar uyarısı yok"); await A.p.goBack(); await A.p.waitForTimeout(100);
    await gitEkran(A.p, "ders", { tur: "ders", id: "la01-1", no: 1 }); await oturum(A.p); await A.p.click("[data-yol]"); await A.p.waitForTimeout(100);
    await gitEkran(B.p, "ders", { tur: "ders", id: "la02-1", no: 2 }); await oturum(B.p); await B.p.click("[data-yol]"); await B.p.waitForTimeout(100);
    await kur(A, "deneme"); await foto(A.p, "60-senkron"); await kur(B, "deneme"); await A.p.click("[data-e]"); await A.p.waitForTimeout(500);
    const a = await profil(A.p), b = await profil(B.p), s = x => JSON.stringify(x, (k, v) => v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v);
    bekle(a.dil.la.ders["la01-1"] && a.dil.la.ders["la02-1"], "iki cihazın dersleri birleşmedi"); bekle(s(a.dil.la.ders) === s(b.dil.la.ders), "dersler farklı"); bekle(s(Object.keys(a.dil.la.og).sort()) === s(Object.keys(b.dil.la.og).sort()), "öğeler farklı"); bekle(Object.keys(Object.values(a.gun)[0]).length === 2, "gün iki cihazı göstermiyor");
    bekle(!JSON.stringify(gist).includes('"deneme"') && !JSON.stringify(gist).includes("Bearer"), "anahtar gist'e sızdı"); const i0 = istek; await A.p.click("[data-e]"); await A.p.waitForTimeout(400); bekle(istek - i0 <= 2, "değişiklik yokken yazıyor: " + (istek - i0));
    await A.c.close(); await B.c.close();
  },
  async "claude.ai"() {
    // sayfa claude.ai'de: kayıt kişinin kendi alanında (db), ses ve indirme claude'dan. İki cihaz aynı kaydı paylaşır.
    const db = new Map(); let yazma = 0;
    const kur = async X => {
      await X.c.exposeFunction("__db", (is, yol, v) => { if (is === "oku") return [...db].filter(([k]) => k.startsWith(yol + "/")).map(([k, v]) => [k.slice(yol.length + 1), v]); yazma++; db.set(yol, v); });
      await X.c.addInitScript(() => {
        const don = o => { if (o && typeof o === "object") { Object.values(o).forEach(don); Object.freeze(o); } return o; }; window.__ses = []; window.__dosya = [];
        const Y = { db: { collection: y => { if (y.split("/").length % 2 === 0) throw new Error("yol belge"); return { get: async () => ({ metadata: { fromCache: !navigator.onLine }, docs: (await window.__db("oku", y)).map(([id, v]) => ({ id, exists: true, data: () => don(v) })) }), doc: id => ({ set: v => window.__db("yaz", y + "/" + id, JSON.parse(JSON.stringify(v))) }) }; } },
          user: { id: async () => "u1" }, tts: { speak: async (m, o) => { window.__ses.push([m, o]); }, stop() {} }, downloads: { save: async o => { window.__dosya.push(o); } } };
        window.claude = Object.freeze({ use: async ad => Y[ad] || null, hot: { snapshot: f => { window.__anlik = f; }, ready: f => { const a = sessionStorage.getItem("sicak"); sessionStorage.removeItem("sicak"); f(a ? JSON.parse(a) : {}); } } });
      });
    };
    const A = await cihaz(), B = await cihaz({ en: 800, boy: 1280 }); await kur(A); await kur(B); await A.ac(); await B.ac(); await A.p.waitForTimeout(300);
    await gitEkran(A.p, "ders", { tur: "ders", id: "la02-1", no: 2 }); bekle(await A.p.waitForSelector(".hop", { timeout: 3000 }).catch(() => 0), "claude sesi varken hoparlör yok");
    await A.p.click(".hop"); await A.p.waitForTimeout(80); const ses = await A.p.evaluate(() => window.__ses); bekle(ses.length === 1 && ses[0][1].language === "it", "ses: " + JSON.stringify(ses));
    await oturum(A.p); await A.p.click("[data-yol]"); await gitEkran(B.p, "ders", { tur: "ders", id: "la03-1", no: 3 }); await oturum(B.p); await B.p.click("[data-yol]");
    await A.p.waitForTimeout(7000); const y0 = yazma; await B.p.evaluate(async () => (await import("./js/senkron.js")).esitle()); await A.p.evaluate(async () => (await import("./js/senkron.js")).esitle()); await A.p.waitForTimeout(200);
    const a = await profil(A.p), b = await profil(B.p); for (const x of ["la02-1", "la03-1"]) bekle(a.dil.la.ders[x] && b.dil.la.ders[x], x + " iki cihazda yok"); bekle(yazma - y0 <= 7, "gereksiz yazma: " + (yazma - y0));
    bekle([...db.keys()].every(k => /^data\/users\/u1\/[a-z]+(-\d)?$/.test(k)), "yanlış yer: " + [...db.keys()]);
    const C = await cihaz(); await kur(C); await C.ac(); await C.p.waitForTimeout(600); bekle(/2\. ünite|II\. ünite|I\. ünite/.test(await metin(C.p)), "üçüncü cihaz açılmadı"); bekle((await profil(C.p)).dil.la.ders["la02-1"], "yeni cihaza kayıt gelmedi");
    await gitEkran(C.p, "ayarlar"); await C.p.waitForTimeout(150); bekle(/Claude hesabınla/.test(await metin(C.p)), "ayarlarda senkron yazısı yok"); await foto(C.p, "70-claude-ayarlar");
    await C.p.evaluate(() => sessionStorage.setItem("sicak", JSON.stringify(window.__anlik()))); await C.p.reload(); await C.p.waitForSelector("[data-yedek]", { timeout: 4000 }).catch(() => bekle(false, "yeni sürümde açık ekran geri gelmedi"));
    await C.p.click("[data-yedek]"); await C.p.waitForTimeout(100); bekle((await C.p.evaluate(() => window.__dosya)).length === 1, "yedek inmedi"); for (const X of [A, B, C]) await X.c.close();
  },
  async "ses"() {
    const X = await cihaz(), { c, p, ac } = X;
    await c.addInitScript(() => {
      window.__soy = []; window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
      Object.defineProperty(window, "speechSynthesis", { value: { getVoices: () => [{ lang: "en-US", name: "Google US" }, { lang: "it-IT", name: "Google italiano" }], speak: u => window.__soy.push([u.text, u.voice.lang, u.rate]), cancel() {}, addEventListener() {} } });
    });
    await ac(); await doldur(p, 12); await gitEkran(p, "ders", { tur: "ders", id: "la03-2", no: 3, tohum: "s" }); await p.waitForTimeout(400);
    let S = await p.evaluate(() => window.__soy); bekle(S.length === 1 && S[0][1] === "it-IT", "yeni kelime kendiliğinden okunmadı: " + JSON.stringify(S));
    await p.click(".hop"); await p.waitForTimeout(50); S = await p.evaluate(() => window.__soy); bekle(S.at(-1)[2] < .7, "ikinci dokunuş yavaş okumadı: " + JSON.stringify(S));
    await foto(p, "80-sesli-kelime"); const L = await oturum(p, { her: async s => { if (s.yon === "dinle") { await p.waitForTimeout(350); await foto(p, "81-dinle"); bekle((await p.evaluate(() => window.__soy)).length > 0, "dinleme sorusu okunmadı"); } } });
    bekle(L.includes("diz-dinle"), "dinleme sorusu gelmedi: " + [...new Set(L)]); await p.click("[data-yol]"); await p.waitForTimeout(100);
    await gitEkran(p, "metin", { id: "la05-m", no: 5 }); await p.waitForTimeout(150); await p.click("[data-oku='0']"); await p.waitForTimeout(50); bekle(/cam.lla/i.test((await p.evaluate(() => window.__soy)).at(-1)[0]), "metin okunmadı"); await foto(p, "82-sesli-metin"); await c.close();
  },
  async "yeni konular"() {
    // zamir, sum, sahip olmak, nötr, yalnız çoğul, seslenme: ekranda doğru görünüyor mu, eşdeğer biçimler sayılıyor mu?
    const { c, p, ac } = await cihaz(); await ac(); await doldur(p, 60);
    await p.click("#sekme [data-s=sozluk]");
    for (const [w, bek] of [["ego", /mihi/], ["se", /kendine/], ["arma", /armōrum/], ["sum", /erāmus|sumus/], ["habeo", /sahibim/], ["oppidum", /oppida/], ["dominus", /domine/]]) {
      await p.click(`[data-w="${w}"]`); await p.waitForSelector(".ortu.ac"); await p.waitForTimeout(260); const m = await p.innerText(".ortu"); bekle(bek.test(m), `${w} kartı: ${m.slice(0, 120)}`); bekle(!/undefined|null/.test(m), w + " kartında boş değer");
      await foto(p, "90-kelime-" + w); await olc(p, "kelime " + w); await p.goBack(); await p.waitForTimeout(280);
    }
    await gitEkran(p, "not", { no: 9 }); await p.waitForTimeout(120); await p.click("[data-den]"); await p.waitForSelector(".ortu.ac"); await p.waitForTimeout(260); await foto(p, "91-denetim"); await olc(p, "denetim"); await p.goBack(); await p.waitForTimeout(300); await p.goBack(); await p.waitForTimeout(100);
    // “Dün şehirdeydik”: fuimus da olur; “Arkadaşım, hep soruyorsun”: seslenme sona da gelir
    await p.evaluate(async () => (await import("./js/depo.js")).ayarla("klavye", true));
    for (const [y, yaz, sonuc] of [["Herī in oppidō erāmus.", "heri in oppido fuimus", /Bu da olur/], ["Amīce, semper rogās.", "semper rogas amice", /Sıra serbest/], ["In īnsulā numquam fuī.", "in insula numquam eram", /fu/]]) {
      const id = await p.evaluate(y => Object.values(DIL.G.K.c).find(c => c.y === y).id, y), iyi = !/numquam/.test(yaz);
      await gitEkran(p, "ders", { tur: "serbest", id: null, no: 9, sorular: [{ t: "yaz", tur: "cumle", yon: "ty", c: id, og: [] }] }); await p.waitForSelector("#cevap"); await p.fill("#cevap", yaz); await p.click("[data-is]"); await p.waitForSelector(".dalt.iyi,.dalt.kotu");
      bekle((await p.$(".dalt.iyi") !== null) === iyi, `${yaz}: ${iyi ? "doğru sayılmalıydı" : "yanlış sayılmalıydı"}`); bekle(sonuc.test(await p.innerText(".dalt")), `${yaz} açıklaması: ${await p.innerText(".dalt")}`); await p.waitForTimeout(220); await foto(p, "92-" + yaz.replace(/ /g, "-")); await p.goBack(); await p.waitForTimeout(150);
    }
    for (const [no, id] of [[6, "la06-m"], [7, "la07-m"], [8, "la08-m"], [9, "la09-m"]]) { await gitEkran(p, "metin", { id, no }); await p.waitForTimeout(150); await p.click("[data-tr]"); await foto(p, "93-" + id); await olc(p, id); await p.goBack(); await p.waitForTimeout(100); }
    await c.close();
  },
  async "görünüm"() {
    for (const [en, boy, tema] of [[360, 640, "light"], [412, 915, "dark"], [800, 1280, "light"], [1280, 800, "dark"], [740, 360, "light"]]) {
      ad = `görünüm ${en}×${boy} ${tema}`; const { c, p, ac } = await cihaz({ en, boy, tema }); await ac(); const e = `g-${en}-`;
      await olc(p, "ilk açılış"); await doldur(p, 13); await p.waitForTimeout(150); await foto(p, e + "yol"); await olc(p, "yol");
      for (const s of ["tekrar", "okuma", "sozluk", "ben"]) { await p.click(`#sekme [data-s=${s}]`); await p.waitForTimeout(120); await foto(p, e + s); await olc(p, s); }
      await gitEkran(p, "ayarlar"); await p.waitForTimeout(120); await foto(p, e + "ayarlar"); await olc(p, "ayarlar"); await p.goBack(); await p.waitForTimeout(100);
      for (const no of [1, 2, 3, 4, 5, 6, 7, 8, 9]) { await gitEkran(p, "not", { no }); await p.waitForTimeout(120); await foto(p, e + "not" + no); await olc(p, "not " + no); await p.goBack(); await p.waitForTimeout(100); }
      await gitEkran(p, "metin", { id: "la05-m", no: 5 }); await p.waitForTimeout(120); await foto(p, e + "metin"); await olc(p, "metin"); await p.goBack(); await p.waitForTimeout(100);
      const gor = new Set(); await gitEkran(p, "ders", { tur: "ders", id: "la05-4", no: 5, tohum: "g" });
      await oturum(p, { her: async s => { const t = tur(s); if (gor.has(t)) return; gor.add(t); await p.waitForTimeout(80); await foto(p, e + "soru-" + t); await olc(p, "soru " + t); }, sonra: async s => { const t = "s-" + tur(s); if (gor.has(t)) return; gor.add(t); await p.waitForTimeout(230); await olc(p, "şerit " + tur(s)); } });
      await p.waitForTimeout(100); await foto(p, e + "sonuc"); await olc(p, "sonuç"); await c.close();
    }
  },
};
const t0 = Date.now();
for (const [a, f] of Object.entries(SENARYO)) {
  if (TEK && !a.includes(TEK)) continue;
  ad = a; const n = sorun.length, t = Date.now(); console.log(a);
  try { await f(); } catch (e) { bekle(false, "senaryo durdu: " + String(e.message).split("\n")[0] + " " + (e.stack || "").split("\n").find(x => x.includes("dene.mjs"))); }
  if (sorun.length === n) console.log(`  tamam (${((Date.now() - t) / 1000).toFixed(1)} sn)`);
}
await tarayici.close(); sunucu.close();
console.log(sorun.length ? `\n${sorun.length} sorun` : `\nsorun yok (${Math.round((Date.now() - t0) / 1000)} sn)`);
process.exit(sorun.length ? 1 : 0);
