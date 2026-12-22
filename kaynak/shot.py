# kemikleri kameradan ciz + piksel->nokta kaydi
from hdlib import *
import math
K={}
for w in(0,1): K.update({k:v for k,v in pickle.load(open(f'/tmp/a3/K{w}.pkl','rb')).items()})
def ciz(out,adlar,yon,merkez,olcek,W=900,H_=900,clip=None,mirror=()):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; mt=bpy.data.materials.new('m'); mt.use_nodes=True; nt=mt.node_tree; bs=nt.nodes['Principled BSDF']; vc=nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name='c'; nt.links.new(vc.outputs[0],bs.inputs['Base Color']); bs.inputs['Roughness'].default_value=.7
    for k,b in K.items():
        if not adlar(b['n']): continue
        for mi in ([1,-1] if any(a.endswith('.g') for a in b['A']) and b['sag'] else [1]):
            v=b['v']*[mi,1,1]; t=b['t'][:,::mi]
            if clip is not None: q=clip(v); t=t[q[t].all(1)]
            m=bpy.data.meshes.new('x'); m.from_pydata(v.tolist(),[],t.tolist()); c=m.color_attributes.new('c','FLOAT_COLOR','POINT'); h=(hash(b['n'])%97)/97; col=np.array([.75+.2*math.sin(6.3*h),.72+.2*math.sin(6.3*h+2),.6+.2*math.sin(6.3*h+4)]); g=np.clip(b['g']*1.25,0,1); c.data.foreach_set('color',np.c_[g[:,None]*col,np.ones(len(v))].ravel()); m.materials.append(mt); m.shade_smooth(); s.collection.objects.link(bpy.data.objects.new('x',m))
    d=Vector(yon).normalized(); ca=bpy.data.cameras.new('c'); ca.type='ORTHO'; ca.ortho_scale=olcek; ca.clip_end=9000; co=bpy.data.objects.new('c',ca); co.location=Vector(merkez)+d*1500
    up=Vector((0,1,0)) if abs(d.y)<.9 else Vector((0,0,-1 if d.y>0 else 1)); z=d; x=up.cross(z).normalized(); y=z.cross(x)
    from mathutils import Matrix
    co.matrix_world=Matrix(((x.x,y.x,z.x,co.location.x),(x.y,y.y,z.y,co.location.y),(x.z,y.z,z.z,co.location.z),(0,0,0,1))); s.collection.objects.link(co); s.camera=co
    l=bpy.data.lights.new('l','SUN'); l.energy=2.4; lo=bpy.data.objects.new('l',l); lo.matrix_world=Matrix(((x.x,y.x,z.x,0),(x.y,y.y,z.y,0),(x.z,y.z,z.z,0),(0,0,0,1)))@Matrix.Rotation(-.8,4,'X')@Matrix.Rotation(-.6,4,'Y'); s.collection.objects.link(lo)
    w=bpy.data.worlds.new('w'); s.world=w; w.color=(.5,.5,.5); s.render.engine='CYCLES'; s.cycles.samples=16; s.cycles.use_denoising=False; s.view_settings.view_transform='Standard'; s.render.resolution_x=W; s.render.resolution_y=H_; s.render.filepath=out; bpy.ops.render.render(write_still=True)
S_=pickle.load(open('/tmp/a3/S.pkl','rb')); 
ORTA=set('Occipital bone|Frontal bone|Sphenoid bone|Ethmoid bone|Mandible|Vomer|Hyoid bone|Sacrum|Coccyx|Manubrium of sternum|Body of sternum|Xiphoid process|Nasal septal cartilage'.split('|'))
for b in K.values(): b['sag']=not(b['n'] in ORTA or re.match('Vertebra|Atlas|Axis',b['n']))
