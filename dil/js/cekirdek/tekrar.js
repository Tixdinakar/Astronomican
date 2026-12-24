// Aralıklı tekrar: FSRS-6 (open-spaced-repetition, varsayılan ağırlıklar). arac/birim.mjs ts-fsrs ile karşılaştırır.
// Kayıt: {s: kalıcılık (gün), d: zorluk 1–10, t: son tekrar günü, n: tekrar sayısı, l: unutma, v: sıradaki gün, at: ms}
// Aynı gün içinde kaç kez sorulursa sorulsun kayıt güne girerkenki hâlden hesaplanır (o) ve günün en düşük notu geçer (g):
// bir derste beş kez görülen kelime beş gün atlamaz.
const W = [0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542];
const UNUT = -W[20], CARPAN = Math.pow(0.9, 1 / UNUT) - 1;
const kis = (x, a, b) => Math.min(Math.max(x, a), b);

export const hatirlama = (gun, s) => Math.pow(1 + CARPAN * gun / s, UNUT);
export const aralik = (s, hedef = 0.9) => kis(Math.round(s / CARPAN * (Math.pow(hedef, 1 / UNUT) - 1)), 1, 3650);
const zorluk0 = g => kis(W[4] - Math.exp((g - 1) * W[5]) + 1, 1, 10);

export function sonraki(h, gun, g) {
  if (!h) return { s: Math.max(W[g - 1], 0.1), d: zorluk0(g) };
  const { s, d } = h, r = hatirlama(gun, s);
  let y;
  if (g === 1) {
    const unuttu = W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp((1 - r) * W[14]);
    y = Math.min(s / Math.exp(W[17] * W[18]), unuttu);
  } else {
    y = s * (1 + Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) * (Math.exp((1 - r) * W[10]) - 1) * (g === 2 ? W[15] : 1) * (g === 4 ? W[16] : 1));
  }
  const ham = d + -W[6] * (g - 3) * (10 - d) / 9;
  const d0 = W[4] - Math.exp(3 * W[5]) + 1;
  return { s: kis(y, 0.001, 36500), d: kis(W[7] * d0 + (1 - W[7]) * ham, 1, 10) };
}

const yuv = x => Math.round(x * 1000) / 1000;
/** Bir öğenin bugünkü sonucunu işler. gun: gün numarası, not: 1 bilemedi, 2 zorlandı, 3 bildi. */
export function isle(k, gun, not, at = Date.now()) {
  const ayni = k && k.t === gun;
  const once = ayni ? k.o || null : k ? { s: k.s, d: k.d, t: k.t, n: k.n, l: k.l || 0 } : null;
  const g = ayni ? Math.min(k.g, not) : not;
  const y = sonraki(once, once ? Math.max(1, gun - once.t) : 0, g);
  const o = { s: yuv(y.s), d: yuv(y.d), t: gun, n: (once ? once.n : 0) + 1, l: (once ? once.l : 0) + (g === 1 && once ? 1 : 0), g, at };
  o.v = gun + aralik(o.s);
  if (once) o.o = once;
  return o;
}
/** Eski günün ara bilgisini atar (kayıt küçük kalsın). */
export function sadelestir(k, bugun) {
  if (k.t < bugun && (k.o || k.g)) { const { o, g, ...y } = k; return y; }
  return k;
}
export const vadeli = (k, bugun) => k.v <= bugun;
/** 0–4: yeni, taze, oturuyor, sağlam, kalıcı */
export const guc = k => !k ? 0 : k.s < 3 ? 1 : k.s < 14 ? 2 : k.s < 60 ? 3 : 4;
/** Gün numarası: yerel takvim günü (UTC değil), gece 04.00'e kadar önceki gün sayılır. */
export function gunNo(d = new Date()) {
  const y = new Date(d.getTime() - 4 * 36e5);
  return Math.floor(Date.UTC(y.getFullYear(), y.getMonth(), y.getDate()) / 864e5);
}
export const gunTarih = n => new Date(n * 864e5 + 12 * 36e5);
