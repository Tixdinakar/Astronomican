// Kayıt yeri ve MedLock köprüsü (ortak kurallar: UYUM.md). Tek başına açılınca kayıtlar bu cihazda durur (localStorage, an3d.*).
// MedLock içinde, aynı adreste bir çerçevedeyken kayıtları MedLock tutar ve eşitler: parent.MLAtlas(window).
const ML=(()=>{try{return parent!==window&&parent.MLAtlas?parent.MLAtlas(window):null}catch(e){return null}})();
if(ML)document.documentElement.classList.add('ml');
{const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+(ML?'IBM+Plex+Sans+Condensed:wght@700&family=IBM+Plex+Sans:wght@400;500;600;700':'Alegreya+Sans:ital,wght@0,400;0,500;0,700;0,800;1,700;1,800')+'&display=swap';document.head.appendChild(l)}
// paket özetleri (?h=) ve çevrimdışı çalışma yalnız asıl sitede: claude.ai kopyasında düz adres
const SITE=/(^|\.)github\.io$|^localhost$|^127\./.test(location.hostname),surumu=p=>SITE&&typeof OZET=='object'&&OZET[p]?'?h='+OZET[p]:'';
const yerelOku=k=>{try{return JSON.parse(localStorage.getItem('an3d.'+k))}catch(e){return null}},yerelYaz=(k,v)=>{try{v==null?localStorage.removeItem('an3d.'+k):localStorage.setItem('an3d.'+k,JSON.stringify(v))}catch(e){}};
const konuBul=k=>{const m=/^(\d+),(\d+)$/.exec(k);if(m)return KONU[m[1]]&&KONU[m[1]][1][m[2]]||null;for(const[,L]of KONU){const x=L.find(z=>z.id==k);if(x)return x}return null};
// sahne adı 'k:<konu id>:<katmanlar>' ya da 'r:<bölge>:<katmanlar>'. İlk sürümün sıra numaralı 'k0,3:' adı çevrilir
const sahneYeni=s=>{const m=/^k(\d+,\d+):(.*)$/.exec(s||'');if(!m)return s||'';const k=konuBul(m[1]);return k?'k:'+k.id+':'+m[2]:''};
let ESKI={};const yeniAd=la=>ESKI[la]||la;   // değişen Latince adlar (dizin.json es)
const DEPO={
 oku:k=>ML?ML.oku(k):yerelOku(k),yaz:(k,v)=>ML?ML.yaz(k,v):yerelYaz(k,v),        // t1: yarım test, g1: son sonuçlar
 // bir yer soruldu. k: '<yapı id>|<nokta adı>', s: soruluş sahnesi, d: doğru mu. Yanlışlar birikir, doğru yapılınca düşer (MedLock'ta aralıklı tekrar)
 sonuc(k,d,s){if(ML)return ML.sonuc(k,d,s);const Y=yerelOku('y1')||{};if(d)delete Y[k];else Y[k]={at:Date.now(),s};const K=Object.keys(Y);if(K.length>300)K.sort((x,y)=>Y[x].at-Y[y].at).slice(0,K.length-300).forEach(k=>delete Y[k]);yerelYaz('y1',Y)},
 tekrar(){return ML?ML.tekrar():Object.entries(yerelOku('y1')||{}).map(([k,v])=>({k,s:v.s}))},
 cevap(){if(ML)ML.cevap()}};                                                       // bir soru cevaplandı (günlük sayı)
// ilk sürümün kayıtları: anahtar 'sahne|yapı|nokta', değer zaman
function goc(){const Y=yerelOku('y1');if(Y&&Object.values(Y).some(v=>typeof v=='number')){const N={};for(const[k,v]of Object.entries(Y)){if(typeof v!='number'){N[k]=v;continue}const[s,id,la]=k.split('|'),y=sahneYeni(s);if(y&&id)N[id+'|'+(la||'')]={at:v,s:y}}yerelYaz('y1',N)}}
// çevrimdışı: paketler açıldıkça cihazda kalır, "Cihaza indir" hepsini indirir. Eski sürümlerin dosyaları silinir
if(SITE&&'serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
async function temizle(){if(!SITE||!('caches'in window))return;try{const s=new Set([...document.querySelectorAll('script[src],link[href]')].map(e=>e.src||e.href));for(const[ad,tut]of[['atlas-veri-1',u=>{const p=u.pathname.split('/').pop().replace('.json','');return OZET[p]==u.searchParams.get('h')}],['atlas-kabuk-1',u=>!u.searchParams.has('s')||s.has(u.href)]]){if(!await caches.has(ad))continue;const c=await caches.open(ad);for(const r of await c.keys())if(!tut(new URL(r.url)))await c.delete(r)}}catch(e){}}
async function inik(){try{const c=await caches.open('atlas-veri-1'),k=new Set((await c.keys()).map(r=>r.url.split('/').pop()));return Object.keys(OZET).filter(p=>!k.has(p+'.json?h='+OZET[p]))}catch(e){return Object.keys(OZET)}}
async function indir(cb){const L=await inik(),n=Object.keys(OZET).length;let i=n-L.length,hata=0;for(const p of L){cb&&cb(i,n);try{const r=await fetch('veri/'+p+'.json?h='+OZET[p]);if(!r.ok)throw 0;await r.arrayBuffer()}catch(e){hata++}i++}cb&&cb(n,n);return!hata}
