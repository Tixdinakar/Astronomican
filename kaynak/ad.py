# -*- coding: utf-8 -*-
import re
exec(open('/tmp/a3/tr.py').read().split("raw=json.load")[0].replace('import json',''))   # L (üst ekstremite), B, K
U=dict(L); T={}
def ekle(s):
    for l in s.strip().split('\n'):
        p=[x.strip() for x in l.split('|')]; T[p[0]]=(p[3] if len(p)>3 else '',p[1],int(p[2]))
ekle('''Anterior arch of atlas|atlasın ön kemeri|1
Anterior tubercle of atlas|atlasın ön tüberkülü|1
Facet for dens|dens axis için eklem yüzü|1
Groove for vertebral artery|vertebral arter oluğu|1
Inferior articular surface of atlas|alt eklem yüzü|0
Lateral mass|atlasın yan kütlesi|1
Posterior arch of atlas|atlasın arka kemeri|1
Posterior tubercle of atlas|atlasın arka tüberkülü|1
Superior articular surface of atlas|oksipital kondillerle eklemleşen üst yüz|1
Transverse ligament tubercle|transvers bağın tutunduğu tüberkül|0
(External occipital crest)|dış oksipital sırt|0|Crista occipitalis externa
(Internal occipital crest)|iç oksipital sırt|0|Crista occipitalis interna
Basilar part of occipital bone|taban parçası|1
Cerebellar fossa|beyincik çukuru|1
Cerebral fossa|beyin (oksipital lob) çukuru|0
Condylar canal|kondil kanalı|0
Condylar fossa|kondil çukuru|0
Cruciform eminence|haç biçimli kabartı|0
External occipital protuberance|dış oksipital çıkıntı|1
Foramen magnum|büyük delik|1
Groove for transverse sinus|transvers sinüs oluğu|1
Hypoglossal canal|n. hypoglossus (XII) kanalı|1|Canalis nervi hypoglossi
Inferior nuchal line|alt ense çizgisi|0
Internal occipital protuberance|iç oksipital çıkıntı|1
Jugular notch of occipital bone|juguler çentik|0
Jugular process|juguler çıkıntı|0
Occipital condyle|atlasla eklemleşen kondil|1
Pharyngeal tubercle|yutak tüberkülü|1
Lateral part of occipital bone|yan parça|0
Squamous part of occipital bone|oksipital kabuk (squama)|1
Superior nuchal line|üst ense çizgisi|1
Supreme nuchal line|en üst ense çizgisi|0
Base of mandible|mandibula tabanı|0
Body of mandible|mandibula gövdesi|1
Digastric fossa|digastrik çukur|0
Mandibular dental arch|alt diş kavsi|0
Mental foramen|çene deliği|1
Mental protuberance|çene çıkıntısı|1
Mental tubercle|çene tüberkülü|0
Mylohyoid line|milohiyoid çizgi|1
Oblique line of mandible|eğik çizgi|1
Sublingual fossa|dil altı bezi çukuru|0
Superior mental spine|üst çene dikeni|1
Inferior mental spine|alt çene dikeni|0
Anterior clinoid process|ön klinoid çıkıntı|1
Body of sphenoid bone|sfenoid gövdesi|1
Carotid sulcus|karotis oluğu|0
Cerebral surface of greater wing|büyük kanadın beyin yüzü|0
Chiasmatic sulcus|optik kiyazma oluğu|0
Dorsum sellae|eyerin sırtı|1
Foramen ovale|oval delik (V3)|1
Foramen rotundum|yuvarlak delik (V2)|1
Foramen spinosum|dikenli delik (a. meningea media)|1
Greater wing|sfenoidin büyük kanadı|1
Hypophysial fossa|hipofiz çukuru|1
Infratemporal surface of greater wing|büyük kanadın infratemporal yüzü|0
Lateral pterygoid plate|dış pterigoid yaprak|1
Lesser wing|sfenoidin küçük kanadı|1
Limbus of sphenoid|sfenoid kenarı|0
Medial pterygoid plate|iç pterigoid yaprak|1
Optic canal|optik kanal (II)|1
Orbital surface of greater wing|büyük kanadın göz çukuru yüzü|0
Posterior clinoid process|arka klinoid çıkıntı|1
Pterygoid canal|pterigoid kanal|0
Pterygoid fossa|pterigoid çukur|1
Pterygoid hamulus|pterigoid çengel|1
Scaphoid fossa|kayık çukuru|0
Sphenoidal yoke|sfenoid boyunduruğu|0
Pterygoid process |pterigoid çıkıntı|1|Processus pterygoideus
Sella turcica|Türk eyeri|1
Spine of sphenoid bone|sfenoid dikeni|0
Temporal surface of greater wing|büyük kanadın temporal yüzü|0
Tuberculum sellae|eyerin tüberkülü|0
Acetabular fossa|asetabulum çukuru|1
Acetabular margin|asetabulum kenarı|0
Acetabular notch|asetabulum çentiği|1
Acetabulum|femur başının oturduğu çukur|1
Ala of ilium|ilium kanadı|1
Anterior gluteal line|ön gluteal çizgi|0
Anterior inferior iliac spine|ön alt iliak diken|1
Anterior superior iliac spine|ön üst iliak diken|1
Arcuate line of ilium|yay çizgisi|1
Auricular surface of ilium|sakrumla eklemleşen kulak biçimli yüz|1
Body of ilium|ilium gövdesi|0
Body of ischium|iskium gövdesi|0
Body of pubis|pubis gövdesi|0
Gluteal surface of ilium|gluteal yüz|0
Greater sciatic notch|büyük siyatik çentik|1
Iliac crest|iliak sırt|1
Iliac fossa|iliak çukur|1
Iliac tubercle|iliak tüberkül|0
Iliac tuberosity|iliak pürtük|0
Iliopubic eminence|iliopubik kabartı|1
Inferior gluteal line|alt gluteal çizgi|0
Inferior pubic ramus|pubisin alt kolu|1
Inner lip of iliac crest|iliak sırtın iç dudağı|0
Intermediate zone|iliak sırtın ara çizgisi|0
Ischial spine|iskium dikeni|1
Ischial tuberosity|oturma kemiği yumrusu|1
Ischiopubic ramus|iskiopubik kol|0
Lesser sciatic notch|küçük siyatik çentik|1
Lunate surface|asetabulumun yarımay eklem yüzü|1
Obturator foramen|obturator delik|1
Posterior gluteal line|arka gluteal çizgi|0
Posterior inferior iliac spine|arka alt iliak diken|1
Posterior superior iliac spine|arka üst iliak diken|1
Pubic crest|pubis sırtı|0
Pubic tubercle|pubis tüberkülü|1
Outer lip of iliac crest|iliak sırtın dış dudağı|0
Obturator groove|obturator oluk|0
Pecten pubis|pubis tarağı|1
Ramus of ischium|iskium kolu|1
Superior pubic ramus|pubisin üst kolu|1
Symphysial surface of pubis|simfiz yüzü|1
(Supra-orbital notch)|göz çukuru üstü çentik|1|Incisura supraorbitalis
Ethmoidal notch|etmoid çentik|0
External surface of frontal bone|dış yüz|0|Facies externa ossis frontalis
Foramen caecum of frontal bone|kör delik|1|Foramen caecum
Fossa for lacrimal gland|gözyaşı bezi çukuru|1
Frontal crest|frontal sırt|1
Frontal eminence|alın kabartısı|1|Tuber frontale
Glabella|kaşlar arası düzlük|1
Nasal spine of frontal bone|frontal kemiğin burun dikeni|0
Orbital part of frontal bone|göz çukuru parçası|1
Squamous part of frontal bone|frontal kabuk (squama)|1
Supercilliary arch|kaş kavsi|1|Arcus superciliaris
Temporal line|temporal çizgi|1
Zygomatic process of frontal bone|elmacık çıkıntısı|1
Adductor tubercle|adduktor tüberkül|1
Body of femur|femur gövdesi|0
Fovea for ligament of head of femur|femur başı bağının çukurcuğu|1
Gluteal tuberosity|gluteal pürtük|1
Greater trochanter|büyük trokanter|1
Head of femur|femur başı|1
Intercondylar fossa|kondiller arası çukur|1
Intercondylar line|kondiller arası çizgi|0
Intertrochanteric crest|trokanterler arası sırt (arkada)|1
Intertrochanteric line|trokanterler arası çizgi (önde)|1
Lateral condyle of femur|dış kondil|1
Lateral epicondyle of femur|dış epikondil|1
Lateral lip of linea apera|linea asperanın dış dudağı|0|Labium laterale lineae asperae
Lateral supracondylar line|dış suprakondiler çizgi|0
Lesser trochanter|küçük trokanter|1
Linea aspera|femurun arkasındaki pürtüklü çizgi|1
Medial condyle of femur|iç kondil|1
Medial epicondyle of femur|iç epikondil|1
Medial lip of linea apera|linea asperanın iç dudağı|0|Labium mediale lineae asperae
Medial supracondylar line|iç suprakondiler çizgi|0
Neck of femur|femur boynu|1
Patellar surface of femur|patella ile eklem yüzü|1
Pectineal line of femur|pektineal çizgi|1
Popliteal surface of femur|diz arkası yüzü|1
Quadrate tubercle|kuadrat tüberkül|0
Groove for popliteus muscle|popliteus oluğu|0
Trochanteric fossa|trokanter çukuru|1
Ala of sacrum|sakrum kanadı|1
Anterior sacral foramina|ön sakral delikler|1
Apex of sacrum|sakrumun ucu (altta)|0
Auricular surface of sacrum|os coxae ile eklemleşen kulak biçimli yüz|1
Base of sacrum|sakrumun tabanı (üstte)|1
Dorsal surface of sacrum|arka yüz|0
Intermediate sacral crest|ara sakral sırt|0
Lateral sacral crest|dış sakral sırt|1
Median sacral crest|orta sakral sırt|1
Posterior sacral foramina|arka sakral delikler|1
Sacral canal|sakral kanal|1
Sacral hiatus|sakral açıklık|1
Sacral horn|sakral boynuz|1
Lateral part of sacrum|yan parça|0
Pelvic surface of sacrum|pelvise bakan yüz|0
Promontory|promontoryum, öne çıkan üst kenar|1
Sacral tuberosity|sakrum pürtüğü|0
Superior articular process of sacrum|üst eklem çıkıntısı|0
Transverse ridges|enine çizgiler|1
Angle of rib|kaburga açısı|1
Articular facet of tubercle of rib|tüberkülün eklem yüzü|1
Articular facets of head of rib|kaburga başının eklem yüzleri|0
Body of rib|kaburga gövdesi|0
Costal groove|kaburga oluğu (damar ve sinir)|1
Crest of head of rib|kaburga başı sırtı|0
Crest of neck of rib|kaburga boynu sırtı|0
Head of rib|kaburga başı|1
Neck of rib|kaburga boynu|1
Tubercle of rib|kaburga tüberkülü|1
Inferior articular facet of vertebra|alt eklem yüzü|0
Inferior vertebral notch|alt omur çentiği|1
Lamina of vertebral arch|omur kemerinin yaprağı|1
Pedicle of vertebral arch|omur kemerinin sapı|1
Costal part of transverse process|enine çıkıntının kostal parçası|0
Spinous process|dikensi çıkıntı|1
Superior articular facet of vertebra|üst eklem yüzü|0
Superior articular process of vertebra|üst eklem çıkıntısı|1
Superior vertebral notch|üst omur çentiği|0
Transverse process|enine çıkıntı|1
Vertebral arch|omur kemeri|0
Vertebral body|omur gövdesi|1
Vertebral foramen|omur deliği|1
Anterior articular facet of dens axis|densin ön eklem yüzü|1
Apex of dens axis|densin ucu|0
Dens axis|axis dişi|1
Posterior articular facet of dens axis|densin arka eklem yüzü|0
Anterior border of fibula|ön kenar|0
Apex of head of fibula|fibula başının ucu|0
Articular facet of head of fibula|tibia ile eklem yüzü|0
Articular facet of lateral malleolus|talusla eklem yüzü|0
Body of fibula|gövde|0
Head of fibula|fibula başı|1
Interosseous crest of fibula|kemikler arası sırt|0
Lateral malleolus|dış ayak bileği çıkıntısı|1
Lateral surface of fibula|dış yüz|0
Malleolar fossa|dış malleol çukuru|1
Medial surface of fibula|iç yüz|0
Neck of fibula|fibula boynu|1
Posterior surface of fibula|arka yüz|0
Malleolar groove of fibula|malleol oluğu|0
Anterior border of tibia|ön kenar|1
Anterior intercondylar area|ön kondiller arası alan|1
Body of tibia|gövde|0
Fibular articular facet|fibula başıyla eklem yüzü|1
Fibular notch|fibula çentiği|1
Inferior articular surface of tibia|talusla eklemleşen alt yüz|0
Intercondylar eminence|kondiller arası kabartı|1
Interosseous border of tibia|kemikler arası kenar|0
Lateral condyle of tibia|dış kondil|1
Lateral intercondylar tubercle|dış kondiller arası tüberkül|0
Lateral surface of tibia|dış yüz|0
Medial condyle of tibia|iç kondil|1
Medial intercondylar tubercle|iç kondiller arası tüberkül|0
Medial malleolus|iç ayak bileği çıkıntısı|1
Medial surface of tibia|iç yüz|0
Posterior intercondylar area|arka kondiller arası alan|1
Soleal line|soleus çizgisi|1
Malleolar groove of tibia|malleol oluğu|0
Medial border of tibia|iç kenar|0
Posterior surface of tibia|arka yüz|0
Superior articular surface of lateral condyle|dış kondilin üst eklem yüzü|0
Tibial tuberosity|tibia pürtüğü (lig. patellae tutunur)|1
Tubercle of iliotibial tract|iliotibial bandın tüberkülü|0
Articular surface for cuboid|cuboideum ile eklem yüzü|0
Calcaneal sulcus|calcaneus oluğu|1
Calcaneal tuberosity|topuk yumrusu|1
Groove for tendon of flexor hallucis longus of calcaneus|flexor hallucis longus kirişinin oluğu|0
Lateral process of calcaneal tuberosity|topuk yumrusunun dış çıkıntısı|0
Medial process of calcaneal tuberosity|topuk yumrusunun iç çıkıntısı|0
Sustentaculum tali|talusu taşıyan raf|1
Tarsal sinus|tarsal sinüs|0
Arcuate eminence|yay biçimli kabartı|1
Mastoid notch|mastoid çentik|0
Mastoid process|mastoid çıkıntı|1
Petrous part of temporal bone|kayaç (petröz) parça|1
Apex of petrous part|petröz parçanın tepesi|0
Anterior surface of petrous part|petröz parçanın ön yüzü|0
Posterior surface of petrous part|petröz parçanın arka yüzü|0
Squamous part of temporal bone|kabuk (skuamöz) parça|1
Styloid process of temporal bone|stiloid çıkıntı|1|Processus styloideus
Tegmen tympani|kulak zarı boşluğunun çatısı|1
Tympanic part of temporal bone|timpanik parça|0
Anterior tubercle of transverse process|enine çıkıntının ön tüberkülü|1
Foramen transversarium|enine çıkıntı deliği (a. vertebralis)|1
Groove for spinal nerve|spinal sinir oluğu|1
Posterior tubercle of transverse process|enine çıkıntının arka tüberkülü|1
Uncinate process of vertebra|çengelsi çıkıntı|0
Apex of coccyx|koksiksin ucu|0
Base of coccyx|koksiksin tabanı|0
Coccygeal horn|koksiks boynuzu|1
Base of metatarsal bone|metatars tabanı|1
Body of metatarsal bone|metatars gövdesi|0
Head of metatarsal bone|metatars başı|1
Base of phalanx of foot|falanks tabanı|0
Body of phalanx of foot|falanks gövdesi|0
Head of phalanx of foot|falanks başı|0
Body of hyoid bone|hiyoid gövdesi|1
Greater horn of hyoid bone|büyük boynuz|1
Lesser horn of hyoid bone|küçük boynuz|1
Body of talus|talus gövdesi|0
Groove for tendon of flexor hallucis longus of talus|flexor hallucis longus kirişinin oluğu|0
Head of talus|talus başı|1
Lateral malleolar facet|dış malleolle eklem yüzü|0
Lateral process of talus|dış çıkıntı|0
Medial malleolar facet|iç malleolle eklem yüzü|0
Neck of talus|talus boynu|1
Navicular articular surface|naviculare ile eklem yüzü|0
Posterior process of talus|arka çıkıntı|0
Talar sulcus|talus oluğu|1
Trochlea of talus|talus makarası|1
Clavicular notch|klavikula çentiği|1
Costal notches|kaburga çentikleri|1
Sternal angle|sternum açısı (Louis), 2. kaburga düzeyi|1
Frontal angle of parietal bone|ön üst köşe|0
Groove for middle meningeal artery|a. meningea media oluğu|1|Sulcus arteriae meningeae mediae
Inferior temporal line|alt temporal çizgi|1
Superior temporal line|üst temporal çizgi|1
Parietal eminence|parietal kabartı|1|Tuber parietale
Parietal foramen|parietal delik|1
Mastoid angle of parietal bone|arka alt köşe|0
Occipital angle of parietal bone|arka üst köşe|0
Sphenoidal angle of parietal bone|ön alt köşe|0
Tuberosity of cuboid bone|cuboideum pürtüğü|0
Groove for tendon of fibularis longus muscle of cuboid bone|fibularis longus kirişinin oluğu|1
Inferior costal facet|kaburga başı için alt eklem yüzü|1
Superior costal facet|kaburga başı için üst eklem yüzü|1
Transverse costal facet|kaburga tüberkülü için eklem yüzü|1
Tuberosity of distal phalanx of foot|uç falanks pürtüğü|0
Tuberosity of navicular bone|naviculare pürtüğü|1''')
for k,v in U.items(): T.setdefault(k,v)
T['Glenoid fossa']=('Cavitas glenoidalis','humerus başının oturduğu eklem çukuru',1)
# kemik adları
R5=dict(first='I',second='II',third='III',fourth='IV',fifth='V',sixth='VI',seventh='VII',eighth='VIII',ninth='IX',tenth='X',eleventh='XI',twelfth='XII'); N5={v:i+1 for i,v in enumerate(R5.values())}
KB={'Occipital bone':'art kafa (oksipital) kemik','Frontal bone':'alın kemiği','Sphenoid bone':'sfenoid (kelebek) kemik','Ethmoid bone':'etmoid (kalbur) kemik','Parietal bone':'yan kafa (parietal) kemik','Temporal bone':'şakak kemiği','Maxilla':'üst çene kemiği','Mandible':'alt çene kemiği','Zygomatic bone':'elmacık kemiği','Nasal bone':'burun kemiği','Lacrimal bone':'gözyaşı kemiği','Palatine bone':'damak kemiği','Vomer':'saban kemiği','Inferior nasal concha bone':'alt burun konkası','Hyoid bone':'dil kemiği','Sacrum':'sakrum, sağrı kemiği','Coccyx':'koksiks, kuyruk sokumu','Manubrium of sternum':'sternumun sapı','Body of sternum':'sternumun gövdesi','Xiphoid process':'sternumun kılıcımsı çıkıntısı','Hip bone':'kalça kemiği (ilium + iskium + pubis)','Femur':'uyluk kemiği','Patella':'diz kapağı','Tibia':'kaval kemiği (iç yanda)','Fibula':'baldır (iğne) kemiği (dış yanda)','Talus':'aşık kemiği','Calcaneus':'topuk kemiği','Navicular bone':'kayıkçık kemik','Cuboid bone':'küp kemik','Medial cuneiform bone':'iç kama kemik','Intermediate cuneiform bone':'orta kama kemik','Lateral cuneiform bone':'dış kama kemik','Major alar cartilage':'burun kanadı kıkırdağı','Lateral process of nasal septal cartilage':'burun yan kıkırdağı','Nasal septal cartilage':'burun bölmesi kıkırdağı','Sesamoid bones of foot':'ayağın sesamoid kemikleri'}; KB.update(B)
KLA={'Hip bone':'Os coxae','Sacrum':'Os sacrum','Coccyx':'Os coccygis','Femur':'Femur','Inferior nasal concha bone':'Concha nasalis inferior','Mandible':'Mandibula','Medial cuneiform bone':'Os cuneiforme mediale','Intermediate cuneiform bone':'Os cuneiforme intermedium','Lateral cuneiform bone':'Os cuneiforme laterale','Lateral process of nasal septal cartilage':'Cartilago nasi lateralis','Navicular bone':'Os naviculare','Sesamoid bones of foot':'Ossa sesamoidea pedis'}
def kemikad(n,ta):
    m=re.match(r'(?:Vertebra ([CTL])(\d+))',n)
    if n.startswith('Atlas'): return 'Atlas (C I)','1. boyun omuru',''
    if n.startswith('Axis'): return 'Axis (C II)','2. boyun omuru',''
    if m: a={'C':('Vertebra cervicalis','boyun'),'T':('Vertebra thoracica','sırt'),'L':('Vertebra lumbalis','bel')}[m[1]]; r=list(R5.values())[int(m[2])-1]; return f'{a[0]} {r}',f'{m[2]}. {a[1]} omuru'+(' (vertebra prominens)' if n=='Vertebra C7' else ''),''
    m=re.match(r'(\w+) rib$',n)
    if m: r=R5[m[1].lower()]; k=N5[r]; return f'Costa {r}',f'{k}. kaburga, '+('gerçek' if k<8 else 'yalancı' if k<11 else 'yüzen')+' kaburga',''
    m=re.match(r'Costal cartilage of (\w+) rib',n)
    if m: r=R5[m[1]]; return f'Cartilago costalis {r}',f'{N5[r]}. kaburga kıkırdağı',''
    m=re.match(r'(\w+) meta(carp|tars)al bone',n)
    if m: r=R5[m[1].lower()]; return f'Os meta{m[2]}i {r}'.replace('tarsi','tarsi'),f'{N5[r]}. '+('el' if m[2]=='carp' else 'ayak')+' tarak kemiği',''
    m=re.match(r'(\w+) phalanx of (\w+) finger of (hand|foot)',n)
    if m: q={'Proximal':('proximalis','üst'),'Middle':('media','orta'),'Distal':('distalis','uç')}[m[1]]; r=R5[m[2]]; return f'Phalanx {q[0]} digiti {r} '+('manus' if m[3]=='hand' else 'pedis'),('El' if m[3]=='hand' else 'Ayak')+f' {N5[r]}. parmağının {q[1]} falanksı',''
    m=re.match(r'(Upper|Lower) (.+)',n)
    if m:
        d={'medial incisor':('Dens incisivus medialis','orta kesici diş'),'lateral incisor':('Dens incisivus lateralis','yan kesici diş'),'canine':('Dens caninus','köpek dişi'),'first premolar':('Dens premolaris I','1. küçük azı'),'second premolar':('Dens premolaris II','2. küçük azı'),'first molar tooth':('Dens molaris I','1. büyük azı'),'second molar tooth':('Dens molaris II','2. büyük azı')}[m[2]]
        return d[0]+(' superior' if m[1]=='Upper' else ' inferior'),('üst ' if m[1]=='Upper' else 'alt ')+d[1],''
    return KLA.get(n) or ta,KB.get(n,''),''
def kbolge(n):
    if re.search(r'tooth|incisor|canine|premolar|Occipital|Frontal bone|Sphenoid|Ethmoid|Parietal|Temporal bone|Maxilla|Mandible|Zygomatic bone|Nasal|nasal|alar|Lacrimal bone|Palatine|Vomer|Hyoid',n): return 'kafa'
    if re.search(r'^Vertebra|^Atlas|^Axis|Sacrum|Coccyx',n): return 'omurga'
    if re.search(r'rib$|sternum|Xiphoid',n): return 'toraks'
    if n in('Clavicle','Scapula'): return 'omuz'
    if n=='Humerus': return 'kol'
    if n in('Radius','Ulna'): return 'onkol'
    if n=='Hip bone': return 'legen'
    if n in('Femur','Patella'): return 'uyluk'
    if n in('Tibia','Fibula'): return 'bacak'
    if re.search(r'foot|metatars|Talus|Calcaneus|Navicular|Cuboid|cuneiform',n): return 'ayak'
    return 'el'
KATLA=r'cells of|Arytenoid|Corniculate|Cricoid|Thyroid|Sinus of|^Skeletal|Incus|Malleus|Stapes'
# kas yapışma yeri düzeltmeleri: (kas, kemik) -> 'o'/'e'/None(at)
def yap(m,b,k):
    b=b or ''
    if m in('Trochanteric insertion','Long plantar ligament','(Opponens digiti minimi muscle of foot)','Frontalis muscle','Procerus muscle','Nasalis muscle','Lateral pterygoid muscle','Levator ani'): return None
    if m=='Extensor carpi ulnaris' and 'Triq' in b or m=='Extensor hallucis longus' and 'Proximal' in b or m=='Extensor digitorum' and 'Proximal' in b or m=='Flexor pollicis longus' and 'Ulna' in b or m=='Deep head of flexor pollicis brevis' and 'metacarpal' in b or 'flexor hallucis brevis' in m and k=='o' or m=='Patellar ligament' and 'Patella' in b or m=='Thyrohyoid muscle' and 'hyroid' in b: return None
    if m in('Ascending part of trapezius muscle',): return 'o' if 'Occip' in b else 'e'
    if m in('Descending part of trapezius muscle','Transverse part of trapezius muscle','Longus capitis muscle','Obliquus superior capitis muscle','Rectus lateralis capitis muscle','Subclavius muscle','Rectus abdominis muscle','Thyrohyoid muscle'): return 'e'
    if m=='External abdominal oblique muscle': return 'e' if 'Hip' in b else 'o'
    if m=='Internal abdominal oblique muscle': return 'o' if 'Hip' in b else 'e'
    if m=='Adductor pollicis' and 'Capitate' in b or m=='Latissimus dorsi muscle' or m=='Sternocostal head of pectoralis major muscle' or m=='Scalenus posterior muscle': return 'o'
    if m in('Obliquus inferior capitis muscle','Rectus anterior capitis muscle','Rectus posterior major capitis muscle','Rectus posterior minor capitis muscle','Pectoralis minor muscle','Serratus anterior muscle','Scalenus anterior muscle','Scalenus medius muscle','Transverse head of adductor hallucis'): return 'e' if k=='o' else 'o'
    return k
YAD={'Pectoralis major muscle':'M. pectoralis major','Sternocostal head of pectoralis major muscle':'M. pectoralis major, pars sternocostalis','(Abdominal part of pectoralis major muscle)':'M. pectoralis major, pars abdominalis','Ascending part of trapezius muscle':'M. trapezius, pars descendens','Descending part of trapezius muscle':'M. trapezius, pars ascendens','Transverse part of trapezius muscle':'M. trapezius, pars transversa','Common extensor tendon':'Ortak ekstensör kiriş','Common flexor tendon':'Ortak fleksör kiriş','Patellar ligament':'Lig. patellae (M. quadriceps femoris)','Erector spinae':'M. erector spinae'}
# kas grupları (Türkçe) ve bölgeleri
KG=[(r'Muscles of hand|Extensor retinaculum of wrist','El kasları','el'),(r'Muscles of foot|Adductor hallucis|Flexor hallucis brevis','Ayak kasları','ayak'),
(r'Superficial part of posterior compartment of forearm|Deep part of posterior compartment of forearm','Ön kolun arka (ekstensör) grubu','onkol'),(r'compartment of forearm','Ön kolun ön (fleksör) grubu','onkol'),
(r'Anterior compartment of arm|Biceps brachii','Kolun ön (fleksör) grubu','kol'),(r'Triceps brachii|Posterior compartment of arm','Kolun arka (ekstensör) grubu','kol'),
(r'Deltoid muscle|Rotator cuff|Scapulohumeral','Omuz kasları','omuz'),(r'Pectoralis major','Pektoral bölge kasları','gogus'),
(r'Medial compartment of thigh|Adductor magnus','Uyluğun iç yan (adduktor) grubu','uyluk'),(r'Anterior compartment of thigh|Quadriceps','Uyluğun ön grubu','uyluk'),(r'Posterior compartment of thigh|Biceps femoris','Uyluğun arka grubu','uyluk'),
(r'Superficial gluteal|Deep gluteal|Tensor fasciae','Gluteal bölge ve kalça kasları','kalca'),(r'Iliopsoas','Kalçanın ön kası (iliopsoas)','kalca'),
(r'Anterior compartment of leg|Extensor digitorum longus','Bacağın ön grubu','bacak'),(r'Lateral compartment of leg','Bacağın yan grubu','bacak'),(r'posterior compartment of leg','Bacağın arka grubu','bacak'),
(r'Trapezius|Hypaxial','Sırtın yüzeysel kasları','sirt'),(r'Iliocostalis|Longissimus|Spinalis|Semispinalis|Multifidus|Rotatores|Splenius|Interspinales|Levatores','Sırtın ve ensenin derin kasları','sirtd'),(r'Suboccipital','Ense altı (suboksipital) kaslar','sirtd'),
(r'Muscles of neck|Digastric|Suprahyoid|Infrahyoid','Boyun kasları','boyun'),(r'Facial muscles|Epicranius','Yüz (mimik) kasları','yuz'),(r'Masticatory','Çiğneme kasları','cigneme'),
(r'Muscles of thorax|Thoracic part','Toraks kasları','gogus'),(r'Muscles of abdomen','Karın kasları','karin')]
KASAT=r'ascia|[Bb]ursa|sheath|septum|tarsus|Epicranial aponeurosis|Muscular system|Iliopectineal arch|Superficial transverse|Linea alba|Inguinal lig|Temporoparietalis|retinaculum$'
GOGUS={'Pectoralis minor muscle','Subclavius muscle','Serratus anterior muscle'}
def kasad(n,ta):
    f={'Ascending part of trapezius muscle':'M. trapezius, pars descendens','Descending part of trapezius muscle':'M. trapezius, pars ascendens','Transverse part of trapezius muscle':'M. trapezius, pars transversa','(Abdominal part of pectoralis major muscle)':'M. pectoralis major, pars abdominalis','Clavicular head of pectoralis major muscle':'M. pectoralis major, pars clavicularis','Sternocostal head of pectoralis major muscle':'M. pectoralis major, pars sternocostalis','(Adductor minimus)':'M. adductor minimus','(Opponens digiti minimi muscle of foot)':'M. opponens digiti minimi pedis','Iliotibial tract':'Tractus iliotibialis','Calcaneal tendon':'Tendo calcaneus (Achilles)','Diaphragm':'Diaphragma','Tendon of extensor digitorum longus':'Tendo musculi extensoris digitorum longi','Plantar aponeurosis':'Aponeurosis plantaris','Palmar aponeurosis':'Aponeurosis palmaris','Extensor retinaculum of wrist':'Retinaculum musculorum extensorum manus','Flexor retinaculum of wrist':'Retinaculum musculorum flexorum manus'}
    if n in f: return f[n]
    s=ta or n
    s=re.sub(r'^Musculi ','Mm. ',re.sub(r'^Musculus ','M. ',s)); m=re.match(r'(Caput|Pars|Venter) (.+?) musculi (.+)$',s)
    G={'bicipitis brachii':'biceps brachii','tricipitis brachii':'triceps brachii','bicipitis femoris':'biceps femoris','deltoidei':'deltoideus','pronatoris teretis':'pronator teres','flexoris carpi ulnaris':'flexor carpi ulnaris','extensoris carpi ulnaris':'extensor carpi ulnaris','flexoris digitorum superficialis':'flexor digitorum superficialis','flexoris pollicis brevis':'flexor pollicis brevis','adductoris pollicis':'adductor pollicis','adductoris hallucis':'adductor hallucis','flexoris hallucis brevis':'flexor hallucis brevis','gastrocnemii':'gastrocnemius','masseteris':'masseter','masseterici':'masseter','pterygoidei lateralis':'pterygoideus lateralis','digastrici':'digastricus','orbicularis oculi':'orbicularis oculi','trapezii':'trapezius'}
    if m and m[3] in G: return f'M. {G[m[3]]}, {m[1].lower()} {m[2]}'
    return s
BG=[(r'Hip joint','Kalça eklemi (art. coxae)','kalca'),(r'Acromioclavicular','Akromiyoklavikular eklem','omuz'),(r'Sternoclavicular','Sternoklavikular eklem','omuz'),(r'Glenohumeral|pectoral girdle','Omuz eklemi (art. humeri)','omuz'),(r'Elbow','Dirsek eklemi (art. cubiti)','kol'),(r'Radio-ulnar|radio-ulnar','Radyoulnar eklemler','onkol'),(r'Radiocarpal|Intercarpal|carpal lig','El bileği eklemleri','el'),(r'Carpometacarpal|Intermetacarpal|Metacarpophal|Interphalangeal joints of hand','El eklemleri','el'),(r'Knee','Diz eklemi (art. genus)','uyluk'),(r'ibiofibular','Tibiofibular eklemler','bacak'),(r'free lower limb','Tibiofibular eklemler','bacak'),(r'ankle','Ayak bileği eklemi (art. talocruralis)','ayak'),(r'tarsal|Tarsomet|Intermetat|Metatarsoph|Interphalangeal joints of foot','Ayak eklemleri','ayak'),(r'Sacro-iliac|pelvic girdle|Pubic','Pelvis eklemleri','legen'),(r'vertebral|Atlanto|Intervertebral|Zygapo','Omurga eklemleri','omurga'),(r'head of rib|Costotrans|Sternocostal|of thorax','Toraks eklemleri','toraks'),(r'Temporomand|Cranial synd','Çene eklemi ve kafa bağları','kafa')]
BAT=r'^Joints|Crico|hyrohyoid|cricothyroid|Quadrangular|Triradiate|Nucleus pulposus|fat pad'
