from hdlib import *
from adson import *
import base64,os,time
S=pickle.load(open('S.pkl','rb')); Y=pickle.load(open('Y.pkl','rb')); Z=pickle.load(open('Z.pkl','rb')); KN=pickle.load(open('kafa_nokta.pkl','rb'))
K={}; [K.update(pickle.load(open(f'K{w}.pkl','rb'))) for w in(0,1)]
OUT='/home/claude/astronomican/veri'; os.makedirs(OUT,exist_ok=True)
ORTA=set('Occipital bone|Frontal bone|Sphenoid bone|Ethmoid bone|Mandible|Vomer|Hyoid bone|Sacrum|Coccyx|Manubrium of sternum|Body of sternum|Xiphoid process|Nasal septal cartilage'.split('|'))
b64=lambda a:base64.b64encode(a.tobytes()).decode()
def paket(v,t,g=None):
    c=((v.min(0)+v.max(0))/2).round(1); s=100 if abs(v-c).max()<320 else 32; q=np.round((v-c)*s); r=dict(c=c.tolist(),s=s,v=b64(q.astype('<i2')),i=b64(t.astype('<u2')))
    if g is not None: r['g']=b64(np.clip(g*255,0,255).astype('u1'))
    return r
ids=set()
def kimlik(n):
    s=re.sub(r'[^a-z0-9]+','-',n.lower()).strip('-'); i=s; k=2
    while i in ids: i=f'{s}-{k}'; k+=1
    ids.add(i); return i
DIZ=[]; PK={}; BV={}; BID={}
def koy(p,m,geo): m['p']=p; DIZ.append(m); PK.setdefault(p,{})[m['id']]=geo
yuv=lambda a:[round(float(x),1) for x in a]
# kemikler
gor=set()
for b in K.values():
    n=b['n']; v=b['v'].astype(float); t=b['t']; mid=n in ORTA or bool(re.match('Vertebra|Atlas|Axis',n))
    if n in gor: print('@tekrar',n,v.mean(0)); continue
    if not mid and v[:,0].mean()>0: print('@sol kemik',n); v=v*[-1,1,1]; t=t[:,::-1]
    gor.add(n); la,tr,_=kemikad(n,bitir(TA.get(n.lower()) or '')); i=kimlik(n); BV[n]=(bv(v,t),v,t); BID[n]=i
    if not la or not tr: print('@AD',n,la,tr)
    m=dict(id=i,t='k',la=la,tr=tr,r=kbolge(n),L=[]); 
    if mid: m['o']=1
    if re.search('tooth|incisor|canine|premolar|cartilage|alar',n): m['z']=1      # sinamada sorulmaz
    koy('kemik-'+m['r'],m,paket(v,t,b['g'])); b['m']=m; BV[n]+=(m,)
al=lambda p:re.sub(r'\.[rl]$','',p or '')
KEM={re.sub(r' \(C\d\)','',k):k for k in BV}
def kem(p): p=al(p); return p if p in BV else KEM.get(re.sub(r' \(C\d\)','',p))
yok=[]
for a,p,w in S['isaret']:
    r=isla(a); n=kem(p)
    if not r or not n: continue
    B,v,t,m=BV[n]; w=w.astype(float)
    if a=='Intervertebral foramen': w=w*[-1,1,1]
    q,nn,d=near(B,w[:2]); k=int(d.argmin()); uz=w[1-k]-w[k]; uz=uz/max(np.linalg.norm(uz),1e-6)
    if d[k]>9: yok.append((a,round(float(d[k]),1)))
    if not r[0]: print('@LATINCE',a); continue
    if any(l['la']==r[0] for l in m['L']): continue
    if m.get('o') and q[k][0]>2:      # orta hat kemiginde noktayi sag tarafa al
        z,zn,zd=near(B,[q[k]*[-1,1,1]])
        if zd[0]<1.6: q[k]=z[0]; uz=uz*[-1,1,1]
    m['L'].append(dict(la=r[0],tr=r[1],q=r[2],p=yuv(q[k]),n=[round(float(x),2) for x in uz]))
for nm,tr,qz,n,p,nn in KN:
    m=BV[n][3]; p=np.array(p,float)
    if any(l['la']==nm for l in m['L']): continue
    m['L'].append(dict(la=nm,tr=tr,q=qz,p=yuv(p),n=[round(float(x),2) for x in nn]))
print('@uzak nokta',yok); print('@nokta',sum(len(x['L']) for x in DIZ),'sorulan',sum(l['q'] for x in DIZ for l in x['L']))
# yapisma yerleri: yeni kemik yuzeyine otur
say=0; YB={}; KY={}
for mu,k,p,v,t in Y:
    k=yap(mu,p,k); n=kem(p)
    if not k or not n or len(t)==0: continue
    v=v.astype(float); sol=(p or '').endswith('.l')
    if sol: v=v*[-1,1,1]; t=t[:,::-1]
    B,bvv,bt,m=BV[n]
    v,t=temiz(v,t); v,t=bol(v,t,2.2); q,nn,d=near(B,v)
    if np.median(d)>6: print('@yama uzak',mu,n,round(float(np.median(d)),1)); continue
    ok=d<8; t=t[ok[t].all(1)]
    if len(t)==0: continue
    N=nrm(q,t); ters=((N*nn).sum(1)<0).mean()>.5
    if ters: t=t[:,::-1]
    q=q+.18*nn; ad_=YAD.get(mu) or kasson(mu); g=paket(q,t); g.update(b=BID[n],la=ad_,k=k); YB.setdefault(kbolge(n),[]).append(g); say+=1; KY.setdefault(ad_,{'o':[],'e':[]})[k].append(m['la']); z=m.setdefault('k'+k,[]); ad_ in z or z.append(ad_)
print('@yama',say)
# yumusak dokular
def hazirla(v,t,cap,ist=0,ao=True):
    v,t=temiz(v.astype(float),t); 
    if vol(v,t)<0: t=t[:,::-1]
    if len(v)<cap*.35 and ist: v,t=bol(v,t,ist)
    v,t=azalt(v,t,cap); g=None
    if ao: r=np.linalg.norm(v-v.mean(0),axis=1).max(); a=isik(v,t,16,40); g=np.clip(a**1.2,.15,1)
    return v,t,g
def yan(v,t):
    x0,x1=v[:,0].min(),v[:,0].max(); return x1>4 and x0<-4 and abs(x0+x1)<.35*(x1-x0)
def yumusak(L,tur,gf,pf,adf,capf,ao):
    var=set()
    for n,A,v,t in L:
        g=gf(n,A,v)
        if not g: continue
        la=adf(n)
        if not la: print('@ADSIZ',n); continue
        mid=yan(v,t)
        if not mid and v[:,0].mean()>1:
            if any(z[0]==n and z[2][:,0].mean()<-1 for z in L): continue
            v=v*[-1,1,1]; t=t[:,::-1]
        if (la,tur) in var: print('@ikiz ad',la); 
        var.add((la,tur)); v,t,h=hazirla(v,t,capf(n,v),0,ao); m=dict(id=kimlik(n),t=tur,la=la,g=g)
        if mid: m['o']=1
        if tur=='m' and la in KY:
            for k in 'oe':
                if KY[la][k]: m[k+'y']=list(dict.fromkeys(KY[la][k]))
        if tur=='d' and re.match(r'V\.|Vv\.',la): m['v']=1
        koy(pf(g),m,paket(v,t,h))
def kcap(n,v): return 3600 if 'ntercostal' in n or n in('Diaphragm',) else 2600 if re.search('Levatores|Rotatores|Multifidus|Longissimus tho|Iliocostalis|Serratus ant|Latissimus|abdom|extensor digitorum longus|Flexor digitorum|Temporalis|Semispinalis th|Spinalis th',n) else 1500
yumusak(S['kas'],'m',lambda n,A,v:kasgrup(n,A),lambda g:'kas-'+g,kasson,kcap,True); print('@kas',time.time())
def baggrup(n,A,v):
    if re.search(BAT,n): return None
    s=n+' '+' < '.join(A); y=v[:,1].mean(); g=next((x for x in BG if re.search(x[0],s)),None)
    if n in('Pterygospinous ligament',): return 'kafa'
    if y<130 and 'ibiofibular' not in n: return 'ayak'
    if 'ibiofibular' in n or 'fibular head' in n or 'membrane of leg' in n: return 'bacak'
    if re.search('radio-ulnar|Oblique cord|membrane of forearm',n): return 'onkol'
    if re.search('rib$|Costotrans|intercostal mem',n): return 'toraks'
    return g[2] if g else (print('@bag?',n,y,A[:3]) or None)
yumusak(S['bag']+Z['bag'],'b',baggrup,lambda g:'bag-'+('legen' if g=='kalca' else g),bagla,lambda n,v:2600 if re.search('longitudinal|membrane|flava|Intertransv|Radiate lig|sacro-iliac',n) else 900,True)
def ustalt(n,A,v):
    if n in('Accessory nerve (XI)','Facial nerve (VII)','Glossopharyngeal nerve (IX)','Hypoglossal nerve (XII)','Inferior alveolar nerve','Lingual nerve','Maxillary nerve','Ophthalmic nerve','Trigeminal nerve (V)','Vagus nerve (X)') or re.search('carotid|jugular|Vertebral art|Facial art|Occipital art|Maxillary art|Superficial temporal|Thyrocervical',n): return 'bas'
    if n in('Intercostal nerves','Internal thoracic artery'): return 'govde'
    return 'ust' if v[:,1].max()>1150 or v[:,0].min()<-160 else 'alt'
tc=lambda n,v:int(np.clip(len(v)*.42,150,2600))
yumusak(S['sinir']+Z['sinir'],'s',ustalt,lambda g:'sinir-'+g,sinla,tc,False); yumusak(S['damar']+Z['damar'],'d',ustalt,lambda g:'damar-'+g,damla,tc,False)
for f in os.listdir(OUT): os.remove(f'{OUT}/{f}')
W=lambda n,o:open(f'{OUT}/{n}.json','w').write(json.dumps(o,ensure_ascii=False,separators=(',',':')))
W('dizin',dict(x=DIZ,g=GR)); [W(p,o) for p,o in PK.items()]; [W('yap-'+r,o) for r,o in YB.items()]
import gzip
T_=0
for f in sorted(os.listdir(OUT)): z=open(f'{OUT}/{f}','rb').read(); G=len(gzip.compress(z)); T_+=G; print('@F',f,len(z)//1000,'KB gz',G//1000)
print('@toplam gz MB',T_/1e6,'nesne',len(DIZ))
