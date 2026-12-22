const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),V=$('#v'),lab=$('#lab'),P=$('#p');
const YON={'Ön':[0,0],'Arka':[180,0],'Sağ':[-90,0],'Sol':[90,0],'Üst':[0,89],'Alt':[0,-89]};
const KAT={m:['Kas','#c65a4b'],b:['Bağ','#cfe0d6'],s:['Sinir','#f0cf4a'],d:['Damar','#e2473e'],y:['Yapışma yerleri','#ff6b57']},TUR={n:'Noktalar',k:'Kemikler',m:'Kaslar',b:'Bağlar',s:'Sinirler',d:'Damarlar'};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// kayıt: yalnız bu sayfanın anahtarı
const kayit=(()=>{try{return JSON.parse(localStorage.getItem('an3d.v1'))||{}}catch(e){return{}}})(),yaz=()=>{try{localStorage.setItem('an3d.v1',JSON.stringify({r:reg,l:[...kat]}))}catch(e){}};
let D=[],GR={},reg=REG[kayit.r]&&kayit.r!='hepsi'?kayit.r:'kafa',konu=null,G=REG[reg],kat=new Set(kayit.l||[]),mode='gez',sel=null,lm=null,yama=null,ad=false,tek=false,one=false,renk=false,T=null,kes='',kaldir=false,gizli=[],tur=null,quiz=null,skor={t:0,n:0},yanlis=[],R,S,C,dirty=true,moving=0,anim=null,YAP=[];
const cam={t:[0,0,0],az:0,el:0,d:900};
const buf=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
const geo=(x,t)=>{const g=new THREE.BufferGeometry(),a=buf(x.v,Int16Array),f=new Float32Array(a.length);for(let i=0;i<a.length;i++)f[i]=a[i]/x.s+x.c[i%3];g.setAttribute('position',new THREE.BufferAttribute(f,3));g.setIndex(new THREE.BufferAttribute(buf(x.i,Uint16Array),1));
 if(x.g){const q=buf(x.g,Uint8Array),k=new Float32Array(q.length*3),A=t=='k'?[.30,.17,.09]:[.30,.22,.22],B=[1.06,1.04,1],m=t=='k'?205:235;for(let i=0;i<q.length;i++){const u=Math.min(1,Math.pow(q[i]/m,1.15));for(let j=0;j<3;j++)k[i*3+j]=A[j]+(B[j]-A[j])*u}g.setAttribute('color',new THREE.BufferAttribute(k,3))}
 g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();return g};
const olc=document.createElement('canvas').getContext('2d'),renkler={k:'#e3d6ba',b:'#c4d6cf',s:'#efcb45',d:'#dc3b33',v:'#4a78cf'},hedef=new THREE.Color('#ff8a3c'),secili=new THREE.Color('#ffc46b');
const tonla=(b,i)=>{const c=new THREE.Color(b.t=='m'?'#b04a3e':b.t=='d'&&b.v?renkler.v:renkler[b.t]);if(b.t=='m')c.offsetHSL(((i*37)%11-5)/520,((i*53)%7-3)/60,((i*29)%9-4)/80);return c};
const RP=['#e8c9a0','#a9c7d8','#d9a7a0','#b7cf9f','#d8c778','#c3b0d6','#e0b27c','#9fcfc0','#d3a5c0','#c9c9b0'];
const KR={'occipital-bone':1,'frontal-bone':0,'parietal-bone':4,'temporal-bone':3,'sphenoid-bone':2,'ethmoid-bone':8,maxilla:7,mandible:6,'zygomatic-bone':9,'nasal-bone':2,'lacrimal-bone':8,'palatine-bone':5,vomer:4,'inferior-nasal-concha-bone':3},SR={},renkli=b=>{if(b.z)return'#ece4d2';if(b.id in KR)return RP[KR[b.id]];if(!(b.id in SR))SR[b.id]=Object.keys(SR).length;return RP[SR[b.id]%10]};
const DUZ={ic:new THREE.Plane(new THREE.Vector3(0,-1,0),1634.8),orta:new THREE.Plane(new THREE.Vector3(-1,0,0),0)};
// veri paketleri gerektikçe iner
const PK={};let bekle=0,bitti_=0;
function mesaj(){const m=$('#msg');if(!bekle){m.hidden=true;return}m.hidden=false;const bos=!D.some(b=>b.m);m.className=bos?'':'k';m.innerHTML='<span>Model yükleniyor…<u><i style="width:'+(100*bitti_/Math.max(1,bitti_+bekle))+'%"></i></u></span>'}
function paket(p){return PK[p]||(PK[p]=(async()=>{bekle++;mesaj();try{const r=await fetch('veri/'+p+'.json');if(!r.ok)throw Error(p+' '+r.status);const z=await r.json();
 if(p.startsWith('yap-'))for(const k of z){k.m=new THREE.Mesh(geo(k),new THREE.MeshStandardMaterial({color:k.k=='o'?'#ff6b57':'#5fb0ff',roughness:.8,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));k.bb=D.find(b=>b.id==k.b);k.m.userData.y=k;k.m.visible=false;S.add(k.m);YAP.push(k)}
 else for(const b of D)if(b.p==p&&z[b.id]){const g=geo(z[b.id],b.t),t=b.t;b.renk=tonla(b,D.indexOf(b));b.ce=g.boundingSphere.center.toArray();b.m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:b.renk,roughness:t=='k'?.62:t=='m'?.55:.5,transparent:true,vertexColors:!!z[b.id].g,side:t=='k'?THREE.FrontSide:THREE.DoubleSide}));b.m.userData.b=b;b.m.visible=false;S.add(b.m);
  if(!b.o){b.w=new THREE.Mesh(g,b.m.material);b.w.scale.x=-1;b.w.userData={b,sol:1};b.w.visible=false;S.add(b.w)}}
 }catch(e){console.error(e);delete PK[p];hata=1}finally{bekle--;bitti_=bekle?bitti_+1:0;mesaj()}})())}
let hata=0;
const gerek=()=>{const L=G.b.map(x=>'kemik-'+x);if(kat.has('m'))L.push(...(G.g||[]).map(x=>'kas-'+x));if(kat.has('b'))L.push(...(G.j||[]).map(x=>'bag-'+x));if(kat.has('s'))L.push(...(G.s||[]).map(x=>'sinir-'+x));if(kat.has('d'))L.push(...(G.d||[]).map(x=>'damar-'+x));if(kat.has('y'))L.push(...G.b.map(x=>'yap-'+x));return L};
async function yukle(){hata=0;await Promise.all(gerek().map(paket));if(hata){const m=$('#msg');m.hidden=false;m.className='k';m.innerHTML='<span>Bir parça inmedi. İnternetini kontrol edip bölgeye yeniden dokun.</span>'}}
const katli=b=>{const p=b.p.slice(b.p.indexOf('-')+1);return b.t=='k'?G.b.includes(p)&&(!G.al||G.al.test(b.id)):kat.has(b.t)&&(G[{m:'g',b:'j',s:'s',d:'d'}[b.t]]||[]).includes(p)},icinde=b=>b.m&&katli(b)&&!gizli.includes(b);
const odak=b=>b.t!='k'||!G.h||G.h.includes(b.r)||G.h[0]=='boyun'&&/^(atlas|axis|vertebra-c|hyoid)/.test(b.id);
function kur(){
 R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.outputEncoding=THREE.sRGBEncoding;V.prepend(R.domElement);
 S=new THREE.Scene();C=new THREE.PerspectiveCamera(28,1,5,9000);S.add(C);S.add(new THREE.HemisphereLight('#dff3f2','#3a2a20',.30));const l=new THREE.DirectionalLight('#fff1da',.80);l.position.set(-1.5,1.25,-.25);C.add(l);C.add(l.target);l.target.position.set(0,0,-1);const l2=new THREE.DirectionalLight('#cfe6ff',.10);l2.position.set(1.2,-.2,.2);C.add(l2);C.add(l2.target);l2.target.position.set(0,0,-1);
 new ResizeObserver(boy).observe(V);boy();requestAnimationFrame(dongu)}
function boy(){const w=V.clientWidth,h=V.clientHeight;if(!w||!h)return;R.setSize(w,h);C.aspect=w/h;C.updateProjectionMatrix();dirty=true}
const yonV=(az,el)=>{const a=az*Math.PI/180,e=el*Math.PI/180;return new THREE.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e))};
function koy(){const t=new THREE.Vector3(...cam.t);C.position.copy(yonV(cam.az,cam.el).multiplyScalar(cam.d).add(t));C.near=Math.max(3,cam.d*.02);C.updateProjectionMatrix();C.up.set(0,1,0);C.lookAt(t);C.updateMatrixWorld()}
function git(o){const a={...cam,t:[...cam.t]},b={...(anim?anim.b:cam),...o};b.az=a.az+((b.az-a.az+540)%360+360)%360-180;if(still){Object.assign(cam,b);dirty=true;return}anim={a,b,s:performance.now()}}
function dongu(n){if(anim){const k=Math.max(0,Math.min(1,(n-anim.s)/420)),e=1-(1-k)**3,{a,b}=anim;for(const x of['az','el','d'])cam[x]=a[x]+(b[x]-a[x])*e;cam.t=a.t.map((v,i)=>v+(b.t[i]-v)*e);if(k==1)anim=null;dirty=true;moving=n}
 if(dirty){dirty=false;koy();R.render(S,C);etiket(n-moving>90);if(n-moving<=90)dirty=true}requestAnimationFrame(dongu)}
const elle=()=>{anim=null;dirty=true;moving=performance.now()};
function kutuya(b,yon){const s=b.getCenter(new THREE.Vector3()),z=b.getSize(new THREE.Vector3()),f=Math.tan(14*Math.PI/180),y=yon||anim&&anim.b||cam,us=Math.abs(y.el)>60,w=us?z.x:Math.abs(Math.cos(y.az*Math.PI/180))*z.x+Math.abs(Math.sin(y.az*Math.PI/180))*z.z,h=us?z.z:z.y,p=Math.max(.7,1-50/V.clientHeight),pw=Math.max(.62,1-150/V.clientWidth);
 const d=Math.max(h/2/f/p,w/2/f/C.aspect/pw)+Math.min(z.x,z.z)/2;git({t:s.toArray(),d:Math.max(d,60),...(yon||{})})}
function cerceve(L,yon,iki){const b=new THREE.Box3();L.forEach(x=>{b.union(x.m.geometry.boundingBox);if(iki&&x.w){const q=x.m.geometry.boundingBox.clone(),a=q.min.x;q.min.x=-q.max.x;q.max.x=-a;b.union(q)}});if(!b.isEmpty())kutuya(b,yon)}
function kadraj(yon){const y=yon?{az:yon[0],el:yon[1]}:undefined;if(G.k)return kutuya(new THREE.Box3(new THREE.Vector3(...G.k[0]),new THREE.Vector3(...G.k[1])),y);cerceve(D.filter(b=>b.t=='k'&&b.m&&katli(b)&&odak(b)),y,G.iki)}
// görünürlük ve renk
function boya(){const gz=quiz&&quiz.gz&&!quiz.bitti,h=gz?null:quiz&&quiz.b,nokta=!gz&&quiz&&!!quiz.l,o1=mode=='gez'?(tek?sel:null):nokta?h:null;
 R.clippingPlanes=kes?[DUZ[kes]]:[];
 let i=0;for(const b of D){if(!b.m)continue;const M=b.m.material,g=icinde(b)||b==sel&&mode=='gez'||b==h;i++;
  let sol=o1&&b!=o1;if(mode=='ne'&&quiz&&!nokta&&b!=h&&b.t!='k'&&h.t!='k')sol=true;if(nokta&&b.t!='k')sol=true;if(T&&quiz&&mode=='bul'&&quiz.bitti&&!nokta&&b!=h&&b.t!='k')sol=true;if(one&&mode=='gez'&&sel&&b!=sel&&b.t!='k')sol=true;
  const yari=b.t=='k'&&b!=o1&&(mode=='gez'?one&&sel&&sel.t!='k'&&!tek:mode=='ne'&&h&&h.t=='b'&&!nokta);b.m.visible=g;if(b.w)b.w.visible=g&&!!G.iki&&!(o1&&b==o1);M.opacity=sol?(b.t=='k'?.1:.05):yari?.42:1;M.depthWrite=!sol&&!yari;b.m.renderOrder=sol||yari?2:0;if(b.w)b.w.renderOrder=b.m.renderOrder;M.side=b.t=='k'&&!kes?THREE.FrontSide:THREE.DoubleSide;
  const isa=quiz&&!nokta&&b==h&&(mode=='ne'||quiz.bitti),se=mode=='gez'&&b==sel||quiz&&!quiz.bitti&&quiz.sc==b;
  M.color.copy(isa?hedef:se?secili:renk&&b.t=='k'?new THREE.Color(renkli(b)):b.renk);M.emissive.set(isa||se&&b.t!='k'?'#4a1c04':'#000')}
 for(const k of YAP){const b=k.bb;k.m.visible=kat.has('y')&&mode=='gez'&&b.m&&b.m.visible&&b.m.material.opacity>.5;k.m.material.emissive.set(k==yama?'#553300':'#000')}dirty=true}
const ray=new THREE.Raycaster(),kesik=p=>kes&&DUZ[kes].distanceToPoint(p)<0;
const gorunen=()=>{const L=[];for(const b of D)if(b.m&&b.m.visible&&b.m.material.opacity>.5){L.push(b.m);if(b.w&&b.w.visible)L.push(b.w)}return L};
const ortulu=(p,d,L)=>{ray.set(p.clone().addScaledVector(d,900),d.clone().negate());ray.far=897.4;return!!vur(L)};
const vur=L=>ray.intersectObjects(L).find(h=>!kesik(h.point));
function noktalar(){if(mode=='gez')return sel&&sel.L?sel.L:[];if(!quiz)return[];if(quiz.pins)return quiz.pins;if(quiz.tp){const x={p:quiz.tp,n:[0,0,0],la:'',q:0,tk:quiz.bitti?1:0};return quiz.bitti?quiz.l?quiz.dogru?[quiz.l]:[quiz.l,x]:[]:[x]}if(!quiz.l)return[];return mode=='ne'||quiz.bitti?[quiz.l]:[]}
function etiket(tam){const w=V.clientWidth,h=V.clientHeight,L=noktalar(),b=mode=='gez'?sel:quiz&&quiz.b,out=[],kutu=[];
 if(b&&!L.length&&b.m&&(mode=='gez'||quiz.bitti)){const v=new THREE.Vector3(...b.ce).project(C);lab.innerHTML='';return}
 if(!b||!L.length){lab.innerHTML='';return}
 const v=new THREE.Vector3(),k=new THREE.Vector3();let gm=null;
 for(const l of L){v.set(...l.p);if(kesik(v)&&l!=lm){l.x=null;continue}k.copy(C.position).sub(v);const on=l==lm||mode!='gez';let g=true;
  if(tam&&(!on||quiz&&quiz.pins)){gm=gm||gorunen();const d=k.length();ray.set(C.position,k.clone().negate().normalize());ray.far=d-(quiz&&quiz.pins?7:2.6);l.g=!vur(gm)}
  if(!on)g=l.g!==false;v.project(C);const x=(v.x+1)/2*w,y=(1-v.y)/2*h;l.x=null;if(x<0||y<0||x>w||y>h||v.z>1)continue;l.x=g||on?x:null;l.y=y;if(!g&&!on)continue;out.push({l,x,y,on})}
 out.sort((a,b)=>b.on-a.on||b.l.q-a.l.q);let s='';
 for(const {l,x,y,on} of out){if(quiz&&quiz.pins&&mode!='gez'){s+=`<i class="no ${l.g===false?'ar':''}" style="left:${x}px;top:${y}px">${quiz.pins.indexOf(l)+1}</i>`;continue}
  s+=`<i class="${on?'on':''} ${l.tk?'tk':''}" style="left:${x}px;top:${y}px"></i>`;if(!l.la)continue;if(mode=='ne'&&!quiz.bitti)continue;if(!on&&!ad)continue;
  olc.font=`700 ${on?17:15}px "Alegreya Sans",system-ui,sans-serif`;const en=olc.measureText(l.la).width+16,sol=x>w/2;let X=sol?x-14-en:x+14,Y=y;if(X<4||X+en>w-4){X=Math.min(Math.max(4,x-en/2),w-en-4);Y=y-30}const r=[X,Y-13,X+en,Y+13];if(kutu.some(q=>q[0]<r[2]&&q[2]>r[0]&&q[1]<r[3]&&q[3]>r[1])&&!on)continue;kutu.push(r);
  s+=`<b class="${on?'on':''}" style="left:${X}px;top:${Y-12}px">${esc(l.la)}</b>`}
 lab.innerHTML=s}
// dokunma: bir parmak çevirir, iki parmak kaydırır ve yaklaştırır
const pt=new Map();let bas=null;const YK=[35,6500];
V.addEventListener('pointerdown',e=>{if(e.target.closest('button,#kart'))return;try{V.setPointerCapture(e.pointerId)}catch(z){}pt.set(e.pointerId,[e.clientX,e.clientY]);bas=pt.size==1?{t:performance.now(),k:0}:null});
const kaydir=(dx,dy)=>{const q=cam.d*2*Math.tan(14*Math.PI/180)/V.clientHeight,x=new THREE.Vector3().setFromMatrixColumn(C.matrixWorld,0),y=new THREE.Vector3().setFromMatrixColumn(C.matrixWorld,1);cam.t=cam.t.map((v,i)=>v-dx*q*x.getComponent(i)+dy*q*y.getComponent(i))};
V.addEventListener('pointermove',e=>{const a=pt.get(e.pointerId);if(!a)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];
 if(pt.size==1){if(bas&&(bas.k+=Math.abs(dx)+Math.abs(dy))<7){a[0]=e.clientX;a[1]=e.clientY;return}if(e.buttons==2||e.shiftKey)kaydir(dx,dy);else{cam.az-=dx*.45;cam.el=Math.max(-89,Math.min(89,cam.el+dy*.45))}}
 else{const o=[...pt.entries()].find(z=>z[0]!=e.pointerId)[1],u=Math.hypot(a[0]-o[0],a[1]-o[1]),n=Math.hypot(e.clientX-o[0],e.clientY-o[1]);cam.d=Math.max(YK[0],Math.min(YK[1],cam.d*u/Math.max(n,1)));kaydir(dx/2,dy/2)}
 a[0]=e.clientX;a[1]=e.clientY;elle()});
const birak=e=>{if(!pt.delete(e.pointerId))return;if(e.type=='pointerup'&&bas&&bas.k<7&&performance.now()-bas.t<600)dokun(e);bas=null;dirty=true};
V.addEventListener('pointerup',birak);V.addEventListener('pointercancel',birak);V.addEventListener('contextmenu',e=>e.preventDefault());
V.addEventListener('wheel',e=>{if(e.target.closest('#kart'))return;e.preventDefault();cam.d=Math.max(YK[0],Math.min(YK[1],cam.d*Math.exp(e.deltaY*.0012)));elle()},{passive:false});
let sonD=0,sonB=null;
function dokun(e){if(acikKart){acikKart='';cubuk();return}const r=V.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 if(mode=='gez'&&!kaldir&&sel&&sel.L){let en=null,u=24;for(const l of sel.L)if(l.x!=null){const d=Math.hypot(l.x-x,l.y-y);if(d<u){u=d;en=l}}if(en){noktaSec(en,false);return}}
 ray.far=Infinity;ray.setFromCamera({x:x/r.width*2-1,y:1-y/r.height*2},C);const L=gorunen();if(mode=='gez')for(const k of YAP)if(k.m.visible)L.push(k.m);const h=vur(L),u=h&&h.object.userData;
 if(kaldir&&(mode!='ne')){if(u&&u.b)gizle(u.b);return}
 if(mode=='bul'){if(h&&quiz&&!quiz.bitti&&!quiz.gz)T?tBul(h):bulCevap(h);return}
 if(mode=='gez'){if(u&&u.y){sec(u.y.bb,false);yama=u.y;boya();panel()}else if(u){const n=performance.now(),cf=n-sonD<350&&sonB==u.b;sonD=n;sonB=u.b;sec(u.b,false);if(cf)u.b.t=='k'?cerceve([u.b]):enIyi(u.b)}else if(!tek&&(sel||yama)){sel=lm=yama=null;boya();cubuk();panel()}}}
function sec(b,yak=true){if(sel!=b)lm=null;one=yak&&b.t!='k';yama=null;sel=b;(b.L||[]).forEach(l=>{delete l.g});boya();cubuk();panel();if(yak)one?enIyi(b):cerceve([b])}
function gizle(b){gizli.push(b);if(sel==b){sel=lm=yama=null;tek=false}boya();cubuk();if(mode=='gez')panel()}
// noktayı en iyi gösteren yön: diğer görünür yapıların arkasında kalmayan açı
const bak=(l,b)=>{const n=l.n,az=Math.atan2(n[0],n[2])*180/Math.PI,el=Math.max(-80,Math.min(80,Math.asin(Math.max(-1,Math.min(1,n[1])))*180/Math.PI)),t=new THREE.Vector3(...l.p),L=mode=='gez'&&!tek?gorunen():[b.m],N=new THREE.Vector3(...n);let iy=[az,el],s=-9;
 for(let a=-60;a<=60;a+=30)for(let e=-50;e<=50;e+=25){const E=Math.max(-85,Math.min(85,el+e)),d=yonV(az+a,E),dt=d.dot(N);if(dt<.25)continue;const q=dt-Math.abs(E)/400-(ortulu(t,d,L)?2:0);if(q>s){s=q;iy=[az+a,E]}}
 return{az:iy[0],el:iy[1],kap:s<0}};
function yakin(l,b,k){const y=b.m.geometry.boundingSphere.radius,z=bak(l,b);git({t:l.p.map((v,i)=>v*.75+b.ce[i]*.25),d:Math.max(y*k,90),az:z.az,el:z.el});return z.kap}
function noktaSec(l,yak=true){lm=l;yama=null;if(yak&&yakin(l,sel,2.6)&&!tek){tek=true}boya();cubuk();panel(!yak)}
async function sahne(yon,l){sel=lm=yama=null;tek=false;kaldir=false;gizli=D.filter(b=>(G.giz||[]).includes(b.id));tur=null;boyaGuvenli();cubuk();if(mode=='gez')panel();yaz();const g=G;await yukle();if(g!=G)return;boya();cubuk();kadraj(yon||[0,0]);if(T)tAc();else if(mode=='gez')panel();else soru()}
const boyaGuvenli=()=>{quiz=null;boya()};
function bolge(r){reg=r;konu=null;G=REG[r];kes='';renk=r=='kafa';return sahne()}
function konuAc(k){reg=k.r;konu=k;G={...REG[k.r],...(k.k?{}:{k:REG[k.r].k}),...k,ad:k.ad};kat=new Set([...k.l]);kes=k.kes||'';renk=!!k.renk;return sahne(k.y)}
async function katman(t){kat.has(t)?kat.delete(t):kat.add(t);yaz();cubuk();if(sel&&sel.t!='k'&&!kat.has(sel.t)){sel=null;tek=false}boya();await yukle();boya();cubuk();if(T)tAc();else if(mode=='gez')panel();else{tur=null;soru()}}
const IK={m:'<path d="M12 2.5c-4 4-5.5 7-5.5 9.5s1.5 5.500 5.500 9.500c4-4 5.500-7 5.500-9.500S16 6.500 12 2.500z"/><path d="M12 6v12M9 9.500c-.6 1.700-.6 3.300 0 5M15 9.500c.6 1.700.6 3.300 0 5"/>',b:'<path d="M5 3v5c0 2 14 2 14 0V3M5 21v-5c0-2 14-2 14 0v5M9 9.500v5M12 9.700v4.600M15 9.500v5"/>',s:'<path d="M12 2.500v7M12 9.500 6 15v6M12 9.500l6 5.500v6M12 9.500V21M6 17l-3 2M18 17l3 2"/>',d:'<path d="M8 3v5c0 3 3 3 3 6v7M16 3v5c0 3-3 3-3 6v7"/><path d="M8 3h0M16 3h0"/>',y:'<circle cx="6.500" cy="17.500" r="3.500" fill="currentColor"/><circle cx="17.500" cy="6.500" r="3.500"/><path d="m9.200 14.800 5.600-5.600"/>',
 yon:'<path d="m12 3 8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>',kaldir:'<path d="M4 20 14.500 9.500M13 5l6 6 1.500-1.500a4.200 4.200 0 0 0-6-6z"/>',geri:'<path d="M8 5 4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11H9"/>',sifir:'<path d="M20 12a8 8 0 1 1-2.500-5.800M20 3v4.500h-4.500"/>',gizle:'<path d="M3 12c4-6.500 14-6.500 18 0-4 6.500-14 6.500-18 0zM4 4l16 16"/>',tek:'<circle cx="12" cy="12" r="4"/><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/>',one:'<circle cx="12" cy="12" r="3.500"/><path d="M12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M18.400 5.600l-1.800 1.800M7.400 16.600l-1.800 1.800"/>',ad:'<path d="M3 12V4h8l10 10-8 7zM7.500 8.500h0"/>',yak:'<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500 21 21M10.500 7.500v6M7.500 10.500h6"/>',ok:'<path d="m6 9 6 6 6-6"/>',kapat:'<path d="M5 5l14 14M19 5 5 19"/>'};
const ik=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IK[k]}</svg>`,rb=(o,k,ad_,p,x='')=>`<button class="rb" ${o} ${p==null?'':`aria-pressed="${!!p}"`} ${x}>${ik(k)}<span>${ad_}</span></button>`;
let acikKart='';
function cubuk(){const h=$('#bolge');h.innerHTML=`<span>${esc(G.ad)}</span>${ik('ok')}`;h.setAttribute('aria-expanded',acikKart=='sec');
 const var_={m:G.g,b:G.j,s:G.s,d:G.d,y:G.b};$('#kat').innerHTML=Object.entries(KAT).filter(([k])=>(var_[k]||[]).length&&(k!='y'||mode=='gez')).map(([k,[n,r]])=>rb(`data-k="${k}"`,k,k=='y'?'Yapışma':n,kat.has(k),`style="--c:${r}"`)).join('');
 $('#yan').innerHTML=rb('data-kart="gor"','yon','Görünüm',acikKart=='gor'||!!kes)+(mode!='ne'&&!(quiz&&quiz.gz)&&!(T&&T.ek!='soru')?rb('data-t="kaldir"','kaldir','Kaldır',kaldir):'')+(gizli.length?rb('data-t="geri"','geri','Geri al')+rb('data-t="sifir"','sifir','Sıfırla'):'');
 const c=(o,b,p)=>`<button class="chip" ${o} aria-pressed="${!!p}">${b}</button>`,K=$('#kart');K.hidden=!acikKart;K.className=acikKart;
 if(acikKart=='gor')K.innerHTML=`<div class="yn">${[['Üst',1],['Sağ',3],['Ön',4],['Sol',5],['Alt',7],['Arka',8]].map(([y,i])=>`<button data-y="${y}" style="grid-area:${(i/3|0)+1}/${i%3+1}">${y}</button>`).join('')}</div><div class="sr">${G.b.includes('kafa')?c('data-x="ic"','Kafa içi',kes=='ic'):''}${G.iki?c('data-x="orta"','Ortadan kes',kes=='orta'):''}${c('data-t="renk"','Renkli kemikler',renk)}</div>`;
 else if(acikKart=='sec')K.innerHTML=`<h3>Bölgeler</h3><div class="bg">${Object.entries(REG).map(([k,v])=>`<button data-r="${k}" aria-pressed="${reg==k&&!konu}">${v.ad}</button>`).join('')}</div>${KONU.map(([a,L],i)=>`<h3>${a} konuları</h3>${L.map((k,j)=>`<button class="li d ${k==konu?'on':''}" data-n="${i},${j}"><b>${esc(k.ad)}</b></button>`).join('')}`).join('')}`;
 else K.innerHTML=''}
const kart=k=>{acikKart=acikKart==k?'':k;cubuk();if(acikKart=='sec')$('#kart').scrollTop=0};
const satir=(l,i)=>`<button class="li ${l==lm?'on':''}" data-l="${i}"><b>${esc(l.la)}</b><span>${esc(l.tr)}</span></button>`,alt=b=>b.t=='k'?b.tr:b.t=='m'?GR[b.g]:b.t=='b'?'Bağ, eklem yapısı':b.t=='s'?'Sinir':b.v?'Ven':'Arter',bsat=b=>`<button class="li" data-b="${b.id}"><b>${esc(b.la)}</b><span>${esc(alt(b))}</span></button>`;
const KAYNAK='<small>Model: <a href="https://www.z-anatomy.com">Z-Anatomy</a>, CC BY-SA 4.0; BodyParts3D, The Database Center for Life Science, CC BY-SA 2.1 Japan. Yüzeyler işlendi, girinti ve çıkıntılar biraz belirginleştirildi, adlara Türkçe eklendi, kafatasındaki bazı noktalar elle yerleştirildi. Model dosyaları CC BY-SA 4.0. Bütün yapılar yok. Ders kaynağı değildir, sınav için hocanın slaytı esastır.</small>';
function panel(dur){if(mode!='gez')return;const ara=`<input id="q" type="search" placeholder="Ara: olecranon, delik, n. ulnaris…" autocomplete="off">`;
 if(!sel){const V1=D.filter(b=>katli(b)&&odak(b)),bol=(t,k)=>{const L=V1.filter(b=>b.t==k&&!b.z);return L.length?`<details ${k=='k'&&!kat.size||k!='k'&&kat.has(k)&&[...kat][0]==k?'open':''}><summary>${t} (${L.length})</summary>${L.map(bsat).join('')}</details>`:''};
  P.innerHTML=ara+`<div id="so"><h2 style="font-style:normal">${esc(G.ad)}</h2><p>${kaldir?'Dokunduğun yapı kalkar. Bitince Kaldır düğmesine yeniden dokun.':'Bir yapıya dokun. Tek parmak çevirir, iki parmak yaklaştırır ve kaydırır.'}</p>${bol('Kemikler','k')}${bol('Kaslar','m')}${bol('Bağlar','b')}${bol('Sinirler','s')}${bol('Damarlar','d')}</div>`+KAYNAK}
 else{const kl=(t,L,c)=>L&&L.length?`<h3>${t}</h3>${L.map(k=>`<div class="ks" style="--c:var(--${c})">${esc(k)}</div>`).join('')}`:'',b=sel,ba=yama?yama.la:lm?lm.la:b.la,ac=yama?(yama.k=='o'?'Başlangıç yeri (origo) · ':'Yapışma yeri (insertio) · ')+b.la:lm?lm.tr+' · '+b.la:alt(b);
  P.innerHTML=ara+`<div id="so"><div class="two"><h2>${esc(ba)}</h2><button class="kp" data-kapat aria-label="Kapat">${ik('kapat')}</button></div><p>${esc(ac)}</p><div class="ey">${rb('data-t="yak"','yak','Yaklaş')}${rb('data-t="gizle"','gizle','Gizle')}${rb('data-t="tek"','tek','Yalnız bu',tek)}${b.t!='k'?rb('data-t="one"','one','Öne çıkar',one):''}${b.L&&b.L.length?rb('data-t="ad"','ad','Adlar',ad):''}</div>`
  +(b.L&&b.L.length?`<h3>Üzerindeki noktalar</h3>${b.L.map(satir).join('')}`:'')+(b.t=='k'?kl('Burada işaretli başlangıç yerleri (origo)',b.ko,'o')+kl('Burada işaretli yapışma yerleri (insertio)',b.ke,'e'):kl('Modelde işaretli başlangıç yeri (origo)',b.oy,'o')+kl('Modelde işaretli yapışma yeri (insertio)',b.ey,'e'))+(b.ko||b.ke||b.oy||b.ey?'<p>Modelde her yapışma yeri işaretli değil.</p>':'')+'</div>'+KAYNAK}
 if(!dur)P.scrollTop=0}
const duz=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
P.addEventListener('input',e=>{if(e.target.id!='q')return;const a=duz(e.target.value.trim());if(a.length<2){if(!a){panel();P.querySelector('#q').focus()}return}
 const r=[],w=a.split(/\s+/),uy=s=>{s=duz(s);return w.every(x=>s.includes(x))};for(const b of D){if(uy(b.la+' '+(b.tr||'')))r.push(bsat(b));(b.L||[]).forEach((l,i)=>{if(uy(l.la+' '+l.tr))r.push(`<button class="li" data-b="${b.id}" data-l="${i}"><b>${esc(l.la)}</b><span>${esc(l.tr)} · ${esc(b.la)}</span></button>`)})}
 $('#so').innerHTML=r.slice(0,60).join('')||'<p>Bu adla bir yer yok. Latince ya da Türkçe başka bir kelime dene.</p>'});
// aramadan ya da listeden açma: yapı başka bölgedeyse o bölgeye geçer
async function ac(id,li){const b=D.find(x=>x.id==id);if(!katli(b)){const p=b.p.slice(b.p.indexOf('-')+1),a={k:'b',m:'g',b:'j',s:'s',d:'d'}[b.t],U=Object.entries(REG).filter(([k,v])=>(v[a]||[]).includes(p)&&(b.t!='k'||!v.al||v.al.test(b.id))),r=b.t=='k'&&REG[p]?p:U.find(([k,v])=>!v.h||v.h.includes(p))?.[0]||U[0][0];if(b.t!='k')kat.add(b.t);await bolge(r)}
 gizli=gizli.filter(x=>x!=b);await yukle();sec(b,li==null);if(li!=null)noktaSec(b.L[li])}
// dışarıdan açma: #y=scapula, #y=scapula&n=Fossa infraspinata, #k=0,1 (kurul ve konu sırası)
function adres(){const h=new URLSearchParams(location.hash.slice(1)),y=h.get('y'),n=h.get('n'),k=h.get('k');if(!y&&!k)return;if(mode!='gez'||T)kip('gez');
 if(k){const[i,j]=k.split(',').map(Number),x=KONU[i]&&KONU[i][1][j];if(x)konuAc(x);return}
 const e=duz(y),b=D.find(b=>b.id==y)||D.find(b=>duz(b.la)==e);if(!b)return;const i=n?(b.L||[]).findIndex(l=>duz(l.la)==duz(n)):-1;ac(b.id,i<0?null:i)}
// sınama
const kutum=()=>{const b=new THREE.Box3();D.filter(x=>x.t=='k'&&x.m&&katli(x)&&odak(x)).forEach(x=>b.union(x.m.geometry.boundingBox));return G.k?new THREE.Box3(new THREE.Vector3(...G.k[0]),new THREE.Vector3(...G.k[1])):b.expandByScalar(25)};
const hepsi=()=>{const h=[],K=kutum();for(const b of D){if(!b.m||!katli(b))continue;if(b.t=='k'){if(!odak(b)||G.k&&G.h&&G.h[0]!='boyun'&&!K.intersectsBox(b.m.geometry.boundingBox))continue;for(const l of b.L)if(l.q&&(!G.k||K.containsPoint(new THREE.Vector3(...l.p)))&&!(kes&&DUZ[kes].distanceToPoint(new THREE.Vector3(...l.p))<0))h.push({b,l,t:'n'});if(!b.z)h.push({b,t:'k'})}else if(b.t=='m'||K.containsPoint(new THREE.Vector3(...b.ce)))h.push({b,t:b.t})}return h};
const kar=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a},adi=q=>q.l?q.l.la:q.b.la,anl=q=>q.l?q.l.tr+' · '+q.b.la:alt(q.b);
// yapının en az örtüldüğü yönden bak
function enIyi(b){const r=b.m.geometry.boundingSphere.radius,c=b.ce,x=new THREE.Vector3(...c);let iy=null,s=-9;const L=gorunen().filter(m=>m!=b.m&&m!=b.w);for(const[az,el]of[[0,0],[180,0],[-90,0],[90,0],[-45,0],[-135,0],[45,0],[135,0],[0,60],[0,-60]]){const d=yonV(az,el);let g=0;const pz=b.m.geometry.attributes.position,n=pz.count;for(let i=0;i<14;i++){x.fromBufferAttribute(pz,(i*n/14)|0);if(!ortulu(x,d,L))g++}g-=Math.abs(el)/40;if(g>s){s=g;iy=[az,el]}}git({t:c,d:Math.max(r*4.6,140),az:iy[0],el:iy[1]})}
function siklar(q,A){const ayni=kar(A.filter(h=>h.t==q.t&&adi(h)!=adi(q))),yk=h=>q.l?h.b==q.b:q.t=='m'?h.b.g==q.b.g:h.b.r==q.b.r,dis=kar(D.flatMap(b=>q.l?(b.L||[]).filter(l=>l.q).map(l=>({b,l})):b.t==q.t&&!b.z?[{b}]:[])),o=[adi(q)];for(const h of[...ayni.filter(yk),...ayni.filter(h=>!yk(h)),...dis])if(o.length<5&&!o.includes(adi(h)))o.push(adi(h));return kar(o)}
let son=[];
function soru(){kaldir=false;const A=hepsi(),va=[...new Set(A.map(h=>h.t))];if(!tur||!va.some(t=>tur.has(t)))tur=new Set(va.filter(t=>kat.size&&[...kat].some(k=>va.includes(k))?kat.has(t):true));const H=A.filter(h=>tur.has(h.t));quiz=null;
 if(!H.length){boya();cubuk();P.innerHTML='<h3>Bu görünümde sorulacak bir şey yok</h3><p>Başka bir bölge seç ya da bir katman aç.</p>';return}
 let q;const y=yanlis.findIndex(z=>z.k<=0&&H.some(h=>adi(h)==adi(z.q)&&h.b==z.q.b));if(y>=0)q=yanlis.splice(y,1)[0].q;else{const T=H.filter(h=>!son.includes(adi(h)+h.b.id)),v=kar([...new Set((T.length?T:H).map(h=>h.t))])[0];q=kar((T.length?T:H).filter(h=>h.t==v))[0]}
 yanlis.forEach(z=>z.k--);son.push(adi(q)+q.b.id);while(son.length>Math.min(H.length-1,40))son.shift();
 quiz={...q,bitti:0,va};quiz.o=siklar(q,A);
 sel=lm=yama=null;gizli=gizli.filter(b=>b!=q.b);boya();cubuk();
 if(mode=='ne'){if(q.l)yakin(q.l,q.b,3.2);else enIyi(q.b)}
 else kadraj(q.l?null:konu&&konu.y||[0,0]);if(mode=='bul'&&q.l)cerceve([q.b]);soruPanel()}
function soruPanel(){const s=`<span>${skor.n?`${skor.t} / ${skor.n} doğru`:''}</span>`,tc=quiz.va.length>1?`<h3>Ne sorulsun?</h3><div class="sr">${quiz.va.map(t=>`<button class="chip" data-u="${t}" aria-pressed="${tur.has(t)}">${TUR[t]}</button>`).join('')}</div>`:'';
 const ne={n:'İşaretli yer neresi?',k:'Turuncu kemik hangisi?',m:'Turuncu kas hangisi?',b:'Turuncu bağ hangisi?',s:'Turuncu sinir hangisi?',d:'Turuncu damar hangisi?'}[quiz.t];
 if(mode=='ne')P.innerHTML=`<div class="two"><h3 style="margin:0">${ne}</h3>${s}</div>${quiz.bitti?`<p>${esc(anl(quiz))}</p><button class="big" data-s>Sonraki</button>`:''}<div class="ops">${quiz.o.map(o=>`<button data-o="${esc(o)}" class="${quiz.bitti?o==adi(quiz)?'t':o==quiz.c?'f':'':''}" ${quiz.bitti?'disabled':''}>${esc(o)}</button>`).join('')}</div>`+tc;
 else P.innerHTML=`<div class="two"><h3 style="margin:0">Modelde bul ve dokun</h3>${s}</div><h2 style="margin-top:8px">${esc(adi(quiz))}</h2><p>${quiz.bitti?esc(anl(quiz)):quiz.l?esc(quiz.b.la)+' üzerinde':quiz.t=='k'?'':'Üstündeki yapıları Kaldır ile açabilirsin.'}</p>`+(quiz.bitti?`<h3 style="color:var(--${quiz.dogru?'ok':'o'})">${quiz.dogru?'Doğru':quiz.dedi?'Yanlış. Dokunduğun yer: '+esc(quiz.dedi):'Yeri modelde işaretli'}</h3><button class="big" data-s>Sonraki</button>`:'<button class="big" data-g style="background:none;color:var(--ink);border-color:var(--line)">Göster</button>')+tc;P.scrollTop=0}
function bitir(d){quiz.bitti=1;quiz.dogru=d;skor.n++;if(d)skor.t++;else yanlis.push({q:{b:quiz.b,l:quiz.l,t:quiz.t},k:3});kaldir=false;boya();cubuk();soruPanel();if(mode=='bul'&&!d){if(quiz.l)yakin(quiz.l,quiz.b,3);else{for(const b of D)if(b.m&&b.m.visible&&b!=quiz.b&&b.t!='k'){b.m.material.opacity=.08;b.m.material.depthWrite=false}dirty=true}}}
function bulCevap(h){const b=h.object.userData.b,p=h.point.clone();if(h.object.userData.sol)p.x*=-1;if(!quiz.l){quiz.dedi=b.la;bitir(b==quiz.b);return}if(b!=quiz.b)return;
 const u=l=>Math.hypot(l.p[0]-p.x,l.p[1]-p.y,l.p[2]-p.z),s=b.L.filter(l=>l.q).sort((x,y)=>u(x)-u(y)),yar=b.m.geometry.boundingSphere.radius;quiz.dedi=s[0].la;bitir(s[0]==quiz.l||u(quiz.l)<Math.min(9,yar*.12))}
function kip(m){if(T&&m!='test')tKapat();if(m=='test'){document.querySelectorAll('#mode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==m));return tAc()}mode=m;quiz=null;tek=false;kaldir=false;tur=null;document.querySelectorAll('#mode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==m));cubuk();if(m=='gez'){sel=lm=yama=null;boya();panel();kadraj(konu&&konu.y||[0,0])}else soru()}
// alt panel: tutamaçla küçülür, büyür (dar ekran)
{const t=$('#tut'),B=document.body;let y=0,h0=0,oy=0;const H=()=>B.clientHeight,koy_=h=>{B.style.setProperty('--sh',Math.round(Math.max(88,Math.min(H()*.8,h)))+'px');B.classList.toggle('kucuk',h<120)},yer=()=>[88,H()*.4,H()*.8];
 t.addEventListener('pointerdown',e=>{t.setPointerCapture(e.pointerId);y=e.clientY;h0=P.parentNode.offsetHeight;oy=0});t.addEventListener('pointermove',e=>{if(!t.hasPointerCapture(e.pointerId))return;oy=Math.max(oy,Math.abs(e.clientY-y));koy_(h0+y-e.clientY)});
 t.addEventListener('pointerup',e=>{const h=P.parentNode.offsetHeight,L=yer();if(oy<6)koy_(h<120?L[1]:h>H()*.6?L[1]:88);else koy_(L.reduce((a,b)=>Math.abs(b-h)<Math.abs(a-h)?b:a))});
 t.addEventListener('keydown',e=>{const h=P.parentNode.offsetHeight;if(e.key=='ArrowUp')koy_(h<120?H()*.4:H()*.8);if(e.key=='ArrowDown')koy_(h>H()*.6?H()*.4:88)})}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!D.length||!R)return;const d=b.dataset;if('tt'in d){tDokun(d,b);return}if(d.kart){kart(d.kart);return}if(b.id=='bolge'){kart('sec');return}if(b.id=='tut')return;if(d.r||d.n)acikKart='';
 if(d.m)kip(d.m);else if(d.r)bolge(d.r);else if(d.n){const[i,j]=d.n.split(',');konuAc(KONU[i][1][j])}else if(d.y){const[az,el]=YON[d.y];git({az,el})}else if(d.k)katman(d.k);
 else if(d.x){kes=kes==d.x?'':d.x;boya();cubuk();if(kes=='ic')git({az:0,el:80});if(kes=='orta')git({az:90,el:0})}
 else if(d.u){tur.has(d.u)&&tur.size>1?tur.delete(d.u):tur.add(d.u);soru()}
 else if(d.t){if(d.t=='gizle')gizle(sel);else if(d.t=='geri'){gizli.pop();boya();cubuk()}else if(d.t=='sifir'){gizli=[];boya();cubuk();if(!quiz)kadraj(konu&&konu.y||[0,0])}else if(d.t=='kaldir'){kaldir=!kaldir;if(kaldir){sel=lm=yama=null;tek=false}boya();cubuk();panel()}else if(d.t=='renk'){renk=!renk;boya();cubuk()}else if(d.t=='yak')lm?yakin(lm,sel,2.6):sel.t=='k'?cerceve([sel]):enIyi(sel);else{if(d.t=='ad')ad=!ad;if(d.t=='one')one=!one;if(d.t=='tek'){tek=!tek;if(tek)cerceve([sel])}boya();panel(1)}}
 else if(d.b)ac(d.b,d.l);
 else if(d.l)noktaSec(sel.L[d.l]);else if('kapat'in d){if(yama)yama=null;else if(lm)lm=null;else sel=null;tek=tek&&!!sel;boya();cubuk();panel()}
 else if(d.o&&!quiz.bitti){quiz.c=d.o;bitir(d.o==adi(quiz))}else if('s'in d)soru();else if('g'in d)bitir(false)});
(async()=>{try{if(!window.THREE)throw Error('three');const z=await(await fetch('veri/dizin.json')).json();D=z.x;GR=z.g;kur();renk=reg=='kafa';await sahne();adres();addEventListener('hashchange',adres);window.AN={D,cam,git,sahne,bolge,konuAc,kip,ac,durum:()=>({one,reg,mode,quiz,sel,lm,gizli,kat,tur,bekle,anim,hepsi})}}catch(e){console.error(e);const m=$('#msg');m.hidden=false;m.className='';m.textContent='Model açılamadı. İnternet bağlantını kontrol edip sayfayı yenile.'}})();
