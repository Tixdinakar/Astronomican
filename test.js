// Test bölümü. uygulama.js ile aynı kapsamı kullanır, kayıtlar DEPO'dan geçer (kopru.js). T: {ek:'bas'|'soru'|'sonuc', q sorular, a cevaplar, i sıra, mod c|s|z, sn süre, bitti}
const TIP={sec:'Adını seç',bul:'Modelde bul',esle:'Eşleştir',kem:'Hangi kemikte?'},MOD={c:'Çalışma',s:'Sınav',z:'Zamana karşı'};
const tAyar=Object.assign({n:20,mod:'c',dk:20,tip:['sec','bul','esle','kem'],kap:'bu'},yerelOku('ta1')||{});let tSaat=null,tNo=0,tGecen=null;
const sahneAdi=()=>(konu?'k:'+konu.id:'r:'+reg)+':'+[...kat].filter(k=>k!='y').sort().join(''),konuCoz=s=>{const[t,k]=s.split(':');return t=='k'?konuBul(k):null},sahneVar=s=>!!(konuCoz(s)||s.split(':')[0]=='r'&&REG[s.split(':')[1]]),sahneBas=s=>{const k=konuCoz(s);return k?k.ad:(REG[s.split(':')[1]]||{ad:''}).ad};
// bir sorunun görünümünü soru sormadan kurar
async function tSahne(s){if(sahneAdi()!=s){const k=konuCoz(s);sel=lm=yama=null;tek=false;quiz=null;
 if(k){reg=k.r;konu=k;G={...REG[k.r],...k};kat=new Set([...s.split(':')[2]]);kes=k.kes||'';renk=!!k.renk}else{const[,r,l]=s.split(':');reg=r;konu=null;G=REG[r];kat=new Set([...l]);kes=''}}
 await yukle()}
function tAc(){clearInterval(tSaat);sel=lm=yama=null;tek=kaldir=false;quiz=null;mode='bul';T={ek:'bas'};document.body.classList.remove('sinav');boya();cubuk();lab.innerHTML='';tBas()}
function tKapat(){clearInterval(tSaat);if(T&&T.q&&!T.bitti)tKaydet();T=null;quiz=null;gizli=[];document.body.classList.remove('sinav')}
const tKaydet=()=>DEPO.yaz('t1',{q:T.q,a:T.a,i:T.i,mod:T.mod,sn:T.sn,dk:T.dk,ad:T.ad,at:Date.now()});
const tc=(o,b,p)=>`<button class="chip" data-tt="${o}" aria-pressed="${!!p}">${b}</button>`;
// yarım test: adı değişen yerler çevrilir, artık olmayan bir şey varsa test düşer
function yarim(){const y=DEPO.oku('t1');if(!y||!y.q||!y.q.length)return null;const c=v=>typeof v=='string'?yeniAd(v):Array.isArray(v)?v.map(c):v;for(const q of y.q){q.s=sahneYeni(q.s);for(const k of['l','p','o'])if(q[k])q[k]=c(q[k]);const b=D.find(x=>x.id==q.b);if(!sahneVar(q.s)||!b||[q.l,...(q.p||[])].filter(Boolean).some(n=>!(b.L||[]).some(l=>l.la==n)))return null}y.a=y.a.map(c);return y}
// sorulacak yanlışlar: MedLock'ta önce günü gelenler (z), hiçbiri gelmediyse hepsi
const yanlislarim=()=>{const L=DEPO.tekrar(),G1=L.filter(y=>y.z!==0);return G1.length?G1:L};
function tBas(m=''){const y=yarim(),A=hepsi(),va=[...new Set(A.map(h=>h.t))],yn=yanlislarim().length;if(!tur||!va.some(t=>tur.has(t)))tur=new Set(va.filter(t=>va.some(k=>kat.has(k))?kat.has(t):true));if(tAyar.kap=='y'&&!yn)tAyar.kap='bu';
 P.innerHTML=(y?`<button class="big" data-tt="devam" style="margin:0 0 14px">Kaldığın yerden devam et (${y.a.filter(x=>x!=null).length} / ${y.q.length})</button>`:'')+(m?`<p style="color:var(--o)">${m}</p>`:'')
 +`<h3 style="margin-top:0">Nereden sorulsun?</h3><div class="sr">${tc('kap:bu',esc(G.ad),tAyar.kap=='bu')}${KONU.map(([a],i)=>tc('kap:'+i,a+' karma',tAyar.kap==i)).join('')}${yn?tc('kap:y',`Yanlışlarım (${yn})`,tAyar.kap=='y'):''}</div>${tAyar.kap=='bu'?`<p>Konuyu en üstteki düğmeden değiştir. Kas, bağ, sinir ve damar sorusu için soldan katmanını aç.</p>`:''}`
 +(tAyar.kap=='bu'&&va.length>1?`<h3>Ne sorulsun?</h3><div class="sr">${va.map(t=>tc('tur:'+t,TUR[t],tur.has(t))).join('')}</div>`:'')+(ayrTus()?`<div class="sr">${ayrTus()}</div>`:'')
 +(tAyar.kap!='y'?`<h3>Soru biçimi</h3><div class="sr">${Object.entries(TIP).map(([k,v])=>tc('tip:'+k,v,tAyar.tip.includes(k))).join('')}</div>`:'')
 +`<h3>Soru sayısı</h3><div class="sr">${[10,20,40].map(n=>tc('n:'+n,n,tAyar.n==n)).join('')}</div><h3>Mod</h3><div class="sr">${Object.entries(MOD).map(([k,v])=>tc('mod:'+k,v,tAyar.mod==k)).join('')}</div><p>${{c:'Her cevaptan sonra doğrusu görünür.',s:'Değerlendirme en sonda. Cevaplarını değiştirebilirsin.',z:'Süre bitince test kendiliğinden biter.'}[tAyar.mod]}</p>${tAyar.mod=='z'?`<p><label>Süre (dakika) <input id="dk" type="number" inputmode="numeric" min="1" max="180" value="${tAyar.dk}"></label></p>`:''}<button class="big" data-tt="basla">Başla</button>`}
// soru üretimi
const ipucu=(l,b)=>{const g=s=>duz(s).split(/[^a-z]+/).filter(x=>x.length>3).map(x=>x.slice(0,4));const k=g(b.la);return g(l.la).some(x=>k.includes(x))};
let tekNokta=null;const tekMi=l=>{if(!tekNokta){tekNokta={};for(const b of D)for(const x of b.L||[])tekNokta[x.la]=(tekNokta[x.la]||0)+1}return tekNokta[l.la]==1};
const kemUygun=q=>q.l&&tekMi(q.l)&&!ipucu(q.l,q.b)&&!/^(vertebra|atlas|axis|.*rib$|.*phalanx|.*meta)/.test(q.b.id);
// eşleştirme: bir kemikte aynı yönden görünen, birbirinden ayrık dört nokta
function tEsle(b,ilk){const L=b.L.filter(l=>l.q&&!(kes&&DUZ[kes].distanceToPoint(new THREE.Vector3(...l.p))<0)),r=b.m.geometry.boundingSphere.radius;if(L.length<4||ilk&&!L.includes(ilk))return null;let iyi=null;
 for(const az of kar([0,45,90,135,180,225,270,315]))for(const el of kes=='ic'?[78]:[0,45,-45]){const d=yonV(az,el),x=new THREE.Vector3(0,1,0).cross(d).normalize(),y=d.clone().cross(x),s=[];
  for(const l of[...(ilk?[ilk]:[]),...kar(L.filter(l=>l!=ilk))]){const p=new THREE.Vector3(...l.p),u=[p.dot(x),p.dot(y)];if(s.some(z=>Math.hypot(z.u[0]-u[0],z.u[1]-u[1])<r*.17)){if(l==ilk)break;continue}if(ortulu(p,d,[b.m])){if(l==ilk)break;continue}s.push({l,u});if(s.length==4)break}
  if(s.length==4&&(!iyi||Math.random()<.4)){iyi={p:s.map(z=>z.l.la),y:[az,el]}}}
 return iyi}
function tSoru(h,s,A,tip){let k=kar(tip.filter(t=>t=='sec'||t=='bul'||t=='esle'&&h.l||t=='kem'&&kemUygun(h)))[0];if(!k)return null;const q={s,b:h.b.id,t:h.t,k};if(h.l)q.l=h.l.la;
 if(k=='esle'){const e=tEsle(h.b,h.l);if(!e){const o=tip.filter(t=>t!='esle');return o.length?tSoru(h,s,A,o):null}Object.assign(q,e);const f=h.b.L.filter(l=>l.q&&!e.p.includes(l.la)).map(l=>l.la);q.o=kar([...e.p,...kar(f).slice(0,1)])}
 else if(k=='sec')q.o=siklar(h,A);
 else if(k=='kem'){const o=[h.b.la],K=b=>b.t=='k'&&b!=h.b&&b.L.length&&!/^(vertebra|.*rib$|.*phalanx|.*meta)/.test(b.id);for(const b of[...kar(D.filter(b=>K(b)&&b.r==h.b.r)),...kar(D.filter(b=>K(b)&&b.r!=h.b.r&&katli(b))),...kar(D.filter(K))])if(o.length<5&&!o.includes(b.la))o.push(b.la);q.o=kar(o)}
 return q}
const tDog=(q,a)=>a==null?null:q.k=='sec'?a==(q.l||D.find(b=>b.id==q.b).la):q.k=='kem'?a==D.find(b=>b.id==q.b).la:q.k=='bul'?!!a.d:q.p.every((x,i)=>a[i]==x);
async function tBasla(){const e=$('#dk');if(e)tAyar.dk=Math.max(1,Math.min(180,parseInt(e.value)||20));yerelYaz('ta1',tAyar);const no=++tNo,n=tAyar.n;let Q=[];P.innerHTML='<h3>Sorular hazırlanıyor…</h3>';document.body.classList.add('sinav');
 if(tAyar.kap=='y'){const Y=kar(yanlislarim()).slice(0,n).sort((x,y)=>x.s<y.s?-1:1);for(const{k,s}of Y){if(!sahneVar(s))continue;const[id,la0]=k.split('|'),la=yeniAd(la0||'');await tSahne(s);if(no!=tNo)return;const b=D.find(x=>x.id==id);if(!b||!b.m)continue;const l=la?b.L.find(x=>x.la==la):null;if(la&&!l)continue;const q=tSoru({b,l,t:l?'n':b.t},s,hepsi(),['sec','bul']);if(q)Q.push(q)}}
 else{const S1=tAyar.kap=='bu'?[sahneAdi()]:kar(KONU[tAyar.kap][1].map(k=>'k:'+k.id+':'+[...k.l].sort().join(''))),tr=tur,gor=new Set(),don=sahneAdi(),H=[];
  for(const s of S1){await tSahne(s);if(no!=tNo||!T)return;const A=hepsi(),v=new Set(A.map(h=>h.t)),l=konu?konu.l:'';let X=A.filter(h=>S1.length==1?tr.has(h.t):[...l].some(k=>v.has(k))?l.includes(h.t):true);const g={};X.forEach(h=>(g[h.t]=g[h.t]||[]).push(h));Object.values(g).forEach(kar);const sira=[];while(Object.values(g).some(x=>x.length)){for(const t of kar(Object.keys(g)))if(g[t].length)sira.push(g[t].pop())}
   // noktalar kemik adlarından daha sık sorulsun
   const pay=S1.length==1?n:Math.ceil(n/S1.length)+1,al=[];let kem=0;for(const h of sira){if(al.length>=pay)break;const key=h.b.id+'|'+(h.l?h.l.la:'');if(gor.has(key))continue;if(!h.l&&h.t=='k'&&v.has('n')&&kem>=Math.ceil(pay/3)&&(S1.length>1||tr.has('n')))continue;const q=tSoru(h,s,A,tAyar.tip);if(!q)continue;gor.add(key);if(q.p)q.p.forEach(x=>gor.add(h.b.id+'|'+x));if(!h.l&&h.t=='k')kem++;al.push(q)}H.push(al)}
  // konulardan sırayla al
  while(Q.length<n&&H.some(x=>x.length))for(const x of H)if(x.length&&Q.length<n)Q.push(x.shift());if(S1.length>1)Q.sort((a,b)=>S1.indexOf(a.s)-S1.indexOf(b.s))}
 if(!T||no!=tNo)return;if(!Q.length){document.body.classList.remove('sinav');boya();cubuk();return tBas('Bu seçimle soru çıkmıyor. Başka bir bölge, katman ya da soru biçimi seç.')}
 T={ek:'soru',q:Q,a:Q.map(()=>null),i:0,mod:tAyar.mod,dk:tAyar.dk,sn:0,ad:tAyar.kap=='bu'?sahneBas(Q[0].s):tAyar.kap=='y'?'Yanlışlarım':KONU[tAyar.kap][0]+' karma'};tKaydet();tSay();tGoster(0)}
function tDevam(){const y=yarim();if(!y)return tBas();T={ek:'soru',...y};document.body.classList.add('sinav');tSay();tGoster(T.i)}
const ss=n=>`${n/60|0}:${String(n%60).padStart(2,'0')}`,tSure=()=>T.mod=='z'?ss(Math.max(0,T.dk*60-T.sn)):ss(T.sn);
function tSay(){clearInterval(tSaat);tSaat=setInterval(()=>{if(!T||T.bitti||T.ek!='soru'||document.hidden)return;T.sn++;const e=$('#ts');if(e)e.textContent=tSure();if(!ML&&T.sn%10==0)tKaydet();if(T.mod=='z'&&T.sn>=T.dk*60)tBitir()},1000)}
const acik=i=>T.bitti||T.mod=='c'&&T.a[i]!=null&&(T.q[i].k!='esle'||T.a[i][4]);
async function tGoster(i){const no=++tNo,q=T.q[i];T.i=i;T.ek='soru';T.sor=0;quiz=null;kesBirak();lab.innerHTML='';await tSahne(q.s);if(no!=tNo||!T)return;
 const b=D.find(x=>x.id==q.b);if(!b||!b.m){P.innerHTML='<h3>Bu sorunun modeli inmedi</h3><p>İnternetini kontrol et.</p><button class="big" data-tt="git:'+i+'">Yeniden dene</button>';return}
 const l=q.l?b.L.find(x=>x.la==q.l):null;mode=q.k=='bul'||q.k=='kem'?'bul':'ne';kaldir=false;gizli=D.filter(x=>(G.giz||[]).includes(x.id)&&x!=b);const a=T.a[i];
 quiz={b,l:q.p?b.L.find(x=>x.la==q.p[0]):l,t:q.t,bitti:acik(i)?1:0,gz:q.k=='kem',pins:q.p?q.p.map(x=>b.L.find(z=>z.la==x)):null,dogru:tDog(q,a)};if(quiz.pins)quiz.pins.forEach(x=>{delete x.g});if(q.k=='bul'&&a){if(a.p)quiz.tp=a.p;else quiz.sc=D.find(x=>x.id==a.id)}
 boya();cubuk();if(q.p)cerceve([b],{az:q.y[0],el:q.y[1]});else if(quiz.gz&&!quiz.bitti)kadraj(konu&&konu.y||[0,0]);else if(mode=='ne'||quiz.bitti){if(l)yakin(l,b,3.2);else if(enIyi(b)<7&&mode=='ne'){quiz.ortu=1;boya()}}else if(l)cerceve([b],genisYon(b));else aramaKadraj(b,konu&&konu.y||[0,0]);tPanel();P.scrollTop=0}
function tPanel(){bildir();const i=T.i,q=T.q[i],a=T.a[i],ac=acik(i),n=T.q.length,b=quiz.b,d=tDog(q,a),l=quiz.l;
 const kok=q.k=='sec'?({n:'İşaretli yer neresi?',k:'Turuncu kemik hangisi?',m:'Turuncu kas hangisi?',b:'Turuncu bağ hangisi?',s:'Turuncu sinir hangisi?',d:'Turuncu damar hangisi?'}[q.t]):q.k=='bul'?'Modelde bul ve dokun':q.k=='esle'?'Numaralı yerleri adlarıyla eşleştir':'Bu oluşum hangi kemikte?';
 const optik=T.op?`<div class="op">${T.q.map((x,j)=>`<button data-tt="git:${j}" class="${j==i?'i ':''}${acik(j)?(tDog(x,T.a[j])?'d':T.a[j]==null?'':'y'):T.a[j]!=null?'c':''}">${j+1}</button>`).join('')}</div>`:'';
 let g='';if(q.k=='sec'||q.k=='kem')g=`<div class="ops">${q.o.map((o,j)=>`<button data-tt="cev:${j}" class="${ac?o==(q.k=='kem'?b.la:adi({b,l}))?'t':o==a?'f':'':o==a?'s':''}" ${ac?'disabled':''}>${esc(o)}</button>`).join('')}</div>`;
 else if(q.k=='bul')g=ac?`<h3 style="color:var(--${d?'ok':'o'})">${a==null?'Boş bıraktın. Yeri modelde işaretli':d?'Doğru':'Yanlış. Dokunduğun yer: '+esc(a.ad)}</h3>`:`<p>${a?(l?'Yeri işaretledin.':'Bir yapı seçtin.')+(T.mod=='c'?'':' Değiştirmek için başka yere dokun.'):l?esc(b.la)+' üzerinde. Tek parmakla çevirebilirsin.':'Üstündeki yapıları Kaldır ile açabilirsin.'}</p>${T.mod=='c'?'<div class="nav"><button data-tt="goster">Bilmiyorum, göster</button></div>':''}`;
 else{const v=a||[];g=`<div class="es">${q.p.map((x,j)=>`<i>${j+1}</i>`+(ac?`<p class="${v[j]==x?'t':'f'}"><b>${esc(x)}</b>${v[j]==x?'':' · senin cevabın: '+esc(v[j]||'boş')}</p>`:`<select data-es="${j}" aria-label="${j+1} numaralı yer"><option value="">Seç</option>${q.o.map(o=>`<option ${v[j]==o?'selected':''}>${esc(o)}</option>`).join('')}</select>`)).join('')}</div>${!ac&&T.mod=='c'?`<div class="nav"><button data-tt="esok" ${v.slice(0,4).filter(Boolean).length<4?'disabled':''}>Kontrol et</button></div>`:''}`}
 const sr=T.bitti&&T.yal&&T.yal.includes(i)?T.yal:null,on=sr?sr[sr.indexOf(i)-1]??-1:i-1,ar=sr?sr[sr.indexOf(i)+1]??n:i+1;const bos=T.a.filter((x,j)=>!dolu(T.q[j],x)).length;
 P.innerHTML=`<div class="tb"><b>${i+1} / ${n}</b>${T.bitti?'':`<span id="ts">${tSure()}</span>`}<button class="chip" data-tt="optik" aria-pressed="${!!T.op}">Optik</button><button class="chip" data-tt="${T.bitti?'sonuc':'bitir'}">${T.bitti?'Sonuç':'Bitir'}</button></div>`
 +(T.sor?`<h3 style="margin-top:0">${bos?bos+' soru boş. Yine de bitirilsin mi?':'Test bitirilsin mi?'}</h3><div class="nav" style="margin:8px 0 16px"><button data-tt="vaz">Teste dön</button><button class="son" data-tt="eminim">Bitir</button></div>`:'')+optik
 +`<p style="margin:0">${esc(sahneBas(q.s))}</p><h3 style="margin-top:2px">${kok}</h3>${q.k=='bul'||q.k=='kem'?`<h2>${esc(adi({b,l}))}</h2>`:''}${g}${ac?`<p style="margin-top:10px">${q.k=='esle'?esc(b.la):esc(anl({b,l}))}</p>`:''}<div class="nav"><button data-tt="git:${on}" ${on>=0?'':'disabled'}>Önceki</button>${ar<n?`<button class="son" data-tt="git:${ar}">Sonraki</button>`:T.bitti?'<button class="son" data-tt="sonuc">Sonuç</button>':'<button class="son" data-tt="bitir">Bitir</button>'}</div>`}
const dolu=(q,a)=>a!=null&&(q.k!='esle'||a.slice(0,4).filter(Boolean).length==4);
function tCevap(a){const q=T.q[T.i];T.a[T.i]=a;tKaydet();if(acik(T.i)){quiz.bitti=1;quiz.dogru=tDog(q,a);yanlisYaz(q,a);kaldir=false;boya();cubuk();if(q.k=='kem')yakin(quiz.l,quiz.b,3.2);else if(q.k=='bul'&&!quiz.dogru)quiz.l?yakin(quiz.l,quiz.b,3):enIyi(quiz.b)}else boya();tPanel()}
function tBul(h){const b=h.object.userData.b,p=h.point.clone();if(h.object.userData.sol)p.x*=-1;if(!quiz.l){quiz.sc=b;return tCevap({d:b==quiz.b,id:b.id,ad:b.la})}if(b!=quiz.b)return;
 const u=l=>Math.hypot(l.p[0]-p.x,l.p[1]-p.y,l.p[2]-p.z),s=b.L.filter(l=>l.q).sort((x,y)=>u(x)-u(y)),yar=b.m.geometry.boundingSphere.radius;quiz.tp=p.toArray().map(v=>+v.toFixed(1));tCevap({d:s[0]==quiz.l||u(quiz.l)<Math.min(9,yar*.12),ad:s[0].la,p:quiz.tp})}
// yanlışlar birikir, doğru yapılınca düşer
function yanlisYaz(q,a){const yz=(la,d)=>DEPO.sonuc(q.b+'|'+la,!!d,q.s);if(dolu(q,a))DEPO.cevap();if(q.p)q.p.forEach((x,i)=>yz(x,a&&a[i]==x));else yz(q.l||'',tDog(q,a))}
function tBitir(){if(T.mod!='c')T.q.forEach((q,i)=>yanlisYaz(q,T.a[i]));else T.q.forEach((q,i)=>{if(!acik(i))yanlisYaz(q,T.a[i])});T.bitti=1;clearInterval(tSaat);DEPO.yaz('t1',null);const H=DEPO.oku('g1')||[];H.unshift({at:Date.now(),ad:T.ad,n:T.q.length,d:T.q.filter((q,i)=>tDog(q,T.a[i])).length,sn:T.sn});DEPO.yaz('g1',H.slice(0,30));tSonuc()}
function tSonuc(){++tNo;T.ek='sonuc';quiz=null;kaldir=false;lab.innerHTML='';mode='bul';boya();cubuk();const n=T.q.length,R1=T.q.map((q,i)=>dolu(q,T.a[i])?tDog(q,T.a[i])?'d':'y':'b'),say=x=>R1.filter(r=>r==x).length;
 const gr=(f,ad)=>{const g={};T.q.forEach((q,i)=>{const k=f(q);(g[k]=g[k]||[]).push(R1[i])});return Object.entries(g).map(([k,v])=>{const d=v.filter(x=>x=='d').length,z=v.length>2&&d/v.length<.6;return`<div class="sat"><div><span>${esc(ad(k))}${z?' · zayıf':''}</span><span>${d} / ${v.length}</span></div><div class="bar ${z?'z':''}"><i style="width:${d/v.length*100}%"></i></div></div>`}).join('')};
 const ks=T.q.map((q,i)=>i).filter(i=>R1[i]!='d'),ip=q=>q.p?q.p.join(', '):q.l||D.find(b=>b.id==q.b).la,H=(DEPO.oku('g1')||[]).slice(1,6);
 P.innerHTML=`<p style="margin:0">${esc(T.ad)} · ${ss(T.sn)}</p><div class="say">${say('d')} / ${n}</div><p>${say('d')} doğru, ${say('y')} yanlış, ${say('b')} boş</p>${ks.length?`<button class="big" data-tt="yal:1">Yanlış ve boşları incele</button>`:''}<button class="big" data-tt="yal:0" style="background:none;color:var(--ink);border-color:var(--line)">Bütün soruları gör</button><button class="big" data-tt="yeni" style="background:none;color:var(--ink);border-color:var(--line)">Yeni test</button>`
 +`<h3>Konulara göre</h3>${gr(q=>q.s,sahneBas)}<h3>Soru biçimine göre</h3>${gr(q=>q.k,k=>TIP[k])}`+(ks.length?`<h3>Yanlış ve boşlar</h3>${ks.map(i=>`<button class="li" data-tt="git:${i}"><b>${i+1}. ${esc(ip(T.q[i]))}</b><span>${R1[i]=='b'?'Boş':'Yanlış'} · ${TIP[T.q[i].k]}</span></button>`).join('')}`:'')
 +(H.length?`<h3>Önceki testler</h3>${H.map(h=>`<div class="sat"><div><span>${esc(h.ad)}</span><span>${h.d} / ${h.n}</span></div></div>`).join('')}`:'');P.scrollTop=0}
function tDokun(d){const[a,v]=d.tt.split(/:(.*)/);
 if(a=='basla')tBasla();else if(a=='devam')tDevam();else if(a=='yeni')tAc();else if(a=='sonuc')tSonuc();
 else if(a=='kap'){tAyar.kap=v;tBas()}else if(a=='n'){tAyar.n=+v;tBas()}else if(a=='mod'){tAyar.mod=v;tBas()}
 else if(a=='tip'){const L=tAyar.tip;L.includes(v)?L.length>1&&L.splice(L.indexOf(v),1):L.push(v);tBas()}else if(a=='tur'){tur.has(v)?tur.size>1&&tur.delete(v):tur.add(v);tBas()}
 else if(a=='git'){let i=+v;tGoster(i)}else if(a=='yal'){T.yal=v=='1'?T.q.map((q,i)=>i).filter(i=>!dolu(T.q[i],T.a[i])||!tDog(T.q[i],T.a[i])):null;tGoster(T.yal?T.yal[0]:0)}
 else if(a=='cev')tCevap(T.q[T.i].o[v]);else if(a=='esok'){const x=[...T.a[T.i]];x[4]=1;tCevap(x)}else if(a=='goster')tCevap({d:false,ad:'bilmiyorum'})
 else if(a=='optik'){T.op=!T.op;tPanel()}else if(a=='bitir'){T.sor=1;tPanel();P.scrollTop=0}else if(a=='vaz'){T.sor=0;tPanel()}else if(a=='eminim')tBitir()}
document.addEventListener('change',e=>{const s=e.target;if(!T||s.dataset.es==null)return;const v=[...(T.a[T.i]||[])];v[s.dataset.es]=s.value||null;for(let j=0;j<4;j++)if(j!=s.dataset.es&&s.value&&v[j]==s.value)v[j]=null;T.a[T.i]=v.some(Boolean)?v:null;tKaydet();tPanel()});
