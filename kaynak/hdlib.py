import bpy,json,base64,re,sys,pickle,numpy as np,scipy.sparse as sp
from mathutils.bvhtree import BVHTree
from mathutils import Vector
sys.path.insert(0,'/tmp/a3'); from cmp import stl
def bv(v,t): return BVHTree.FromPolygons([Vector(x) for x in v],t.tolist())
def near(B,P):
    q=[B.find_nearest(Vector(p)) for p in P]; return np.array([x[0] for x in q]),np.array([x[1] for x in q]),np.array([x[3] for x in q])
def vol(v,t): a,b,c=(v[t[:,i]]-v.mean(0) for i in(0,1,2)); return np.einsum('ij,ij->i',a,np.cross(b,c)).sum()/6
def nrm(v,t):
    n=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); N=np.zeros_like(v); [np.add.at(N,t[:,i],n) for i in range(3)]; return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
def bol(v,t,mx):   # uzun kenarlari ortadan bol (yuzey degismez)
    while True:
        e=np.sort(np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1); L=np.linalg.norm(v[e[:,0]]-v[e[:,1]],axis=1)
        u,ix=np.unique(e,axis=0,return_inverse=True); ix=ix.ravel(); lu=np.linalg.norm(v[u[:,0]]-v[u[:,1]],axis=1); cut=lu>mx
        if not cut.any(): return v,t
        mid=np.full(len(u),-1); mid[cut]=len(v)+np.arange(cut.sum()); N=nrm(v,t)
        a,b=u[cut,0],u[cut,1]; p=(v[a]+v[b])/2
        # Phong: orta noktayi normallere gore hafif sisir (yuvarlak yuzey koseli kalmasin); sert kenarda yapma
        pa=p-((p-v[a])*N[a]).sum(1)[:,None]*N[a]; pb=p-((p-v[b])*N[b]).sum(1)[:,None]*N[b]; w=np.where((N[a]*N[b]).sum(1)>.5,.55,0)[:,None]
        p=p+w*((pa+pb)/2-p); v=np.concatenate([v,p]); n=len(t); m=mid[ix].reshape(3,n).T; out=[]
        for (i,j,k),(x,y,z) in zip(t.tolist(),m.tolist()):
            s=(x>=0)+(y>=0)+(z>=0)
            if s==0: out.append((i,j,k))
            elif s==3: out+=[(i,x,z),(x,j,y),(z,y,k),(x,y,z)]
            else:
                while not(x>=0 and (s==1 or y>=0)): i,j,k,x,y,z=j,k,i,y,z,x
                if s==1: out+=[(i,x,k),(x,j,k)]
                else: out+=[(x,j,y),(i,x,y),(i,y,k)]
        t=np.array(out)
def lapl(v,t):
    n=len(v); e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]); e=np.concatenate([e,e[:,::-1]]); w=1/np.maximum(np.linalg.norm(v[e[:,0]]-v[e[:,1]],axis=1),.05)
    A=sp.coo_matrix((w,(e[:,0],e[:,1])),(n,n)).tocsr(); return sp.diags(1/np.asarray(A.sum(1)).ravel())@A
def yumusat(v,t,mm):   # yaklasik mm yaricapli yumusatma (Gauss)
    A=lapl(v,t); el=np.linalg.norm(v[t[:,0]]-v[t[:,1]],axis=1); h2=(np.median(el))**2; k=max(1,int(np.ceil(2*mm*mm/h2))); k=min(k,400); x=v.copy()
    for _ in range(k): x=.5*x+.5*(A@x)
    return x
rng=np.random.default_rng(1); H=rng.normal(size=(72,3)); H/=np.linalg.norm(H,axis=1,keepdims=True)
def mod(v,t,*M):
    m=bpy.data.meshes.new('x'); m.from_pydata(v.tolist(),[],t.tolist()); o=bpy.data.objects.new('x',m); bpy.context.scene.collection.objects.link(o)
    for ty,kw in M:
        q=o.modifiers.new('m',ty); [setattr(q,k,z) for k,z in kw.items()]
    me=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles(); r=np.array([x.co[:] for x in me.vertices]).reshape(-1,3),np.array([x.vertices[:] for x in me.loop_triangles]).reshape(-1,3); bpy.data.objects.remove(o); bpy.data.meshes.remove(m); return r
def azalt(v,t,cap): return mod(v,t,('DECIMATE',dict(ratio=cap/len(v)))) if len(v)>cap else (v,t)
def temiz(v,t):
    q,i=np.unique(v.round(3),axis=0,return_inverse=True); t=i.ravel()[t]; t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])]; u,j=np.unique(t,return_inverse=True); return q[u],j.reshape(-1,3)
def isik(v,t,far,nr=72):
    n=nrm(v,t); B=bv(v,t); ao=np.ones(len(v))
    for i,(p,q) in enumerate(zip(v,n)):
        h=H[:nr]*np.where(H[:nr]@q<0,-1,1)[:,None]; w=h@q; o=Vector(p+q*.12); hit=0
        for x,wx in zip(h,w):
            g=B.ray_cast(o,Vector(x),far)[3]
            if g is not None: hit+=wx*(1-g/far)
        if w.sum()>0: ao[i]=1-hit/w.sum()
    A=lapl(v,t)
    for _ in range(2): ao=.5*ao+.5*(A@ao)
    return np.clip(ao,0,1)
