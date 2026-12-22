import sys; sys.path.insert(0,'/tmp/a3'); from shot import *; import ad
kafa=lambda n:ad.kbolge(n)=='kafa' and n!='Hyoid bone' and 'cartil' not in n and 'alar' not in n
ust=lambda n:kafa(n) and n!='Mandible' and not re.search('Lower',n); C=(0,1600.8,-1.5)
V={'on':(kafa,(0,0,1),C,230,None),'yan':(kafa,(-1,0,0),C,230,None),'alt':(ust,(0,-1,0),C,230,None),'ic':(kafa,(0,1,0),C,230,lambda v:v[:,1]<1634.8),
'z1':(ust,(0,-1,0),(-30,1600,-8),75,None),'z2':(kafa,(0,1,0),(-32,1600,-18),85,lambda v:v[:,1]<1634),'z3':(lambda n:n=='Mandible',(1,0,0),(0,1540,30),110,lambda v:v[:,0]<0),'z4':(ust,(0,-1,0),(-12,1600,52),75,None),
'y1':(ust,(-.32,.05,1),(-34,1600,50),50,None),'y2':(lambda n:ust(n) and n!='Zygomatic bone',(-1,-.05,.1),(-40,1587,28),70,None),'y3':(ust,(0,-.45,-1),(-10,1580,20),70,None),'y4':(lambda n:n=='Ethmoid bone',(0,1,0),(-10,1600,30),70,None)}
B={}
def trees(k):
    if k in B: return B[k]
    f,d,c,s,cl=V[k]; L=[]
    for b in K.values():
        if not f(b['n']): continue
        for mi in ([1,-1] if any(a.endswith('.g') for a in b['A']) and b['sag'] else [1]):
            v=b['v']*[mi,1,1]; t=b['t'][:,::mi]
            if cl is not None: q=cl(v); t=t[q[t].all(1)]
            if len(t): L.append((b['n'],bv(v,t)))
    B[k]=L; return L
def eks(k):
    f,d,c,s,cl=V[k]; d=Vector(d).normalized(); up=Vector((0,1,0)) if abs(d.y)<.9 else Vector((0,0,-1 if d.y>0 else 1)); x=up.cross(d).normalized(); return x,d.cross(x),d,Vector(c),s
def isin(k,px,py):
    x,y,d,c,s=eks(k); o=c+x*(px/900-.5)*s+y*(.5-py/900)*s+d*1500; best=None
    for n,tr in trees(k):
        p,nn,i,ds=tr.ray_cast(o,-d)
        if p is not None and (best is None or ds<best[0]): best=(ds,n,p,nn)
    return best,o,d
P='''Foramen infraorbitale|göz çukuru altı deliği|on|346,588|1
Spina nasalis anterior|ön burun dikeni|on|446,637|1
Processus frontalis maxillae|maxillanın frontal çıkıntısı|on|412,480|1
Processus alveolaris maxillae|üst dişlerin oturduğu çıkıntı|on|377,662|1
Bregma|koronal ve sagittal sütürün birleştiği nokta|on|450,66|1
Sutura coronalis|frontal ile parietal kemik arası|yan|574,215|1
Sutura squamosa|temporal ile parietal kemik arası|yan|401,383|1
Sutura lambdoidea|oksipital ile parietal kemik arası|yan|125,388|1
Asterion|parietal, temporal ve oksipital kemiğin birleştiği nokta|yan|253,492|1
Pterion|frontal, parietal, sfenoid ve temporal kemiğin birleştiği yer|yan|594,382|1
Fossa temporalis|şakak çukuru|yan|507,427|1
Arcus zygomaticus|elmacık kemeri|yan|590,540|1
Processus zygomaticus ossis temporalis|temporal kemiğin zigomatik çıkıntısı|yan|525,522|1
Porus acusticus externus|dış kulak yolu ağzı|yan|440,537|1
Ramus mandibulae|mandibula kolu|yan|567,673|1
Angulus mandibulae|mandibula köşesi|yan|506,738|1
Fossa infratemporalis|zigomatik kemerin altında, ramusun içinde kalan çukur|yan|560,592|1
Processus coronoideus mandibulae|öndeki kas çıkıntısı (m. temporalis tutunur)|z3|322,262|1
Processus condylaris|arkadaki eklem çıkıntısı|z3|640,160|1
Incisura mandibulae|iki çıkıntı arasındaki çentik|z3|432,308|1
Foramen mandibulae|n. alveolaris inferior'un girdiği delik|z3|510,430|1
Fossa mandibularis|mandibula başının oturduğu çukur|K|0,0|1
Tuberculum articulare|fossa mandibularisin önündeki eklem tüberkülü|z1|205,175|0
Foramen stylomastoideum|n. facialis'in (VII) çıktığı delik|z1|255,475|1
Canalis caroticus|a. carotis interna'nın girdiği kanal|z1|444,418|1
Foramen jugulare|v. jugularis interna ile IX, X ve XI. sinirler|z1|436,490|1
Foramen lacerum|yırtık delik, petröz parçanın ucunda|z1|618,262|1
Foramen incisivum|kesici diş deliği|z4|591,95|1
Foramen palatinum majus|büyük damak deliği|z4|418,470|1
Processus palatinus maxillae|sert damağın ön parçası|z4|500,300|1
Lamina horizontalis ossis palatini|sert damağın arka parçası|z4|520,455|1
Choana|burun boşluğunun arka açıklığı|y3|390,745|1|480,720
Fissura orbitalis superior|III, IV, V1 ve VI. sinirler|y1|612,440|1|600,500
Fissura orbitalis inferior|göz çukurunun alt yarığı|y1|500,800|1|570,830
Fossa pterygopalatina|maxilla ile pterigoid çıkıntı arasındaki çukur|y2|618,655|1
Fossa cranii anterior|ön kafa çukuru|ic|350,655|1
Fossa cranii media|orta kafa çukuru|ic|285,515|1
Fossa cranii posterior|arka kafa çukuru|ic|350,315|1
Porus acusticus internus|iç kulak yolu ağzı (VII, VIII)|z2|515,533|1
Lamina cribrosa|kalbur yaprağı (I. sinir lifleri)|y4|540,750|1
Crista galli|horoz ibiği|E|0,0|1
Lambda|sagittal ve lambdoid sütürün birleştiği nokta|LA|0,0|1
Sutura sagittalis|iki parietal kemik arası|SA|0,0|1'''
R=[]
bn={b['n']:b for b in K.values()}
for l in P.split('\n'):
    q=l.split('|'); nm,tr,k,xy,qz=q[:5]; px,py=map(float,xy.split(','))
    if k=='K':
        tv=bn['Temporal bone']; p,nn,i,ds=bv(tv['v'],tv['t']).ray_cast(Vector((-43,1577,6)),Vector((0,1,0))); R.append((nm,tr,int(qz),'Temporal bone',np.array(p),np.array([0,-1,0.]))); print('@',nm,ds,p); continue
    if k=='E': v=bn['Ethmoid bone']['v']; R.append((nm,tr,1,'Ethmoid bone',v[v[:,1].argmax()],np.array([0,1,0.]))); continue
    if k in('LA','SA'):
        v=bn['Parietal bone']['v']; m=v[v[:,0]>-2.0]; 
        if k=='SA': p=m[np.abs(m[:,2]+20).argsort()[:30]]; p=p[p[:,1].argmax()]; nn=np.array([0,1,0.])
        else: w=bn['Occipital bone']['v']; w=w[np.abs(w[:,0])<3]; p=w[w[:,1].argmax()]; nn=np.array([0,.4,-.92])
        R.append((nm,tr,1,'Parietal bone',p,nn)); print('@',nm,p); continue
    h,o,d=isin(k,px,py); 
    if h is None: print('@YOK',nm); continue
    ds,b,p,nn=h; p=np.array(p); 
    if len(q)>5: h2,_,_=isin(k,*map(float,q[5].split(','))); p=np.array(o-d*h2[0]); b=h2[1]; 
    if re.match('Foramen|Canalis|Porus',nm) and len(q)==5:
        rr=2.2/V[k][3]*900; ds2=[isin(k,px+rr*math.cos(a),py+rr*math.sin(a))[0] for a in np.arange(12)*math.pi/6]; m=np.median([z[0] for z in ds2 if z]); 
        if m<ds: p=np.array(o-d*m)
    if nm=='Foramen incisivum': p=np.array([0,1548.8,79.]); b='Maxilla'
    if nm=='Fossa pterygopalatina': p=np.array([-20,1572.5,38.]); b='Sphenoid bone'
    R.append((nm,tr,int(qz),b,p,np.array(d))); print('@',nm,'->',b,p.round(1))
pickle.dump(R,open('kafa_nokta.pkl','wb'))

from PIL import Image,ImageDraw
def goster(k,img,out,ad_):
    x,y,d,c,s=eks(k); im=Image.open(img).convert('RGB').point(lambda p:min(255,int(p*1.3))); dr=ImageDraw.Draw(im)
    for r in R:
        if r[0] not in ad_: continue
        q=Vector(r[4])-c; X=(q.dot(x)/s+.5)*900; Y=(.5-q.dot(y)/s)*900; dr.ellipse((X-4,Y-4,X+4,Y+4),fill=(255,0,0)); dr.text((X+6,Y-6),r[0],fill=(255,255,0),stroke_width=2,stroke_fill=(0,0,0),font_size=17)
    im.save(out)
al=[r[0] for r in R]; g=lambda t:[a for a in al if re.search(t,a)]
goster('alt','kf_alt.png','v1.png',g('Fossa mandi|stylom|carot|Foramen jug|lacer|incisivum|palat|Choana|Tuberc|orbitalis inf|pterygop'))
goster('yan','kf_yan.png','v2.png',g('Sut|Bregma|Lambda|Asterion|Pterion|zygom|Porus|mandib|condyl|Spina|frontalis|alveol|infraorb|Fossa temp|Fossa infra|pterygop'))
goster('on','kf_on.png','v3.png',g('infraorb|Spina|frontalis|alveol|orbit|Bregma'))
goster('ic','kf_ic.png','v4.png',g('cranii|internus|jugul|Crista|cribr|lacer|orbitalis sup'))
