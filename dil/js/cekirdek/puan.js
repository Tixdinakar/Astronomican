// Gün, seri ve hedef. Gün numarası tekrar.js › gunNo (gece 04.00'e kadar önceki gün).
export const SERI_ESIK = 10;                       // bir günün sayılması için puan (bir ders ya da bir tekrar)
const top = g => Object.values(g || {}).reduce((t, c) => { for (const k in c) t[k] = (t[k] || 0) + c[k]; return t; }, {});
/** x puan, s saniye, d doğru, y yanlış, o oturum */
export const gunToplam = (P, n) => ({ x: 0, s: 0, d: 0, y: 0, o: 0, ...top(P.gun[n]) });
export const calisti = (P, n) => gunToplam(P, n).x >= SERI_ESIK;
const hafta = n => Math.floor((n + 3) / 7);          // 1 Ocak 1970 Perşembe: Pazartesi başlayan hafta
/** Sınav modu açıkken geçen günler ne sayılır ne bozar. aralik: [ilk gün, son gün] listesi */
export const sinavda = (P, n) => ((P.ayar.sinavlar && P.ayar.sinavlar.v) || []).some(([a, b]) => n >= a && n <= b);
/** Haftada bir gün ara serbest. Bugün henüz çalışılmadıysa seri bozulmaz. */
export function seri(P, bugun) {
  const izin = new Set(); let n = 0, g = bugun;
  if (!calisti(P, g)) g--;
  for (let i = 0; i < 4000; i++, g--) {
    if (calisti(P, g)) { n++; continue; }
    if (sinavda(P, g)) continue;
    const h = hafta(g); if (izin.has(h)) break; izin.add(h);
    if (!n) { let bos = true; for (let j = 1; j < 7; j++) if (calisti(P, g - j)) { bos = false; break; } if (bos) break; }
  }
  return n;
}
/** Oturum puanı: ders 10, sınav 20, okuma 5; hatasızsa yarısı kadar fazla. Tekrarda soru başına 1. */
export const oturumPuan = (tur, dogru, toplam) => {
  const oran = toplam ? dogru / toplam : 0;
  if (tur === "tekrar" || tur === "serbest") return Math.max(5, Math.min(20, dogru));
  const t = { ders: 10, sinav: 20, metin: 5 }[tur] || 5;
  return t + (oran === 1 ? Math.round(t / 2) : 0);
};
