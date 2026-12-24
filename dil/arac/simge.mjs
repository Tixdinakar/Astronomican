// Uygulama simgesi: porfir zeminde döşenmiş taşlar, ortadaki sarı. node arac/simge.mjs (playwright gerekir)
import { writeFileSync } from "node:fs";
import { dose } from "../js/tas.js";
const pw = (await import(process.env.PW || "playwright")).default || await import(process.env.PW || "playwright");
const kok = new URL("../simge/", import.meta.url).pathname;
const ciz = (b, pay, yuv) => {
  const n = 100, H = dose({ en: n, boy: n, dugum: [{ x: 51, y: 50, r: 25, i: 0 }], bant: [[0, n]], tohum: "via7", ara: 31, derz: 1.7 });
  const o = 100 + pay * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${b}" height="${b}" viewBox="${-pay} ${-pay} ${o} ${o}"><defs><clipPath id="k"><rect x="${-pay}" y="${-pay}" width="${o}" height="${o}" rx="${yuv}"/></clipPath></defs><g clip-path="url(#k)"><rect x="${-pay}" y="${-pay}" width="${o}" height="${o}" fill="#5f1d3c"/>${H.map(h => `<path d="${h.d}" fill="${h.b ? "#e2a93b" : ["#f1e3ea", "#ead7e0", "#f6ecf1", "#e4cfd9", "#efdfe7"][h.t]}"/>`).join("")}</g></svg>`;
};
const b = await pw.chromium.launch({ executablePath: process.env.CHROME || undefined }), p = await b.newPage();
for (const [ad, boy, pay, yuv] of [["64.png", 64, 0, 22], ["192.png", 192, 0, 22], ["512.png", 512, 0, 22], ["maske-512.png", 512, 14, 0]]) {
  await p.setViewportSize({ width: boy, height: boy }); await p.setContent(`<body style="margin:0;background:transparent">${ciz(boy, pay, yuv * (100 + pay * 2) / 100)}`);
  writeFileSync(kok + ad, await p.screenshot({ omitBackground: true }));
}
await b.close(); console.log("simgeler yazıldı");
