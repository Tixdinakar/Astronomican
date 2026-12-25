// Dersler: konunun yerlerini sırayla gezdirir, ne işe yaradığını söyler, sonra modelde buldurur. Yazılar veri/bilgi.json'dan (kaynak/bilgi.py).
// uygulama.js ve test.js ile aynı kapsamı kullanır. DR: açık ders {k: konu id, b: bölüm, i: durak, sor: adlar kapalı mı, gor: ad açıldı mı}. İlerleme DEPO 'd1': {konu: {bölüm: {at, d, n}}}
let BIL={i:{},yan:{},yon:{},ders:{},kom:[],komx:[]},DR=null,DRD=null;
const bilYukle=()=>fetch('veri/bilgi.json'+surumu('bilgi')).then(r=>r.ok?r.json():Promise.reject(r.status)).then(z=>{BIL=z;if(D.length&&R&&mode=='gez'&&!DR)panel(true)}).catch(e=>console.error('bilgi',e));
// metinde geçen kas, sinir, damar ve bağ adları: dokununca modelde açılır
let ADL=null;const adl=()=>{if(!ADL){ADL=new Map();for(const b of D)if(b.t!='k'){const k=adNorm(b.la);if(!ADL.has(k))ADL.set(k,b.id)}for(const u of BUT)ADL.set(adNorm(u.la),u.id)}return ADL};
const bagla=t=>esc(t).replace(/\b(Lig|[MNAV])\.\s+[a-z]+(?:\s+[a-z]+){0,4}/gi,s=>{const w=s.split(/\s+/);for(let n=w.length;n>1;n--){const id=adl().get(adNorm(w.slice(0,n).join(' ')));if(id)return`<button class="yb" data-ds="yap:${id}">${w.slice(0,n).join(' ')}</button>${n<w.length?' '+w.slice(n).join(' '):''}`}return s});
const bilgi=(b,l)=>{const t=b&&BIL.i[b.id+'|'+(l?l.la:'')];return t?`<p class="bil">${bagla(t)}</p>`:''};
// komşu kemikler: eklem ya da dikişle bağlandığı kemikler (ad: eklemin adı)
const komsu=b=>(BIL.kom||[]).filter(k=>k[0]==b.id||k[1]==b.id).map(k=>({b:D.find(x=>x.id==(k[0]==b.id?k[1]:k[0])),ad:k[2]})).filter(k=>k.b);
const komYaz=b=>{const K=b&&b.t=='k'?komsu(b):[];return K.length?`<p class="bil kom"><b>Komşuları:</b> ${K.map(k=>`<button class="yb" data-ds="yap:${k.b.id}">${esc(k.b.la)}</button>`).join(', ')}</p>`:''};
const komListe=b=>{const K=b.t=='k'?komsu(b):[];return K.length?`<h3>Komşu kemikler</h3>${K.map(k=>`<button class="li" data-b="${k.b.id}"><b>${esc(k.b.la)}</b><span>${esc(k.ad||k.b.tr)}</span></button>`).join('')}`:b.id=='hyoid-bone'?'<h3>Komşu kemikler</h3><p>Hiçbir kemikle eklem yapmaz.</p>':''};
const dKayit=()=>DEPO.oku('d1')||{},dYaz=(k,b,o)=>{const K=dKayit();K[k]=Object.assign({},K[k]);K[k][b]=Object.assign({},K[k][b],{at:Date.now()},o);DEPO.yaz('d1',K)};
const yanlar=()=>D.filter(b=>BIL.yan[b.id]&&katli(b)&&odak(b));
// konu açılınca panelin başında duran liste
function dListe(){const L=konu&&BIL.ders[konu.id];if(!L)return'';const K=dKayit()[konu.id]||{},s=L.findIndex((_,i)=>!K[i]),y=yanlar().length>3;
 return`<h3>Adım adım</h3><p class="kyn">Genel anatomi bilgisi; sınavda hocanın slaytı esastır.</p>${L.map(([ad,S],i)=>{const k=K[i];return`<button class="li drs ${k?'ok':i==s?'su':''}" data-ds="ac:${i}"><b>${esc(ad)}</b><span>${S.length} yer${k?k.n?` · testte ${k.d} / ${k.n}`:' · gezildi':''}</span></button>`}).join('')}${y?'<button class="li drs yn_" data-ds="yan"><b>Sağ mı, sol mu?</b><span>Tek kemik, tarafını sen söyle</span></button>':''}`}
async function dAc(b,i=0){document.body.classList.add('ders');DR={k:konu.id,b,i,sor:DR?DR.sor:0,gor:1};DRD=null;ad=false;await yukle();if(DR)dGit(i)}
function dGit(i){const L=BIL.ders[DR.k][DR.b][1];if(i<0)return;if(i>=L.length)return dSon();DR.i=i;DR.gor=!DR.sor;DR.not=0;const[id,la]=L[i],b=D.find(x=>x.id==id);if(!b||!b.m)return dGit(i+1);
 gizli=gizli.filter(x=>x!=b);const l=la?b.L.find(x=>x.la==la):null,y=BIL.yon[id+'|'+la],r=b.m.geometry.boundingSphere.radius;sel=b;kume=null;one=false;kesBirak();lm=l;yama=null;tek=!!(y&&y[2]);(b.L||[]).forEach(x=>{delete x.g});boya();
 cubuk();dPanel();if(!l)git({t:[...b.ce],d:Math.max(r*6,250)*dEn(),az:y?y[0]:0,el:y?y[1]:0});else if(y)git({t:l.p.map((v,j)=>v*.7+b.ce[j]*.3),d:Math.max(r*(r>120?2.8:4.2),110)*dEn(),az:y[0],el:y[1]});else if(yakin(l,b,(r>120?2.7:4)*dEn()))tek=true;
 boya();cubuk();dirty=true}
// dar ve basık model alanında biraz geriden bak
const dEn=()=>Math.max(1,Math.min(1.5,1.15/C.aspect));
function dPanel(){const[ad_,L]=BIL.ders[DR.k][DR.b],[id,la]=L[DR.i],n=L.length,b=D.find(x=>x.id==id),l=la?b.L.find(x=>x.la==la):null,x=l||b,s=DR.sor,g=DR.gor;
 P.innerHTML=`<div class="dw"><div class="tb"><b>${esc(ad_)}</b><span>${DR.i+1} / ${n}</span><button class="chip" data-ds="kapat">Kapat</button></div><div class="bar db"><i style="width:${(DR.i+1)/n*100}%"></i></div>`
 +(g?`<h2>${esc(x.la)}</h2><p>${esc([x.tr,l?b.la:''].filter(Boolean).join(' · '))}</p>${bilgi(b,l)}${l?'':komYaz(b)}`:`<h2>${l?'Burası neresi?':'Bu hangi kemik?'}</h2><p>Latince adını içinden söyle, sonra aç.</p>`)
 +`<div class="sr"><button class="chip" data-ds="sor" aria-pressed="${!!s}">Adları kapat, ben söyleyeyim</button></div>`
 +(!g?'<div class="nav"><button class="son" data-ds="gor">Adını göster</button></div>':s&&!DR.not?'<div class="nav"><button data-ds="not:0">Bilemedim</button><button class="son" data-ds="not:1">Bildim</button></div>':`<div class="nav"><button data-ds="git:${DR.i-1}" ${DR.i?'':'disabled'}>Önceki</button><button class="son" data-ds="git:${DR.i+1}">${DR.i+1<n?'Sonraki':'Bölümü bitir'}</button></div>`)+'</div>';sigdir('d'+DR.b);P.scrollTop=0;bildir()}
function dSon(){const{k,b}=DR,L=BIL.ders[k],[ad_,S]=L[b],c=L[b+1];dYaz(k,b,{});DR.i=S.length-1;DR.son=1;lm=null;sel=null;tek=false;boya();cubuk();kadraj(konu&&konu.y||[0,0]);
 P.innerHTML=`<div class="tb"><b>${esc(ad_)}</b><button class="chip" data-ds="kapat">Kapat</button></div><h2>Şimdi sen bul</h2><p>Gezdiğin ${S.length} yer karışık sorulur; eşleştirme ve komşu kemik de gelir. Yanlışların tekrar listene girer.</p><button class="big" data-ds="test">Başla</button><div class="nav"><button data-ds="git:0">Baştan gez</button>${c?`<button data-ds="ac:${b+1}">Sıradaki: ${esc(c[0])}</button>`:''}</div>`;sigdir('son');P.scrollTop=0;bildir()}
function dKapat(){DR=null;document.body.classList.remove('ders');sel=lm=yama=null;tek=false;kesBirak();boya();cubuk();panel();kadraj(konu&&konu.y||[0,0])}
// dersin testi: test bölümünün motoruyla, yalnız bu yerler
async function tKur(Q,ad_,ek){document.body.classList.add('sinav');T=Object.assign({ek:'soru',q:Q,a:Q.map(()=>null),i:0,mod:'c',dk:20,sn:0,ad:ad_},ek);tKaydet();tSay();tGoster(0)}
async function dTest(){const{k,b}=DR,[ad_,L]=BIL.ders[k][b];DR=null;document.body.classList.remove('ders');kip('test');await yukle();const s=sahneAdi(),A=hepsi(),Q=[];
 for(const[id,la]of kar([...L])){const x=D.find(z=>z.id==id);if(!x||!x.m)continue;const l=la?x.L.find(z=>z.la==la):null,q=tSoru({b:x,l,t:l?'n':'k'},s,A,l?['sec','bul','bul']:['sec','bul']);if(q)Q.push(q)}
 // dersin yerlerinden bir eşleştirme; bütün olarak gezilen kemikten komşusu ve (biliniyorsa) sağ mı sol mu
 const K=[...new Set(L.map(x=>x[0]))].map(id=>D.find(x=>x.id==id)).filter(x=>x&&x.m),e=kar(K.map(x=>[x,L.filter(z=>z[0]==x.id&&z[1]).map(z=>z[1])]).filter(z=>z[1].length>3))[0],E=e&&tEsle(e[0],null,e[1]);
 if(E){const f=e[1].filter(n=>!E.p.includes(n));Q.push({s,b:e[0].id,t:'n',k:'esle',...E,o:kar([...E.p,...kar(f).slice(0,1)])})}
 const km=kar(K.filter(x=>!sinif(x))).map(x=>komSoru(x,s)).filter(Boolean)[0],yn=kar(K.filter(x=>BIL.yan[x.id]&&katli(x)))[0];if(km)Q.push(km);if(yn)Q.push(yanSoru(yn,s));
 if(Q.length)tKur(Q,ad_,{ders:[k,b]})}
async function yanTest(){if(DR)DR=null;const L=yanlar();kip('test');await yukle();const s=sahneAdi(),Q=[];let S=[];while(Q.length<10){if(!S.length)S=kar([...L]);Q.push(yanSoru(S.pop(),s))}tKur(Q,'Sağ mı, sol mu?',{})}
// sağ–sol: sol taraf aynı modelin aynası
const yanSoru=(b,s)=>({s,b:b.id,t:'k',k:'yan',sol:Math.random()<.5?1:0,y:[kar([0,180,35,-35,145,-145])[0],kar([0,8,-8])[0]],o:['Sağ','Sol']});
function yanKadraj(b,q){const k=b.m.geometry.boundingBox.clone();if(q.sol){const a=k.min.x;k.min.x=-k.max.x;k.max.x=-a}kutuya(k,{az:q.y[0],el:q.y[1]})}
const dDon=()=>{const[k,b]=T.ders,L=BIL.ders[k]||[],c=L[b+1];return`<div class="nav">${c?`<button class="son" data-ds="bol:${b+1}">Sıradaki: ${esc(c[0])}</button>`:''}<button data-ds="bol:-1">Derslere dön</button></div>`};
function dDokun(d){const[a,v]=d.ds.split(/:(.*)/);
 if(a=='ac')dAc(+v);else if(a=='git')dGit(+v);else if(a=='kapat')dKapat();else if(a=='gor'){DR.gor=1;boya();dPanel()}else if(a=='test')dTest();else if(a=='yan')yanTest();
 else if(a=='sor'){DR.sor=DR.sor?0:1;DR.gor=!DR.sor;DR.not=0;boya();dPanel()}
 else if(a=='not'){const[id,la]=BIL.ders[DR.k][DR.b][1][DR.i];DEPO.sonuc(id+'|'+la,v=='1',sahneAdi());DR.not=1;dGit(DR.i+1)}
 else if(a=='yap'){const k=DR;if(k){DR=null;document.body.classList.remove('ders');DRD={...k}}ac(v,null)}
 else if(a=='don'){const k=DRD;DRD=null;const z=konuBul(k.k);(async()=>{if(konu!==z||kat.size)await konuAc(z);DR={...k,gor:1};document.body.classList.add('ders');dGit(k.i)})()}
 else if(a=='bol'){const k=T&&T.ders?T.ders[0]:konu&&konu.id,z=konuBul(k);kip('gez');(async()=>{if(konu!==z&&z)await konuAc(z);if(+v>=0)dAc(+v)})()}}
