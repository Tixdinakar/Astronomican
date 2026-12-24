// Tohumlu rastgelelik: aynı tohum aynı dersi kurar (denemede ve hata bildiriminde işe yarar).
export function rasgele(tohum) {
  let a = typeof tohum === "number" ? tohum >>> 0 : karma(String(tohum));
  const r = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.tam = n => Math.floor(r() * n);
  r.sec = L => L[r.tam(L.length)];
  r.karistir = L => {
    const o = [...L];
    for (let i = o.length - 1; i > 0; i--) { const j = r.tam(i + 1); [o[i], o[j]] = [o[j], o[i]]; }
    return o;
  };
  r.al = (L, n) => r.karistir(L).slice(0, n);
  return r;
}
export function karma(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
