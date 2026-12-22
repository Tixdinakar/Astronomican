src=open('/tmp/a3/ext.py').read().split("S=dict(kemik")[0]; exec(src)
S=pickle.load(open('/tmp/a3/S.pkl','rb')); var={z[0] for z in S['bag']}; Z=dict(bag=[],damar=[],sinir=[])
for x in o:
    n=x.name
    if top.get(n)=='3' and x.type=='MESH' and 3<=len(x.data.vertices)<=8 and not n.endswith('.l') and not re.search(r'\.[gsti](\.\d+)?$|\.j(\.\d+)?$',n) and b(n) not in var:
        v,t=mesh(x); 
        if len(t): Z['bag'].append((b(n),anc(par[n])[:6],v,t)); print('@bag',b(n),len(v))
V='Right common carotid artery|External carotid artery.r|Internal carotid artery.r|Vertebral artery.r|Internal jugular vein.r|External jugular vein.r|Right subclavian vein|Axillary vein.r|Brachial veins.r|Brachial vein.r|Cephalic vein.r|Basilic vein.r|Median cubital vein.r|Median vein of forearm.r|Femoral vein.r|Popliteal vein.r|Great saphenous vein.r|Small saphenous vein.r|Superior thyroid artery.r|Facial artery.r|Lingual artery.r|Occipital artery.r|Maxillary artery.r|Superficial temporal artery.r|Thyrocervical trunk.r|Suprascapular artery.r|Superior gluteal artery.r|Inferior gluteal artery.r|Obturator artery.r|Internal iliac artery.r|Internal thoracic artery.r|Posterior tibial veins.r'.split('|')
for n in V:
    if n in o: v,t=mesh(o[n]); print('@d',n,len(v),v.min(0).round(),v.max(0).round()); Z['damar'].append((b(n),anc(par[n])[:6],v,t))
    else: print('@YOK',n)
for x in o:
    if x.type=='CURVE' and x.name.endswith('.r') and re.match(r'(Accessory nerve|Spinal accessory|Vagus nerve|Phrenic nerve|Hypoglossal nerve|Facial nerve|Ansa cerv|Great auricular|Lesser occipital|Transverse cervical nerve|Supraclavicular|Inferior gluteal n|Greater occipital|Intercostal nerves|Trigeminal|Mandibular nerve|Maxillary nerve|Ophthalmic nerve|Inferior alveolar nerve|Lingual nerve|Glossopharyngeal)',x.name):
        v,t=mesh(x); print('@s',x.name,len(v)); Z['sinir'].append((b(x.name),anc(par[x.name])[:6],v,t))
pickle.dump(Z,open('/tmp/a3/Z.pkl','wb'))
