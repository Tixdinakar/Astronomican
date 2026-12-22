from ad import *
import csv
TA={}
for r in open('/tmp/a3/TA2.csv',encoding='utf-8-sig').read().split('\n'):
    q=r.strip().strip('"').split(';')
    if len(q)>2: TA.setdefault(q[1].strip().lower(),q[2].strip())
FIRST=r'^(Abductor|Adductor|Extensor|Flexor|Levator|Depressor|Opponens|Obturator|Psoas|Pronator|Supinator|Bucinator)'
OZ={'Obliquus inferior capitis muscle':'M. obliquus capitis inferior','Obliquus superior capitis muscle':'M. obliquus capitis superior','Rectus posterior major capitis muscle':'M. rectus capitis posterior major','Rectus posterior minor capitis muscle':'M. rectus capitis posterior minor','Rectus lateralis capitis muscle':'M. rectus capitis lateralis','Rectus anterior capitis muscle':'M. rectus capitis anterior'}
def traditional(s):
    s=re.sub(' muscles?$','',s); s=re.sub(' muscles? of ',' of ',s); s=s.replace(' of foot',' pedis').replace(' of hand',' manus'); return s[0].lower()+s[1:]
HEAD=re.compile(r'^(\S+(?: \S+)?) (head|part|belly) of (.+)$')
HL={'deep head':'caput profundum','superficial head':'caput superficiale','oblique head':'caput obliquum','transverse head':'caput transversum','lateral head':'caput laterale','medial head':'caput mediale','long head':'caput longum','short head':'caput breve','humeral head':'caput humerale','ulnar head':'caput ulnare','radial head':'caput radiale','humero-ulnar head':'caput humeroulnare','clavicular head':'pars clavicularis','sternocostal head':'pars sternocostalis','acromial part':'pars acromialis','clavicular part':'pars clavicularis','spinal part':'pars spinalis','deep part':'pars profunda','superficial part':'pars superficialis','anterior belly':'venter anterior','posterior belly':'venter posterior','inferior head':'caput inferius','superior head':'caput superius','inferior belly':'venter inferior','superior belly':'venter superior'}
KOK={'deltoid':'deltoideus','digastric':'digastricus','pectoralis major':'pectoralis major','lateral pterygoid':'pterygoideus lateralis','medial pterygoid':'pterygoideus medialis','masseter':'masseter','gastrocnemius':'gastrocnemius','omohyoid':'omohyoideus'}
def kasla(n):
    if n in OZ: return OZ[n]
    m=HEAD.match(n)
    if m and (m[1]+' '+m[2]).lower() in HL and 'trapezius' not in n:
        b=re.sub(' muscle$','',m[3]); return f"M. {KOK.get(b,b)}, {HL[(m[1]+' '+m[2]).lower()]}"
    if re.match(FIRST,n) and 'retinaculum' not in n: return 'M. '+traditional(n)
    t=TA.get(n.lower()) or TA.get(re.sub(' muscle$','',n).lower()) or TA.get(re.sub(' muscles$',' muscle',n).lower())
    s=kasad(n,t); return s.replace('thyreo','thyro')
