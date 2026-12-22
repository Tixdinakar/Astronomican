import bpy,re,json,pickle,numpy as np
bpy.ops.wm.open_mainfile(filepath='/tmp/a3/za/Z-Anatomy/Startup.blend'); o=bpy.data.objects
def on(l): l.exclude=False; l.hide_viewport=False; l.collection.hide_viewport=False; [on(x) for x in l.children]
on(bpy.context.view_layer.layer_collection)
for x in o:
    x.hide_viewport=False
    try: x.hide_set(False)
    except Exception: pass
par={}
for x in o: par[x.name]=x.parent.name if x.parent else None
def anc(n):
    r=[]
    while n: r.append(n); n=par[n]
    return r
bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
def conv(w): return np.stack([w[:,0],w[:,2],-w[:,1]],1)*1000
def mesh(x,ratio=None,mod=True):
    e=x.evaluated_get(dg); me=e.to_mesh(); me.calc_loop_triangles(); M=np.array(e.matrix_world); n=len(me.vertices)
    c=np.empty(n*3); me.vertices.foreach_get('co',c); c=c.reshape(-1,3)@M[:3,:3].T+M[:3,3]; t=np.empty(len(me.loop_triangles)*3,int); me.loop_triangles.foreach_get('vertices',t); t=t.reshape(-1,3); e.to_mesh_clear()
    if np.linalg.det(M[:3,:3])<0: t=t[:,::-1]
    return conv(c),t
sysof=lambda x:next((c.name[0] for c in x.users_collection if re.match(r'\d:',c.name)),None)
top={}
def walk(c,k):
    for x in c.objects:
        if k: top.setdefault(x.name,k)
    for d in c.children: walk(d,k or (d.name.strip()[0] if re.match(r'\s*\d:',d.name) else None))
walk(bpy.context.scene.collection,None)
b=lambda n:re.sub(r'\.[a-z]\w*(\.\d+)?$','',n) if re.search(r'\.[a-z]\w*(\.\d+)?$',n) else re.sub(r'\.\d+$','',n)
S=dict(kemik=[],isaret=[],yapisma=[],kas=[],bag=[],sinir=[],damar=[])
for x in o:
    k=top.get(x.name); n=x.name
    if not k or n.endswith('.l') or re.search(r'\.[oe]\d*l(\.\d+)?$|\.[gst]$|\.i(\.\d+)?$',n): continue
    A=anc(par[n])
    if x.type=='MESH' and k=='1' and re.search(r'\.j(\.\d+)?$',n):
        w=np.array([x.evaluated_get(dg).matrix_world@v.co for v in x.evaluated_get(dg).data.vertices]); p=next((a for a in A if o[a].type=='MESH' and len(o[a].data.vertices)>40),None)
        S['isaret'].append((b(n),p,conv(w)))
    elif x.type=='MESH' and k=='2':
        m=re.search(r'\.([oe])\d*r',n); 
        if m: S['yapisma'].append((re.sub(r'\.[oe]\d*r.*$','',n),m[1],par[n],*mesh(x)))
    elif x.type in('MESH','CURVE') and k in '13457' and not re.search(r'\.j(\.\d+)?$',n) and (x.type=='CURVE' or len(x.data.vertices)>8):
        if k=='7' and not any(a in('Brachial plexus.g','Lumbosacral plexus.g') for a in A): continue
        if k=='5' and not (any(a in('Axillary artery.r','Femoral artery.r') for a in A) or n in('Axillary artery.r','Femoral artery.r','External iliac artery.r','Common iliac artery.r','Right subclavian artery')): continue
        try: v,t=mesh(x)
        except Exception as e: print('@ERR',n,e); continue
        if len(t)==0: print('@BOS',n); continue
        S[{'1':'kemik','3':'bag','4':'kas','5':'damar','7':'sinir'}[k]].append((b(n),A[:6],v,t))
pickle.dump(S,open('/tmp/a3/S.pkl','wb'))
for k,L in S.items(): print('@',k,len(L),sum(len(z[-2]) for z in L if k!='isaret'))
print('@nerve',[ (z[0],len(z[2])) for z in S['sinir']][:12])
