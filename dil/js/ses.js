// Seslendirme. Sıra: tarayıcının ses motoru (dilin kendi sesi) -> claude.ai'nin sesi -> yok (hoparlör düğmeleri gizlenir).
import { DILLER } from "./cekirdek/diller.js";

let sesler = [], claudeSes = null, hazirF = () => {};
const S = globalThis.speechSynthesis;
const bul = kod => { const L = DILLER[kod].ses.diller; for (const d of L) { const v = sesler.filter(v => v.lang.replace("_", "-").toLowerCase().startsWith(d.toLowerCase())); if (v.length) return v.find(x => /google|natural|enhanced|premium/i.test(x.name)) || v.find(x => x.default) || v[0]; } return null; };
export const sesVar = kod => !!((S && bul(kod)) || claudeSes);
/** Dokunulmadan da okusun mu? Yalnız cihazın kendi sesi varsa; claude.ai'nin sesi yalnız istenince konuşur. */
export const kendiliginden = kod => !!(S && bul(kod));

export async function sesBaslat(f) {
  hazirF = f;
  if (S) { const al = () => { const n = sesler.length; sesler = S.getVoices() || []; if (sesler.length !== n) hazirF(); }; al(); S.addEventListener ? S.addEventListener("voiceschanged", al) : (S.onvoiceschanged = al); setTimeout(al, 800); setTimeout(al, 3000); }
  const c = globalThis.claude;
  if (c && typeof c.use === "function") try { claudeSes = await c.use("tts"); if (claudeSes) hazirF(); } catch (e) { claudeSes = null; }
}
let son = { m: "", t: 0 };
/** Aynı metne arka arkaya dokununca yavaş okur. */
export async function soyle(metin, kod) {
  const D = DILLER[kod].ses, y = D.yaz ? D.yaz(metin) : metin, v = S && bul(kod);
  const yavas = son.m === metin && Date.now() - son.t < 6000 && !son.y; son = { m: metin, t: Date.now(), y: yavas };
  try {
    if (v) { S.cancel(); const u = new SpeechSynthesisUtterance(y); u.voice = v; u.lang = v.lang; u.rate = yavas ? .55 : .85; S.speak(u); return true; }
    if (claudeSes) { await claudeSes.speak(y, { language: D.diller[0].slice(0, 2), rate: yavas ? .7 : .9 }); return true; }
  } catch (e) { if (e && e.code === "not_granted") { claudeSes = null; hazirF(); } /* yoksa durduruldu ya da sınırlandı */ }
  return false;
}
export const sus = () => { try { S && S.cancel(); claudeSes && claudeSes.stop && claudeSes.stop(); } catch (e) { /* önemsiz */ } };
