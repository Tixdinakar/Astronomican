// Küçük arayüz araçları: seçici, kaçış, simge, bildirim, alttan açılan pencere, titreşim.
import { ustAc } from "./yon.js";

export const $ = (s, k = document) => k.querySelector(s);
export const $$ = (s, k = document) => [...k.querySelectorAll(s)];
const KAC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => KAC[c]);
/** Hedef dildeki metin: hep aynı yazı yüzüyle, dil etiketiyle. */
export const yb = (s, dil, sinif = "") => `<span lang="${dil}" class="yb${sinif ? " " + sinif : ""}">${esc(s)}</span>`;
/** 'cantā|bā|mus' -> ekleri işaretli gösterim */
export function ekli(b) {
  const p = b.split("|").map(esc);
  return p.length === 1 ? p[0] : p[0] + p.slice(1, -1).map(x => `<u>${x}</u>`).join("") + `<b>${p[p.length - 1]}</b>`;
}

const S = {
  yol: '<path d="M8 3 5 21M16 3l3 18M12 4v3M12 11v3M12 18v3"/>',
  tekrar: '<path d="M4 12a8 8 0 0 1 13.7-5.7L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.7L4 15.5M4 20v-4.5h4.5"/>',
  kitap: '<path d="M12 6.5C10 5 7 4.5 3.5 4.7v13.6C7 18.1 10 18.6 12 20c2-1.4 5-1.9 8.5-1.7V4.7C17 4.5 14 5 12 6.5zM12 6.5V20"/>',
  sozluk: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
  mozaik: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
  ses: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  sessiz: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>',
  kapat: '<path d="M6 6l12 12M18 6 6 18"/>', geri: '<path d="m14.5 5-7 7 7 7"/>', ileri: '<path d="m9.5 5 7 7-7 7"/>', asagi: '<path d="m6 9.5 6 6 6-6"/>',
  onay: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', sinav: '<path d="M7 21V9a5 5 0 0 1 10 0v12M4.5 21h15M10.5 10h3M10.5 13.5h3"/>',
  not: '<path d="M6 3.5h9l4 4v13H6zM15 3.5v4h4M9 12h7M9 16h5"/>', oyna: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
  alev: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.3 2-4.3.30 1.6 1 2.3 1.8 2.6C11.5 9 10.5 6 12 3z"/>',
  bayrak: '<path d="M6 21V4M6 4.5c4-2 7 2 12 0v8.5c-5 2-8-2-12 0"/>', ayar: '<path d="M4 7.5h8M18 7.5h2M4 16.5h2M12 16.5h8"/><circle cx="15" cy="7.5" r="2.6"/><circle cx="9" cy="16.5" r="2.6"/>',
  klavye: '<path d="M3 6.5h18v11H3zM7 10h.01M11 10h.01M15 10h.01M8 14h8"/>', dis: '<path d="M10 5H5v14h14v-5M14 4h6v6M20 4l-9 9"/>',
  yildiz: '<path d="m12 4 2.4 5 5.5.70-4 3.8 1 5.5-4.9-2.7L7.1 19l1-5.5-4-3.8 5.5-.700z"/>', sil: '<path d="M8 6 3 12l5 6h13V6zM12 9.5l5 5M17 9.5l-5 5"/>',
};
export const ikon = (ad, c = "") => `<svg class="ik ${c}" viewBox="0 0 24 24" aria-hidden="true">${S[ad] || ""}</svg>`;

let bt = 0;
export function bildir(m, dugme, is) {
  const e = $("#bildirim");
  e.innerHTML = `<span>${esc(m)}</span>${dugme ? `<button type="button">${esc(dugme)}</button>` : ""}`;
  if (dugme) $("button", e).onclick = () => { e.classList.remove("ac"); is(); };
  e.classList.add("ac"); clearTimeout(bt); bt = setTimeout(() => e.classList.remove("ac"), dugme ? 8000 : 3200);
}

/** Alttan açılan pencere. Geri tuşu önce onu kapatır. Döner: {el, kapat} */
export function pencere(ic, { ad = "", kapaninca } = {}) {
  const k = document.createElement("div"), once = document.activeElement;
  k.className = "ortu"; k.innerHTML = `<div class="pen" role="dialog" aria-modal="true" aria-label="${esc(ad)}" tabindex="-1"><button class="tut" type="button" aria-label="Kapat"></button>${ic}</div>`;
  document.body.append(k);
  requestAnimationFrame(() => k.classList.add("ac"));
  const pen = $(".pen", k); pen.focus({ preventScroll: true });
  const u = ustAc(() => { k.classList.remove("ac"); k.inert = true; setTimeout(() => k.remove(), 220); if (once && once.isConnected) once.focus({ preventScroll: true }); kapaninca && kapaninca(); });
  k.addEventListener("click", e => { if (e.target === k || e.target.closest(".tut")) u.kapat(); });
  k.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); u.kapat(); } });
  return { el: pen, kapat: u.kapat };
}

let titresimAcik = true;
export const titresimAyarla = a => { titresimAcik = a; };
export const titre = d => { if (titresimAcik && navigator.vibrate) try { navigator.vibrate(d); } catch (e) { /* izin yok */ } };

export { den, ye, dilE, dilDe, bulunma } from "./cekirdek/turkce.js";

const ROMA = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
export const roma = n => ROMA.reduce((s, [d, h]) => { while (n >= d) { s += h; n -= d; } return s; }, "");
export const tarihYaz = (d, o = { day: "numeric", month: "long" }) => d.toLocaleDateString("tr", o);
export const azHareket = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
