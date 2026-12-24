// Yol döşemesi. Via Appia'nın çokgen bazalt taşları gibi: her ders büyük bir taş, araları küçük taşlarla dolu.
// Ağırlıklı Voronoi (güç diyagramı): her taş, komşularıyla arasındaki doğrularla kesilir; derz payı doğruyu içeri kaydırarak verilir.
import { rasgele } from "./cekirdek/rasgele.js";

const kes = (P, a, b, c) => {                         // a·x + b·y <= c yarı düzlemi
  const o = [];
  for (let i = 0; i < P.length; i++) {
    const p = P[i], q = P[(i + 1) % P.length], dp = a * p[0] + b * p[1] - c, dq = a * q[0] + b * q[1] - c;
    if (dp <= 0) o.push(p);
    if ((dp < 0 && dq > 0) || (dp > 0 && dq < 0)) { const t = dp / (dp - dq); o.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
  }
  return o;
};
const yuv = n => Math.round(n * 10) / 10;
/** Köşeleri yuvarlatılmış yol. */
export function yolCiz(P, r) {
  let d = "";
  for (let i = 0; i < P.length; i++) {
    const a = P[(i + P.length - 1) % P.length], p = P[i], b = P[(i + 1) % P.length];
    const ka = Math.hypot(a[0] - p[0], a[1] - p[1]), kb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const ta = Math.min(r, ka / 2.4) / (ka || 1), tb = Math.min(r, kb / 2.4) / (kb || 1);
    d += `${i ? "L" : "M"}${yuv(p[0] + (a[0] - p[0]) * ta)} ${yuv(p[1] + (a[1] - p[1]) * ta)}Q${yuv(p[0])} ${yuv(p[1])} ${yuv(p[0] + (b[0] - p[0]) * tb)} ${yuv(p[1] + (b[1] - p[1]) * tb)}`;
  }
  return d + "Z";
}
/** en: yolun eni, boy: uzunluğu, dugum: [{x, y, r, i: bandının sırası}] büyük taşlar, bant: satırların [y0, y1] aralıkları.
 *  Döner: [{d, i: hangi bantta, b: büyük mü, t: 0–4 ton}] */
export function dose({ en, boy, dugum, bant, tohum, ara = 37, derz = 1.7 }) {
  const r = rasgele(tohum), S = dugum.map(n => ({ x: n.x, y: n.y, w: n.r * n.r, b: 1, i: n.i }));
  for (let y = -ara; y < boy + ara; y += ara * .87) for (let x = -ara * .6 + (Math.round(y / (ara * .87)) % 2 ? ara / 2 : 0); x < en + ara * .4; x += ara) {
    const p = { x: x + (r() - .5) * ara * .55, y: y + (r() - .5) * ara * .5, w: (ara * (.3 + r() * .16)) ** 2 };
    if (dugum.every(n => Math.hypot(n.x - p.x, n.y - p.y) > n.r + ara * .28)) S.push(p);
  }
  const cik = [];
  S.sort((a, b) => a.y - b.y);                        // komşu ancak 150 birim içinde olabilir: uzun yolda da hızlı
  let alt = 0;
  for (const s of S) {
    while (S[alt].y < s.y - 150) alt++;
    let P = [[-ara, 0], [en, 0], [en, boy], [-ara, boy]].map(([x, y]) => [x, y === 0 ? derz / 2 : y - derz / 2]);
    for (let j = alt; j < S.length && S[j].y <= s.y + 150; j++) {
      const o = S[j]; if (o === s || !P.length) continue;
      const dx = o.x - s.x, dy = o.y - s.y, u = Math.hypot(dx, dy);
      P = kes(P, dx / u, dy / u, (o.x * o.x + o.y * o.y - o.w - s.x * s.x - s.y * s.y + s.w) / (2 * u) - derz);
    }
    if (P.length < 3 || Math.abs(P.reduce((t, p, i) => { const q = P[(i + 1) % P.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0)) < 140) continue;   // kırıntı
    const y = Math.min(Math.max(s.y, 0), boy - 1), i = s.b ? s.i : Math.max(0, bant.findIndex(([a, z]) => y >= a && y < z));
    cik.push({ d: yolCiz(P, s.b ? 10 : 6), i, b: s.b, t: r.tam(5), x: s.x, y: s.y });
  }
  return cik;
}
/** Bordür taşları: yolun kenarında uzun dikdörtgenler. */
export function bordur(boy, bant, tohum, en = 11) {
  const r = rasgele(tohum + "b"), o = [];
  for (let y = 1.5; y < boy - 4;) { const h = Math.min(26 + r() * 26, boy - y - 1.5); if (h > 6) o.push({ y, h, en: en - r() * 2, i: Math.max(0, bant.findIndex(([a, z]) => y + h / 2 >= a && y + h / 2 < z)), t: r.tam(5) }); y += h + 3; }
  return o;
}
