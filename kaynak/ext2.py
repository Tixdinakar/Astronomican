src=open('/tmp/a3/ext.py').read().split("S=dict(kemik")[0]; exec(src)
from collections import Counter
c=Counter(); Y=[]
for x in o:
    n=x.name
    if top.get(n)!='2' or x.type!='MESH' or n.endswith('.l'): continue
    m=re.search(r'\.([oe])\d*r',n)
    if not m: continue
    c.update([q.type for q in x.modifiers]); me=x.data; me.calc_loop_triangles(); M=np.array(x.matrix_world); v=np.array([p.co[:] for p in me.vertices]).reshape(-1,3)@M[:3,:3].T+M[:3,3]; t=np.array([p.vertices[:] for p in me.loop_triangles]).reshape(-1,3)
    if any(q.type=='MIRROR' for q in x.modifiers): print('@mir',n)
    Y.append((re.sub(r'\.[oe]\d*r.*$','',n),m[1],par[n],conv(v),t))
print('@',c,len(Y),sum(len(y[3]) for y in Y)); pickle.dump(Y,open('/tmp/a3/Y.pkl','wb'))
