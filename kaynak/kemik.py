from hdlib import *
import ad,os
S=pickle.load(open('S.pkl','rb')); W=int(sys.argv[1])
C=pickle.load(open('stl.pkl','rb')) if os.path.exists('stl.pkl') else None
out={}
ZOR={}
for p,q in (('Vertebra T',[9165,9187,9209,9248,9922,9945,9968,9991,10014,10037,10059,10081]),('Vertebra L',[13072,13073,13074,13075,13076])):
    ZOR.update({f'{p}{i+1}':f'FMA{x}' for i,x in enumerate(q)})
ZOR.update({f'Vertebra C{i+3}':f'FMA{x}' for i,x in enumerate([12521,12522,12523,12524,12525])}); ZOR.update({f'{a} rib':f'FMA{x}' for a,x in zip('First Second Third Fourth Fifth Sixth Seventh Eighth Ninth Tenth Eleventh Twelfth'.split(),[7857,7882,7909,7957,8066,8175,8229,8283,8364,8445,8531,8533])})
L=[z for z in S['kemik'] if not re.search(ad.KATLA,z[0])]
for ix,(ad_,A,ov,ot) in enumerate(L):
    if ix%2!=W: continue
    ov,ot=temiz(ov,ot); 
    if vol(ov,ot)<0: ot=ot[:,::-1]
    oc=(ov.min(0)+ov.max(0))/2; os_=ov.max(0)-ov.min(0); r=np.linalg.norm(ov-ov.mean(0),axis=1).max(); OB=bv(ov,ot)
    # en yakin ayrintili kemik: merkez + boyut
    best=None
    for f,(c,sz) in (sorted(C.items(),key=lambda q:np.linalg.norm(q[1][0]-oc)+.7*np.linalg.norm(q[1][1]-os_))[:3] if ad_ not in ZOR else [(ZOR[ad_],(0,0))]):
        v,t=stl(f'hi/{f}.stl'); v,t=temiz(np.stack([v[:,0],v[:,2],-v[:,1]],1),t); s=1.0318; T=oc-s*(v.min(0)+v.max(0))/2; Rm=np.eye(3); X=v[rng.choice(len(v),min(900,len(v)),False)]
        for it in range(50):
            P=s*X@Rm.T+T; Q,_,d=near(OB,P); ok=d<=np.quantile(d,.92); p,q=X[ok],Q[ok]; pc,qc=p.mean(0),q.mean(0); U,Wd,Vt=np.linalg.svd((q-qc).T@(p-pc)); E=np.diag([1,1,np.sign(np.linalg.det(U@Vt))]); Rm=U@E@Vt; s=(Wd*np.diag(E)).sum()/((p-pc)**2).sum(); T=qc-s*Rm@pc
        nv=s*v@Rm.T+T; NB=bv(nv,t); e1=np.quantile(near(OB,nv[rng.choice(len(v),min(900,len(v)),False)])[2],.95); e2=np.quantile(near(NB,ov[rng.choice(len(ov),min(900,len(ov)),False)])[2],.95); e=max(e1,e2)
        if best is None or e<best[0]: best=(e,f,nv,t,len(v))
    e,f,v,t,nn=best; lim=3.2 if ad_ in ZOR else 2.5 if re.search('Vertebra|Atlas|Axis|Frontal|cuneiform|Sphenoid',ad_) else max(1.3,r*.02)
    if e>lim or nn<len(ov)*.9: v,t,f=ov,ot,None
    if vol(v,t)<0: t=t[:,::-1]
    dis=re.search(r'tooth|incisor|canine|premolar',ad_); kafa=ad.kbolge(ad_)=='kafa'
    cap=900 if dis else 11000 if ad_ in('Humerus','Femur','Tibia','Hip bone','Sacrum','Scapula') else 13000 if ad_ in('Sphenoid bone','Temporal bone','Occipital bone','Mandible') else 9000 if kafa and r>40 else 2600 if ad_.endswith(('rib',)) or 'cartilage' in ad_ else 4200
    if r>60 and not kafa: v=yumusat(v,t,.5 if len(v)>25000 else 1.0)
    if ad_=='Humerus':
        R=dict(mode='VOXEL',voxel_size=.75); v,t=mod(v,t,('REMESH',R)); g,gt=mod(v+1.3*nrm(v,t),t,('REMESH',R)); g=g-1.3*nrm(yumusat(g,gt,.8),gt); GB=bv(g,gt); hb=v[:,1]>v[:,1].max()-70
        P,Nn,d=near(GB,v[hb]); x=v[hb]; ic=((x-P)*Nn).sum(1); w=np.clip((-ic-.15)/.35,0,1)[:,None]; v[hb]=x+w*(P-x); v=.3*v+.7*yumusat(v,t,.8)
    v,t=azalt(v,t,cap)
    ed=1.6 if dis else 4.2 if r>120 else 3.6 if r>60 else 2.6 if r>30 else 1.9
    if len(v)<cap*.8:
        z=bol(v,t,ed)
        if len(z[0])<cap*1.7: v,t=z
        else: v,t=azalt(*z,cap)
    a,c=(1.6,5.) if r>60 and not kafa else (1.2,3.6) if kafa and r>30 else (.8,2.4); k=0 if dis else 1
    y1=yumusat(v,t,a); y2=yumusat(v,t,c); N=nrm(y1,t); d1=((v-y1)*N).sum(1); d2=((y1-y2)*N).sum(1); lm=.6 if r>60 else .3
    if kafa: lm=.25     # ince kafa kemiklerinde yuzey kendi icinden gecmesin
    v=v+k*np.clip(.6*d1+.3*d2,-lm,lm)[:,None]*nrm(v,t)
    ao=isik(v,t,28 if r>60 else 14 if r>30 else 9,48); cv=np.clip(d1/a*2.2+d2/c*1.6,-.5,.35); g=np.clip(ao**1.5*(1+cv*k),.12,1.25)/1.25
    out[ad_+'|'+str(ix)]=dict(n=ad_,A=A,v=v.astype('f4'),t=t,g=g,f=f,e=e); print('@',ad_,nn,len(ov),'->',len(v),f,'%.2f'%e,flush=True)
pickle.dump(out,open(f'K{W}.pkl','wb'))
