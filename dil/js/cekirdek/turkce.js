// Türkçe ek yardımcıları (ünlü uyumu, ünsüz benzeşmesi). İsim ve fiil çekiminin tamamı derlemede yapılır: arac/turkce.py.
const sade = s => s.normalize("NFD").replace(/[\u0304\u0300\u0301]/g, "").normalize("NFC").toLocaleLowerCase("tr");   // uzunluk çizgisi uyumu bozmasın
const sonUnlu = s => { const m = sade(s).match(/[aeıioöuü](?!.*[aeıioöuü])/); return m ? m[0] : "e"; };
const ince = s => "eiöü".includes(sonUnlu(s)), unluBiter = s => /[aeıioöuü]$/.test(sade(s)), sert = s => /[fstkçşhp]$/i.test(s);

/** Özel ada ayrılma ve yönelme eki: Rōma'dan, Trēs Tabernae'den; Arīcia'ya, Fundī'ye */
export const den = s => `${s}'${sert(s) ? "t" : "d"}${ince(s) ? "e" : "a"}n`;
export const ye = s => `${s}'${unluBiter(s) ? "y" : ""}${ince(s) ? "e" : "a"}`;
/** Latince -> Latinceye, Rusça -> Rusçada */
export const dilE = ad => ad + "y" + (ince(ad) ? "e" : "a");
export const dilDe = ad => ad + "d" + (ince(ad) ? "e" : "a");
/** orman -> ormanda, yol -> yolda, kitap -> kitapta */
export const bulunma = s => `${s}${sert(s) ? "t" : "d"}${ince(s) ? "e" : "a"}`;
