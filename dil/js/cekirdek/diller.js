// Dile özel ayarlar. Yeni dil: buraya bir kayıt, icerik/diller.yaml'a durum: acik, icerik/<kod>/ altına üniteler.
import { italyancaYaz } from "./latince.js";

export const KISI = { "1s": "ben", "2s": "sen", "3s": "o", "1p": "biz", "2p": "siz", "3p": "onlar" };
export const KISILER = Object.keys(KISI);

export const DILLER = {
  la: {
    serbest: true,                                    // sıra serbest, ekler belirleyici
    tuslar: [],                                       // uzunluk işareti istenmez; tuş satırı gereksiz
    ses: { diller: ["it-IT", "it"], yaz: italyancaYaz, aciklama: "Latince için ses motoru yok; klasik okunuşa göre yazılmış metni İtalyanca ses okur." },
    zaman: {
      praes: ["praesens", "şimdiki zaman"], impf: ["imperfectum", "geçmişte süren"], fut: ["futurum", "gelecek zaman"],
      perf: ["perfectum", "bitmiş geçmiş"], plup: ["plusquamperfectum", "daha önce bitmiş"], futp: ["futurum perfectum", "gelecekte bitmiş"],
    },
    haller: ["nom", "gen", "dat", "acc", "abl", "voc"],
    hal: { nom: ["nominativus", "yalın"], gen: ["genetivus", "-in"], dat: ["dativus", "-e"], acc: ["accusativus", "-i"], abl: ["ablativus", "ile, -den, -de"], voc: ["vocativus", "seslenme"] },
    halSira: ["nom", "acc", "gen", "dat", "abl", "voc"],
  },
  ru: {
    serbest: true,
    tuslar: [..."абвгдеёжзийклмнопрстуфхцчшщъыьэюя"],
    ses: { diller: ["ru-RU", "ru"], yaz: s => s.replace(/\u0301/g, "") },
    haller: ["nom", "gen", "dat", "acc", "ins", "loc"],
  },
  it: { serbest: false, tuslar: ["à", "è", "é", "ì", "ò", "ù"], ses: { diller: ["it-IT", "it"] } },
  en: { serbest: false, tuslar: [], ses: { diller: ["en-GB", "en-US", "en"] } },
};

const SAYI = { s: "tekil", p: "çoğul" };
/** 'praes.3p' -> "onlar, praesens" · 'acc.p' -> "accusativus, çoğul" */
export function etiketAd(dil, e) {
  const D = DILLER[dil], [a, b] = e.split(".");
  if (D.zaman && D.zaman[a]) return `${KISI[b]}, ${D.zaman[a][0]}`;
  if (D.hal && D.hal[a]) return `${D.hal[a][0]}, ${SAYI[b]}`;
  return "";
}
export const zamanAd = (dil, z) => DILLER[dil].zaman[z];
export const halAd = (dil, h) => DILLER[dil].hal[h];
