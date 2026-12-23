// Görünümler: b kemik bölgeleri, h odak (kadraj ve sınama), g kas grupları, j bağ, s sinir, d damar paketleri, iki: sol taraf da çizilir
const TUM={b:['kafa','omurga','toraks','omuz','kol','onkol','el','legen','uyluk','bacak','ayak'],g:['yuz','cig','boy','sub','sry','srd','tor','pek','kar','omuz','kolf','kole','onkolf','onkole','el','kal','ilp','uyo','uyi','uya','bao','bay','baa','ayak'],j:['kafa','omurga','toraks','omuz','kol','onkol','el','legen','uyluk','bacak','ayak'],s:['bas','govde','ust','alt'],d:['bas','govde','ust','alt']};
const REG={
kafa:{ad:'Kafa',b:['kafa'],g:['yuz','cig'],j:['kafa'],s:['bas'],d:['bas'],iki:1},
boyun:{ad:'Boyun',b:['kafa','omurga','toraks','omuz'],h:['boyun'],al:/^(?!vertebra-[tl]|sacrum|coccyx|(?!first).*rib$|costal|body-of|xiph)/,g:['boy','sub'],j:['omurga'],s:['bas','ust'],d:['bas','ust'],iki:1,giz:['platysma'],k:[[-105,1385,-75],[105,1560,75]]},
omurga:{ad:'Omurga ve sırt',b:['omurga'],g:['sry','srd','sub'],j:['omurga'],iki:1},
toraks:{ad:'Toraks',b:['toraks','omurga'],h:['toraks'],al:/^(?!vertebra-[cl]|atlas|axis|sacrum|coccyx)/,g:['tor','pek'],j:['toraks'],s:['govde'],d:['govde'],iki:1},
karin:{ad:'Karın',b:['toraks','omurga','legen'],h:['toraks','legen'],g:['kar'],j:['legen'],s:['govde'],d:['govde'],iki:1,k:[[-190,860,-120],[190,1330,170]]},
ust:{ad:'Üst ekstremite',b:['omuz','kol','onkol','el'],g:['omuz','pek','kolf','kole','onkolf','onkole','el'],j:['omuz','kol','onkol','el'],s:['ust'],d:['ust']},
omuz:{ad:'Omuz',b:['omuz','kol'],h:['omuz'],g:['omuz','pek'],j:['omuz'],s:['ust'],d:['ust']},
kol:{ad:'Kol',b:['omuz','kol','onkol'],h:['kol'],g:['kolf','kole'],j:['kol'],s:['ust'],d:['ust']},
onkol:{ad:'Ön kol',b:['kol','onkol','el'],h:['onkol'],g:['onkolf','onkole'],j:['kol','onkol'],s:['ust'],d:['ust']},
el:{ad:'El',giz:['palmar-aponeurosis'],b:['onkol','el'],h:['el'],g:['el'],j:['el'],s:['ust'],d:['ust']},
alt:{ad:'Alt ekstremite',b:['legen','uyluk','bacak','ayak'],g:['kal','ilp','uyo','uyi','uya','bao','bay','baa','ayak'],j:['legen','uyluk','bacak','ayak'],s:['alt'],d:['alt']},
legen:{ad:'Pelvis ve kalça',b:['legen','omurga','uyluk'],h:['legen'],al:/^(?!vertebra-[ct]|vertebra-l[1-4]|atlas|axis)/,g:['kal','ilp'],j:['legen'],s:['alt'],d:['alt'],iki:1},
uyluk:{ad:'Uyluk',b:['legen','uyluk','bacak'],h:['uyluk'],g:['uyo','uyi','uya'],j:['uyluk'],s:['alt'],d:['alt']},
bacak:{ad:'Bacak',b:['uyluk','bacak','ayak'],h:['bacak'],g:['bao','bay','baa'],j:['bacak','uyluk'],s:['alt'],d:['alt']},
ayak:{ad:'Ayak',giz:['plantar-aponeurosis'],b:['bacak','ayak'],h:['ayak'],g:['ayak'],j:['ayak'],s:['alt'],d:['alt']},
hepsi:{ad:'Bütün vücut',...TUM,iki:1}};
const YUZK=/^(maxilla|zygomatic|nasal|lacrimal|palatine|vomer|inferior-nasal|mandible|hyoid|upper|lower|greater-alar|lesser-alar|lateral-)/,BEYK=/^(frontal|parietal|occipital|temporal|sphenoid|ethmoid)/;
// Konular: id kalıcıdır (kayıtlar, bağlantılar ve MedLock buna bakar; değiştirme), sıra ve ad değişebilir. r bölge görünümü temel alınır, verilen alanlar üstüne yazılır; l açık katmanlar
const KONU=[
['Kurul 3',[
{id:'ust-kemik',ad:'Üst ekstremite kemikleri',r:'ust',l:''},{id:'alt-kemik',ad:'Alt ekstremite kemikleri',r:'alt',l:''},{id:'toraks',ad:'Kostalar ve toraks',r:'toraks',l:''},{id:'columna',ad:'Columna vertebralis',r:'omurga',l:'',y:[-90,0]},
{id:'kafa',ad:'Kafa iskeletinin bütünü ve normalar',r:'kafa',l:'',renk:1},{id:'splanknokranyum',ad:'Splanknokranyum (yüz iskeleti)',r:'kafa',al:YUZK,l:'',renk:1},{id:'norokranyum',ad:'Nörokranyum ve kafa içi çukurlar',r:'kafa',al:BEYK,l:'',renk:1,kes:'ic',y:[0,78]},
{id:'temporal',ad:'Temporal, infratemporal ve pterigopalatin çukurlar',r:'kafa',l:'',renk:1,y:[-82,-8],k:[[-65,1535,-5],[-20,1625,70]]}]],
['Kurul 4',[
{id:'ust-eklem',ad:'Üst ekstremite eklemleri',r:'ust',l:'b'},{id:'alt-eklem',ad:'Alt ekstremite eklemleri',r:'alt',l:'b'},{id:'omurga-eklem',ad:'Omurga ve toraks eklemleri',r:'omurga',b:['omurga','toraks'],h:['omurga'],j:['omurga','toraks'],l:'b',y:[-120,5]},{id:'cene-eklemi',ad:'Çene eklemi',r:'kafa',l:'b',y:[-90,0],k:[[-60,1535,-15],[-25,1600,45]]},
{id:'pektoral',ad:'Pektoral bölge',r:'omuz',b:['toraks','omuz','kol'],h:['omuz'],g:['pek'],l:'m',k:[[-190,1200,-60],[20,1420,110]]},
{id:'sirt-yuzeysel',ad:'Sırt ve ensenin yüzeysel kasları',r:'omurga',b:['kafa','omurga','toraks','omuz','kol','legen'],h:['omurga'],g:['sry'],l:'m',y:[180,0],k:[[-190,900,-110],[190,1620,60]]},
{id:'sirt-derin',ad:'Sırt ve ensenin derin kasları',r:'omurga',b:['kafa','omurga','toraks','legen'],h:['omurga'],g:['srd','sub'],l:'m',y:[180,0],k:[[-130,870,-110],[130,1620,60]]},
{id:'omuz',ad:'Omuz ve skapular bölge',r:'omuz',g:['omuz'],l:'m',y:[180,5]},{id:'aksilla',ad:'Aksilla ve pleksus brakialis',r:'omuz',b:['toraks','omuz','kol'],h:['omuz'],g:['pek','omuz'],l:'sd',k:[[-210,1230,-60],[0,1470,80]]},
{id:'kol',ad:'Kolun ön ve arka bölgesi',r:'kol',l:'m'},{id:'onkol-on',ad:'Ön kolun ön bölgesi',r:'onkol',g:['onkolf'],l:'m'},{id:'onkol-arka',ad:'Ön kolun arka bölgesi',r:'onkol',g:['onkole'],l:'m',y:[180,0]},{id:'el',ad:'El',r:'el',l:'m'},
{id:'gluteal',ad:'Gluteal bölge ve kalça',r:'legen',l:'m',y:[180,0]},{id:'uyluk-on',ad:'Uyluğun ön bölgesi',r:'uyluk',g:['uyo','ilp'],l:'m'},{id:'uyluk-ic',ad:'Uyluğun iç yan bölgesi',r:'uyluk',g:['uyi'],l:'m',y:[25,0]},{id:'uyluk-arka',ad:'Uyluğun arka bölgesi',r:'uyluk',g:['uya'],l:'m',y:[180,0]},
{id:'fossa-poplitea',ad:'Fossa poplitea',r:'bacak',b:['uyluk','bacak'],h:['bacak'],g:['uya','baa'],l:'msd',y:[180,0],k:[[-135,340,-90],[-25,540,0]]},
{id:'bacak-on',ad:'Bacağın ön ve yan bölgesi',r:'bacak',g:['bao','bay'],l:'m',y:[-35,0]},{id:'bacak-arka',ad:'Bacağın arka bölgesi',r:'bacak',g:['baa'],l:'m',y:[180,0]},{id:'ayak',ad:'Ayak',r:'ayak',l:'m',y:[-30,35]},
{id:'boyun',ad:'Boynun ön ve yan bölgesi',r:'boyun',l:'m',y:[-35,0]}]]];
