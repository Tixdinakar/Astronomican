// Birim denemeleri: node arac/birim.mjs  (ts-fsrs varsa zamanlayıcıyı onunla da karşılaştırır: npm i ts-fsrs)
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import * as T from "../js/cekirdek/tekrar.js";
import * as L from "../js/cekirdek/latince.js";
import * as M from "../js/cekirdek/metin.js";
import * as A from "../js/cekirdek/alistirma.js";
import * as O from "../js/cekirdek/oturum.js";
import { rasgele } from "../js/cekirdek/rasgele.js";
import * as Kr from "../js/kurs.js";
import * as P from "../js/cekirdek/profil.js";
import * as Pu from "../js/cekirdek/puan.js";
import * as Tr from "../js/cekirdek/turkce.js";
import { anlamC } from "../js/aciklama.js";

const kok = new URL("../", import.meta.url);
Kr.getirici(async y => JSON.parse(readFileSync(new URL("veri/" + y, kok), "utf8")));
let n = 0; const dene = (ad, f) => { f(); n++; console.log("  ✓", ad); };

// ---------- zamanlayıcı ----------
try {
  const { FSRS } = await import(process.env.TSFSRS || "ts-fsrs");
  const f = new FSRS({});
  dene("FSRS-6, ts-fsrs ile aynı sonuç", () => {
    const r = rasgele(1);
    for (let k = 0; k < 400; k++) {
      let h = null, b = null;
      for (let i = 0; i < 12; i++) {
        const g = 1 + r.tam(4), gun = i ? 1 + r.tam(60) : 0;
        h = T.sonraki(h, gun, g); b = f.next_state(b && { stability: b.stability, difficulty: b.difficulty }, gun, g);
        assert.ok(Math.abs(h.s - b.stability) < 1e-3 * Math.max(1, b.stability), `s ${h.s} ${b.stability}`);
        assert.ok(Math.abs(h.d - b.difficulty) < 1e-3, `d ${h.d} ${b.difficulty}`);
        assert.equal(T.aralik(b.stability), f.next_interval(b.stability, 0));
      }
    }
  });
} catch (e) { if (e.code !== "ERR_MODULE_NOT_FOUND") throw e; console.log("  – ts-fsrs yok, karşılaştırma atlandı"); }
dene("aynı gün içinde sıra ve sayı sonucu değiştirmez", () => {
  const k = T.isle(null, 100, 3, 1);
  const a = T.isle(T.isle(T.isle(k, 104, 3, 2), 104, 1, 3), 104, 3, 4), b = T.isle(k, 104, 1, 4);
  assert.deepEqual([a.s, a.d, a.n, a.l, a.v], [b.s, b.d, b.n, b.l, b.v]);
  assert.equal(a.l, 1); assert.equal(a.v, 105);
  assert.equal(T.sadelestir(a, 105).o, undefined);
});

// ---------- profil ----------
const rp = t => {
  const r = rasgele("p" + t), p = P.bosProfil(), D = P.dilBolumu(p, "la");
  for (let i = 0; i < 12; i++) if (r() < .7) { let k = null; for (let j = 0; j < 1 + r.tam(3); j++) k = T.isle(k, 100 + j * 3 + r.tam(2), 1 + r.tam(3), 1000 + r.tam(50)); D.og["w:" + i] = k; }
  for (let i = 0; i < 5; i++) if (r() < .6) D.ders["d" + i] = { n: 1 + r.tam(4), b: r.tam(100), at: 1000 + r.tam(50) };
  for (let i = 0; i < 6; i++) if (r() < .7) p.gun[100 + i] = { ["c" + r.tam(2)]: { x: r.tam(60), s: r.tam(900) } };
  if (r() < .5) p.ayar.hedef = { v: r.tam(5) * 10, at: 1000 + r.tam(50) };
  if (r() < .3) D.sifir = 1000 + r.tam(30);
  return p;
};
const sirali = x => JSON.stringify(x, (k, v) => v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v);
dene("profil birleştirme: sıra önemsiz, tekrar zararsız", () => {
  for (let t = 0; t < 300; t++) {
    const [a, b, c] = [rp(t), rp(t + 1e3), rp(t + 2e3)], B = P.birlestir;
    assert.equal(sirali(B(a, b)), sirali(B(b, a))); assert.equal(sirali(B(B(a, b), c)), sirali(B(a, B(b, c)))); const x = B(a, b); assert.equal(sirali(B(x, x)), sirali(x)); assert.equal(sirali(B(x, a)), sirali(x));
  }
});
dene("profil parçala/topla kayıpsız", () => { for (let t = 0; t < 100; t++) { const a = rp(t); assert.equal(sirali(P.topla(JSON.parse(JSON.stringify(P.parcala(a, 0))))), sirali(a)); } });
dene("seri: haftada bir gün ara, sınav modu, bugün", () => {
  const p = P.bosProfil(), g = (...L) => { p.gun = Object.fromEntries(L.map(n => [n, { c: { x: 15 } }])); return p; };
  const pzt = 20815;                                                         // 28 Aralık 2026, Pazartesi
  assert.equal(new Date(pzt * 864e5).getUTCDay(), 1);
  assert.equal(Pu.seri(g(), pzt), 0); assert.equal(Pu.seri(g(pzt), pzt), 1); assert.equal(Pu.seri(g(pzt), pzt + 1), 1);
  assert.equal(Pu.seri(g(pzt, pzt + 1, pzt + 3), pzt + 3), 3);               // Çarşamba boş, izinli
  assert.equal(Pu.seri(g(pzt, pzt + 2, pzt + 4), pzt + 4), 2);               // aynı hafta iki boş gün: seri kopar
  assert.equal(Pu.seri(g(pzt), pzt + 9), 0);
  p.ayar.sinavlar = { v: [[pzt + 1, pzt + 14]], at: 1 }; p.gun = { [pzt]: { c: { x: 12 } }, [pzt + 15]: { c: { x: 12 } } }; assert.equal(Pu.seri(p, pzt + 15), 2);
});

// ---------- Latince ----------
dene("hece ve vurgu", () => {
  const V = { puella: "pu-EL-la", "amīcus": "a-MĪ-cus", dominus: "DO-mi-nus", "rēgīna": "rē-GĪ-na", "fēmina": "FĒ-mi-na", agricola: "a-GRI-co-la", epistula: "e-PIS-tu-la", sagitta: "sa-GIT-ta",
    "imperātor": "im-pe-RĀ-tor", aqua: "A-qua", hasta: "HAS-ta", "cantāre": "can-TĀ-re", "fābula": "FĀ-bu-la", iam: "IAM", "nōn": "NŌN", "cantābāmus": "can-tā-BĀ-mus", "cantāverant": "can-TĀ-ve-rant",
    aurum: "AU-rum", "victōria": "vic-TŌ-ri-a", philosophia: "phi-lo-SO-phi-a", "Caesar": "CAE-sar", "Iūlius": "IŪ-li-us", via: "VI-a", "fīliae": "FĪ-li-ae", "hodiē": "HO-di-ē", "anteā": "AN-te-ā", integra: "IN-te-gra", maior: "MA-ior" };
  for (const [k, b] of Object.entries(V)) assert.equal(L.hecele(k).map((h, i) => i === L.vurgu(k) ? h.m.toUpperCase() : h.m).join("-"), b);
});
dene("okunuş ve ses yazımı", () => {
  const ok = k => L.okunus(k).map(x => x[0]).join("·");
  assert.equal(ok("vocō"), "wo·kō"); assert.equal(ok("Cicerō"), "ki·ke·rō"); assert.equal(ok("aqua"), "a·kwa"); assert.equal(ok("Caesar"), "kay·sar"); assert.equal(ok("Iūlius"), "yū·li·us");
  assert.equal(L.italyancaYaz("Rēgīna puellam vocat."), "reghìna puèllam uòcat.");
  assert.equal(L.italyancaYaz("Camilla in silvā habitat."), "camìlla in sìlua hàbitat.");
});

// ---------- cevap denetimi ----------
const dz = await Kr.dizin(), K = await Kr.kursYukle(dz.diller[0]);
await Kr.uniteyeKadar(K, 99);
const bil = new Set(Object.values(K.k).flatMap(w => w.f ? Object.values(w.f).flat().map(b => M.sade(A.duz(b), "la")) : [M.sade(w.l, "la")]));
const c = y => Object.values(K.c).find(x => x.y === y) || assert.fail(y);
const H = (ce, y, o) => M.denetleHedef(ce, c(y), "la", { serbest: true, bilinen: bil, yazili: true, ...o });
dene("Latince cümle: uzunluk işareti, büyük harf, u/v önemsiz", () => {
  assert.ok(H("regina puellam uocat", "Rēgīna puellam vocat.").dogru);
  assert.ok(H("Rēgīna puellam vocat!", "Rēgīna puellam vocat.").dogru);
});
dene("Latince cümle: serbest sıra, bağlı kelimeler", () => {
  const x = H("puellam regina vocat", "Rēgīna puellam vocat."); assert.ok(x.dogru && x.baskaSira);
  assert.ok(H("in silva puella ambulat", "Puella in silvā ambulat.").dogru);
  assert.ok(!H("puella silva in ambulat", "Puella in silvā ambulat.").dogru);
  assert.ok(!H("non puella in silva ambulat", "Puella in silvā ambulat.").dogru);
  assert.ok(H("puella et regina ambulant", "Rēgīna et puella ambulant.").dogru);
  assert.ok(!H("et regina puella ambulant", "Rēgīna et puella ambulant.").dogru);
  assert.ok(H("reginae filia cantat", "Fīlia rēgīnae cantat.").dogru);
  assert.ok(!H("saltamus et cantamus", "Cantāmus et saltāmus.").dogru);
  assert.ok(!H("semper non pugnamus", "Nōn semper pugnāmus.").dogru);
});
dene("Latince cümle: ek hatası hatadır, gövdede bir harf kaymadır", () => {
  const x = H("regina puella vocat", "Rēgīna puellam vocat."); assert.ok(!x.dogru); assert.deepEqual(x.eksik, [1]);
  assert.ok(!H("cantamur", "Cantāmus.").dogru); assert.ok(!H("cantatis", "Cantāmus.").dogru);
  const y = H("regina feminnas laudavit", "Rēgīna fēminās laudāvit."); assert.ok(y.dogru && y.kaymalar.length === 1);
});
dene("Latince cümle: seslenme yer değiştirir, eram ile fuī birbirinin yerine geçer, quoque ayrılmaz", () => {
  assert.ok(H("semper rogas, amice", "Amīce, semper rogās.").dogru); assert.ok(H("semper, amice, rogas", "Amīce, semper rogās.").dogru);
  assert.ok(!H("nautae in patria sunt", "In īnsulā numquam fuī.").dogru);
  const x = H("heri in oppido fuimus", "Herī in oppidō erāmus."); assert.ok(x.dogru); assert.equal(x.baska, "fuimus");
  assert.ok(!H("in insula numquam eram", "In īnsulā numquam fuī.").dogru);        // "bulunmadım" yalnız fuī
  assert.ok(H("poeta quoque magister erat", "Magister quoque poēta erat.").dogru === false); assert.ok(H("poeta magister quoque erat", "Magister quoque poēta erat.").dogru);
  assert.ok(H("regina sagittas habebat, sed non pugnavit", "Rēgīna sagittās habuit, sed nōn pugnāvit.").dogru);
});
dene("Türkçe karşılık: çeviri listesi, büyük İ/I, kesme", () => {
  const t = c("Semper labōrās.").tr;
  assert.equal(M.denetleTurkce("hep çalışıyorsun", t).dogru, true);
  assert.equal(M.denetleTurkce("Her zaman çalışıyor", t).dogru, false);
  assert.ok(M.denetleTurkce("Camillayı ormanda", ["Camilla'yı ormanda."]).dogru);
  assert.ok(M.denetleTurkce("ISPARTA İZMİR", ["ısparta izmir"]).dogru);
});

// ---------- içerik ve üreteç ----------
const sorular = [];
dene("Türkçe ekler ve edatla gelen anlam", () => {
  for (const [f, x, y] of [["den", "Rōma", "Rōma'dan"], ["den", "Trēs Tabernae", "Trēs Tabernae'den"], ["den", "Forum Appiī", "Forum Appiī'den"], ["ye", "Arīcia", "Arīcia'ya"], ["ye", "Fundī", "Fundī'ye"], ["ye", "Forum Appiī", "Forum Appiī'ye"],
    ["dilE", "Latince", "Latinceye"], ["dilE", "Rusça", "Rusçaya"], ["dilDe", "Rusça", "Rusçada"], ["bulunma", "orman", "ormanda"], ["bulunma", "yol", "yolda"], ["bulunma", "ormanlar", "ormanlarda"], ["bulunma", "kitap", "kitapta"], ["bulunma", "köy", "köyde"]]) assert.equal(Tr[f](x), y);
  const c = Object.values(K.c), bul = (la, m) => { const x = c.find(x => x.y === la); return anlamC(K, x, x.p.findIndex(p => p[0] === m)); };
  assert.equal(bul("Puella in silvā ambulat.", "silvā"), "ormanda"); assert.equal(bul("Fēmina cum fīliā cantat.", "fīliā"), "kızla"); assert.equal(bul("Rēgīna hastā pugnat.", "hastā"), "mızrakla / mızraktan"); assert.equal(bul("Cum puellīs saltāmus.", "puellīs"), "kızlarla");
});
dene("her cümlenin kendi çevirisi ve kendi sırası doğru sayılır", () => {
  for (const x of [...Object.values(K.c), ...Object.values(K.m).flatMap(m => m.cumle)]) {
    assert.ok(M.denetleHedef(x.y, x, "la", { serbest: true, bilinen: bil, yazili: true }).dogru, x.y);
    for (const t of x.tr) assert.ok(M.denetleTurkce(t, x.tr).dogru, t);
  }
});
dene("bütün dersler, sınavlar ve tekrarlar kurulur; her soru çözülebilir", () => {
  const bak = (s, yer) => {
    sorular.push([s, yer]);
    if (s.t === "sec") {
      assert.ok(s.x.length >= 4, `${yer}: ${s.x.length} şık · ${JSON.stringify(s)}`); assert.equal(new Set(s.x).size, s.x.length, yer);
      assert.ok(s.d >= 0 && s.d < s.x.length, yer); assert.ok(s.x.every(Boolean), yer + JSON.stringify(s));
    }
    if (s.t === "diz") {
      const x = K.c[s.c], bek = s.yon === "yt" ? A.trParca(x.tr[0]) : x.p.map(p => p[0]), dil = s.yon === "yt" ? "tr" : "la";
      const kalan = s.tas.map(m => M.sade(m, dil)); for (const b of bek) { const i = kalan.indexOf(M.sade(b, dil)); assert.ok(i >= 0, `${yer}: taş eksik ${b}`); kalan.splice(i, 1); }
      assert.ok(kalan.length >= 2, `${yer}: çeldirici az ${s.tas}`); assert.equal(new Set(s.tas.map(m => M.sade(m, dil))).size + (bek.length - new Set(bek.map(b => M.sade(b, dil))).size), s.tas.length, `${yer} ${s.tas}`);
    }
    if (s.t === "yaz" && s.tur !== "cumle") assert.ok(s.soru && s.kabul.every(Boolean), yer);
    if (s.t === "cekim") { const d = s.bos.map(e => A.duz(A.bicim(K, K.k[s.k], e))); for (const b of d) assert.ok(s.tas.includes(b), yer); }
    if (s.t === "esle") assert.ok(s.c.length >= 4 && new Set(s.sag).size === s.sag.length, yer + " eşleştirme " + s.c.length);
    if (s.t === "vurgu") assert.equal(s.h.join(""), s.m);
    for (const o of s.og) assert.ok(K.k[o.slice(2)] || K.n[o.slice(2)], o);
  };
  let enAz = 99, enCok = 0;
  for (let t = 0; t < 40; t++) for (const id of K.sira) for (const no of [0, 1]) {
    const q = O.dersKur(K, id, { no, r: rasgele(`${id}${t}${no}`), ses: t % 2 === 0, klavye: t % 3 === 0 });
    q.forEach(s => bak(s, `${id} (${t})`)); enAz = Math.min(enAz, q.length); enCok = Math.max(enCok, q.length);
  }
  console.log(`    ders uzunluğu ${enAz}–${enCok} soru`);
  for (let t = 0; t < 40; t++) for (const u of K.acik) { const q = O.sinavKur(K, u.no, { r: rasgele(t + u.id) }); q.forEach(s => bak(s, `sınav ${u.no}`)); assert.ok(q.length >= 13, `sınav ${u.no}: ${q.length}`); }
  const biten = Object.fromEntries(K.sira.map(x => [x, 1]));
  for (let t = 0; t < 60; t++) {
    const r = rasgele(t), og = {};
    for (const a of [...Object.values(K.k).filter(w => !w.oz).map(w => "w:" + w.id), ...K.nokta.map(x => "g:" + x.id)]) if (r() < .5) og[a] = { s: 1 + r() * 80, d: 5, t: 90, n: 2, l: r.tam(3), v: 95 + r.tam(10) };
    const q = O.tekrarKur(K, og, biten, 100, { r, ses: true, klavye: t % 2 === 0 }); const vad = Object.values(og).filter(k => k.v <= 100).length; assert.ok(q.length >= Math.min(6, vad / 3), `tekrar ${q.length} soru, ${vad} öğe`); q.forEach(s => bak(s, "tekrar"));
    for (const tur of ["zayif", "cekim", "dinle", "kelime"]) O.serbestKur(K, og, biten, tur, { r }).forEach(s => bak(s, tur));
  }
});
dene("şıklı sorularda ikinci bir doğru cevap yok", () => {
  for (const [s, yer] of sorular) {
    if (s.t !== "sec" || s.tur === "hazir") continue;
    if (s.tur === "bosluk") { const ya = (K.c[s.c].ya || []).filter(x => x[0] === s.i).map(x => x[1].toLowerCase()); assert.ok(!s.x.some(x => ya.includes(x.toLowerCase())), `${yer}: ${K.c[s.c].y} ${s.x}`); }
    if (s.tur === "bicim" && A.esdeger(K.k[s.k], s.e)) {       // “idik” sorulurken fuimus, fuimus sorulurken “idik” şık olamaz
      const w = K.k[s.k], x = A.esdeger(w, s.e), yanlis = s.yon === "ty" ? A.duz(A.bicim(K, w, x)) : A.anlam(K, w, x); assert.ok(!s.x.includes(yanlis), `${yer}: ${s.soru} → ${s.x}`);
    }
    if (s.tur === "bicim" && s.yon === "ty") {               // "şarkı söylüyorduk" -> yalnız bir şık bu anlamı taşır
      const w = K.k[s.k], tum = Object.keys(w.f).flatMap(z => w.f[z].map((b, i) => [A.duz(b), w.tr[z][i]]));
      const uyan = s.x.filter(x => tum.some(([b, a]) => b === x && a === s.soru)); assert.equal(uyan.length, 1, `${yer}: ${s.soru} → ${uyan}`);
    }
    if (s.tur === "bicim" && s.yon === "yt") {
      const w = K.k[s.k], an = new Set(Object.keys(w.f).flatMap(z => w.f[z].map((b, i) => A.duz(b) === s.soru ? w.tr[z][i] : null)).filter(Boolean));
      assert.equal(s.x.filter(x => an.has(x)).length, 1, `${yer}: ${s.soru} → ${s.x}`);
    }
  }
});
const say = {}; for (const [s] of sorular) { const a = s.t + (s.tur ? ":" + s.tur : "") + (s.yon ? ":" + s.yon : ""); say[a] = (say[a] || 0) + 1; }
console.log("    türler:", Object.entries(say).map(([a, b]) => `${a} ${b}`).join(", "));
console.log(`${n} deneme geçti, ${sorular.length} soru denetlendi`);
