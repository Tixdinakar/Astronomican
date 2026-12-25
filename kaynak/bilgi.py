"""Atlasın yazıları → veri/bilgi.json: kemik ve nokta bilgileri (B), sağ–sol ipuçları (YAN), adım adım dersler (DERS).
Genel anatomi bilgisidir, ders kaynağı değildir; hocanın slaytı gelince ona göre gözden geçirilir. Anahtarlar dizin.json'daki adlarla aynı olmalı.
python3 kaynak/bilgi.py   # denetler ve yazar (sonra uyum.py damga)"""
import json, os, re, sys
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
B = {
"clavicle": {
 "": "S biçimli: iç üçte ikisi öne, dış üçte biri arkaya bombelidir. Kolu gövdeye bağlayan tek kemik köprüdür. En çok, orta ve dış üçte birin birleştiği yerden kırılır.",
 "Extremitas sternalis": "Kalın ve yuvarlak iç uç. Sternumla art. sternoclavicularis'i yapar.",
 "Extremitas acromialis": "Yassı dış uç. Acromion ile art. acromioclavicularis'i yapar.",
 "Tuberculum conoideum": "Alt yüzde, dış uca yakındır. Lig. coracoclaviculare'nin iç parçası (lig. conoideum) tutunur.",
 "Linea trapezoidea": "Lig. coracoclaviculare'nin dış parçası (lig. trapezoideum) tutunur.",
 "Sulcus musculi subclavii": "Alt yüzdeki sığ oluk; m. subclavius yapışır.",
 "Impressio lig. costoclavicularis": "1. kaburgaya inen lig. costoclaviculare'nin bıraktığı iz; iç uca yakındır.",
},
"scapula": {
 "": "2. ile 7. kaburgalar arasında duran üçgen, yassı kemik. Gövdeye yalnız klavikula üzerinden eklemle bağlanır; gerisini kaslar tutar.",
 "Spina scapulae": "Arka yüzü supraspinöz ve infraspinöz çukura böler. M. trapezius yapışır, m. deltoideus başlar. İç ucu T3 düzeyindedir.",
 "Acromion": "Spina scapulae'nin öne kıvrılan ucu, omzun en üst noktası. Klavikulayla eklemleşir; m. deltoideus başlar, m. trapezius yapışır.",
 "Processus coracoideus": "M. coracobrachialis ile m. biceps brachii'nin kısa başı başlar, m. pectoralis minor yapışır.",
 "Cavitas glenoidalis": "Humerus başı buraya oturur. Çok sığdır, labrum glenoidale biraz derinleştirir; bu yüzden omuz en çok hareket eden ve en kolay çıkan eklemdir.",
 "Tuberculum supraglenoideum": "M. biceps brachii'nin uzun başı başlar.",
 "Tuberculum infraglenoideum": "M. triceps brachii'nin uzun başı başlar.",
 "Fossa supraspinata": "M. supraspinatus başlar.",
 "Fossa infraspinata": "M. infraspinatus başlar.",
 "Fossa subscapularis": "Kaburgalara bakan ön yüz; m. subscapularis başlar.",
 "Incisura scapulae": "Üstünü lig. transversum scapulae superius kapatır. N. suprascapularis bağın altından, a. suprascapularis üstünden geçer.",
 "Margo medialis scapulae": "Arka yüzden m. rhomboideus major ve minor, ön yüzden m. serratus anterior yapışır.",
 "Margo lateralis scapulae": "M. teres minor ve m. teres major bu kenar boyunca başlar.",
 "Angulus superior scapulae": "Yaklaşık T2 düzeyindedir; m. levator scapulae yanına yapışır.",
 "Angulus inferior scapulae": "Sırtta 7. kaburga düzeyinde elle bulunur. Kol yukarı kalkarken dışa döner.",
 "Incisura spinoglenoidea": "N. suprascapularis supraspinöz çukurdan infraspinöz çukura buradan geçer.",
},
"humerus": {
 "": "Üstte skapula, altta radius ve ulna ile eklemleşir. Üç yerde siniri kemiğe değer: cerrahi boyunda n. axillaris, gövdede n. radialis, iç epikondilde n. ulnaris.",
 "Caput humeri": "İçe, yukarı ve biraz arkaya bakar. Cavitas glenoidalis ile omuz eklemini (art. humeri) yapar.",
 "Collum anatomicum humeri": "Başın hemen çevresindeki sığ oluk; eklem kapsülü buraya tutunur.",
 "Collum chirurgicum humeri": "Tüberküllerin altındaki dar yer, üst ucun en sık kırılan bölgesi. N. axillaris ve a. circumflexa humeri posterior buradan dolanır.",
 "Tuberculum majus": "Dışta. Yukarıdan aşağı m. supraspinatus, m. infraspinatus ve m. teres minor yapışır.",
 "Tuberculum minus": "Önde. Rotator manşetten yalnız m. subscapularis yapışır.",
 "Sulcus intertubercularis": "M. biceps brachii'nin uzun baş kirişi geçer; tabanına m. latissimus dorsi yapışır.",
 "Crista tuberculi majoris": "M. pectoralis major yapışır.",
 "Crista tuberculi minoris": "M. teres major yapışır.",
 "Tuberositas deltoidea": "Gövdenin ortasında, dış yüzde; m. deltoideus yapışır.",
 "Sulcus n. radialis": "Arka yüzde çapraz iner; n. radialis ve a. profunda brachii geçer. Gövde kırığında sinir burada yaralanır, el bileği kaldırılamaz (düşük el).",
 "Epicondylus medialis humeri": "Ön kol fleksörlerinin ortak başlangıcı. Arkasından n. ulnaris geçer.",
 "Epicondylus lateralis humeri": "Ön kol ekstansörlerinin ortak başlangıcı; tenisçi dirseğinin ağrıdığı yer.",
 "Sulcus n. ulnaris": "İç epikondilin arkasında. N. ulnaris deriye çok yakındır; çarpınca küçük parmağa kadar elektrik vurur.",
 "Capitulum humeri": "Dıştaki yuvarlak yüz; radius başıyla eklemleşir.",
 "Trochlea humeri": "İçteki makara; ulnanın incisura trochlearis'iyle eklemleşir.",
 "Fossa coronoidea": "Önde, trochlea'nın üstünde. Dirsek bükülünce ulnanın processus coronoideus'u girer.",
 "Fossa radialis": "Önde, capitulum'un üstünde. Dirsek iyice bükülünce radius başının kenarı gelir.",
 "Fossa olecrani": "Arkada, en büyük çukur. Dirsek düzleşince olecranon girer; kemiğin arka yüzünü tanıtır.",
},
"radius": {
 "": "Ön kolun başparmak tarafındaki kemiği. Üst ucu ince, alt ucu kalındır; el bileği eklemini asıl o yapar. Avuç üstüne düşünce alt ucu kırılır (Colles kırığı).",
 "Caput radii": "Radiusun başı üst uçtadır (ulnanınki altta). Lig. anulare radii halka gibi sarar.",
 "Fovea articularis capitis radii": "Capitulum humeri buraya oturur.",
 "Circumferentia articularis capitis radii": "Ulnanın incisura radialis'i içinde döner; pronasyon ve supinasyonun üst eklemi (art. radioulnaris proximalis).",
 "Collum radii": "Başın hemen altındaki dar yer.",
 "Tuberositas radii": "M. biceps brachii yapışır; bu yüzden biceps ön kolu hem büker hem supinasyon yaptırır.",
 "Processus styloideus radii": "Dış yanda; ulnanınkinden yaklaşık 1 cm aşağı iner. Hemen üstüne m. brachioradialis yapışır.",
 "Tuberculum dorsale radii": "Arka yüzdeki Lister tüberkülü; m. extensor pollicis longus kirişi çevresinden dolanıp yön değiştirir.",
 "Incisura ulnaris": "Ulna başı buraya oturur (art. radioulnaris distalis).",
 "Facies articularis carpea": "Os scaphoideum ve os lunatum ile el bileği eklemini (art. radiocarpalis) yapar.",
},
"ulna": {
 "": "Ön kolun küçük parmak tarafındaki kemiği. Üst ucu kalın, alt ucu incedir; dirsek menteşesini asıl o yapar.",
 "Olecranon": "Dirseğin arkasındaki sivri çıkıntı; m. triceps brachii yapışır. Dirsek düzken fossa olecrani'ye girer.",
 "Incisura trochlearis": "Trochlea humeri'yi önden ve arkadan kavrar; dirseğin menteşe eklemi (art. humeroulnaris).",
 "Processus coronoideus ulnae": "Çentiğin ön dudağı. Dirsek bükülünce fossa coronoidea'ya girer.",
 "Incisura radialis": "Radius başı bunun içinde döner; lig. anulare radii iki ucuna tutunur.",
 "Tuberositas ulnae": "M. brachialis yapışır.",
 "Caput ulnae": "Ulnanın başı alt uçtadır. El bileği kemiklerine doğrudan değmez, arada bir disk vardır.",
 "Processus styloideus ulnae": "Alt ucun arka iç yanında; lig. collaterale carpi ulnare tutunur.",
 "Crista supinatoria": "M. supinator'un bir bölümü başlar.",
},
"scaphoid-bone": {"": "Üst sıranın dıştaki kemiği. En sık kırılan karpal kemik; ağrısı enfiye çukurundadır. Kanı alt uçtan geldiği için üst parçası beslenemeyebilir.", "Tuberculum ossis scaphoidei": "Retinaculum musculorum flexorum'un dış tutunma yerlerinden biri."},
"lunate-bone": {"": "Üst sırada, ortada. En sık çıkan karpal kemik; öne çıkarsa n. medianus'u sıkıştırır."},
"triquetrum-bone": {"": "Üst sırada, içte. Ön yüzüne os pisiforme oturur."},
"pisiform-bone": {"": "Üst sıranın en küçüğü; m. flexor carpi ulnaris kirişinin içindeki sesamoid kemik."},
"trapezium-bone": {"": "Alt sıranın dıştaki kemiği. 1. metakarpla eyer biçimli eklem yapar; başparmak karşıya bu sayede gelir.", "Tuberculum ossis trapezii": "Retinaculum musculorum flexorum'un dış tutunma yerlerinden biri."},
"trapezoid-bone": {"": "Alt sırada, trapezium'un yanında; 2. metakarpla eklemleşir."},
"capitate-bone": {"": "Karpal kemiklerin en büyüğü, el bileğinin ortası; 3. metakarpla eklemleşir."},
"hamate-bone": {"": "Alt sırada, içte; 4. ve 5. metakarpla eklemleşir. Çengeliyle tanınır.", "Hamulus ossis hamati": "Retinaculum musculorum flexorum'un iç tutunma yeri. Os pisiforme ile arasından n. ulnaris ve a. ulnaris geçer (Guyon kanalı)."},
"third-metacarpal-bone": {"": "El tarağının ortası; os capitatum ile eklemleşir.", "Caput ossis metacarpi": "Yumruk yapınca elin sırtında çıkan tepeler metakarp başlarıdır.", "Basis ossis metacarpi": "Karpal kemiklerle eklemleşen uç."},
"proximal-phalanx-of-third-finger-of-hand": {"Basis phalangis manus": "Metakarp başıyla eklemleşir.", "Caput phalangis manus": "Orta falanksla makara biçimli eklem yapar."},
"distal-phalanx-of-third-finger-of-hand": {"Tuberositas phalangis distalis manus": "Parmak ucu yastığını ve tırnak yatağını taşır."},
"hip-bone": {
 "": "İlium, iskium ve pubisin birleşmesiyle oluşur. Üçü ergenliğe kadar Y biçimli kıkırdakla ayrıdır, acetabulumda kaynaşır.",
 "Os ilium": "Üst ve en büyük parça.", "Os ischii": "Arka alt parça; otururken yük buna biner.", "Os pubis": "Ön parça; karşı tarafla symphysis pubica'da birleşir.",
 "Acetabulum": "Üç kemiğin birleştiği çukur; femur başıyla kalça eklemini (art. coxae) yapar.",
 "Facies lunata": "Acetabulumun kıkırdak kaplı, yarımay biçimli eklem yüzü.",
 "Fossa acetabuli": "Acetabulumun eklem yapmayan ortası; içinde yağ dokusu ve lig. capitis femoris vardır.",
 "Incisura acetabuli": "Acetabulumun alttaki açıklığı; lig. transversum acetabuli köprüler.",
 "Ala ossis ilii": "Dış yüzünden gluteal kaslar, iç yüzünden m. iliacus başlar.",
 "Crista iliaca": "Elle hissedilen üst kenar. İki yanın en üst noktasını birleştiren çizgi L4 düzeyinden geçer (bel iğnesinin işareti).",
 "Spina iliaca anterior superior": "Önde elle kolay bulunan uç; lig. inguinale tutunur, m. sartorius başlar.",
 "Spina iliaca anterior inferior": "M. rectus femoris'in düz başı başlar.",
 "Spina iliaca posterior superior": "Beldeki gamzenin altında, S2 düzeyindedir.",
 "Spina iliaca posterior inferior": "Incisura ischiadica major'un hemen üstünde, sakroiliak eklemin alt ucundadır.",
 "Fossa iliaca": "İç yüzdeki geniş çukur; m. iliacus başlar.",
 "Linea arcuata ossis ilii": "Büyük ve küçük pelvisi ayıran çizginin (linea terminalis) ilium parçası.",
 "Facies auricularis ossis ilii": "Sakrumla art. sacroiliaca'yı yapar.",
 "Incisura ischiadica major": "Bağlarla foramen ischiadicum majus'a dönüşür; m. piriformis ve n. ischiadicus buradan çıkar. Kadında geniş, erkekte dardır.",
 "Spina ischiadica": "Büyük ve küçük siyatik çentiği ayırır; lig. sacrospinale tutunur. N. pudendus hemen arkasından dolanır, sinir bloğunda işaret noktasıdır.",
 "Incisura ischiadica minor": "Bağlarla foramen ischiadicum minus'a dönüşür; m. obturatorius internus kirişi ve n. pudendus geçer.",
 "Tuber ischiadicum": "Otururken üstüne bindiğin yumru; uyluğun arka grup kasları (hamstring) başlar, lig. sacrotuberale tutunur.",
 "R. ossis ischii": "Pubisin alt koluyla birleşip foramen obturatum'u alttan sınırlar.",
 "Foramen obturatum": "Membrana obturatoria neredeyse tümünü kapatır. Üst kenarındaki canalis obturatorius'tan n., a. ve v. obturatoria geçer.",
 "R. superior ossis pubis": "Pubis gövdesini acetabuluma bağlar.",
 "R. inferior ossis pubis": "İskium koluyla birleşir; iki yanda arcus pubis'i yapar. Addüktör kaslar başlar.",
 "Eminentia iliopubica": "İlium ile pubisin kaynaştığı yer.",
 "Tuberculum pubicum": "Lig. inguinale'nin iç ucu tutunur; kasık fıtığını ayırt ederken işaret noktası.",
 "Pecten ossis pubis": "M. pectineus başlar; linea terminalis'in pubis parçası.",
 "Facies symphysialis ossis pubis": "Karşı pubisle, arada kıkırdak disk olan symphysis pubica'yı yapar.",
},
"femur": {
 "": "Vücudun en uzun ve en sağlam kemiği. Dizler orta hatta yakın olduğu için gövdesi eğik iner.",
 "Caput femoris": "İçe, yukarı ve biraz öne bakar; acetabulum ile kalça eklemini yapar.",
 "Fovea capitis femoris": "Lig. capitis femoris tutunur; içindeki damar çocukta femur başını besler.",
 "Collum femoris": "Gövdeyle yaklaşık 125 derece açı yapar. Yaşlıda sık kırılır; başın kanı buradan gittiği için beslenmesi bozulabilir.",
 "Trochanter major": "Kalçanın yanında elle bulunur; m. gluteus medius, m. gluteus minimus ve m. piriformis yapışır.",
 "Trochanter minor": "Arkada ve içte; m. iliopsoas yapışır.",
 "Linea intertrochanterica": "Önde. Vücudun en güçlü bağı sayılan lig. iliofemorale ve eklem kapsülü tutunur.",
 "Crista intertrochanterica": "Arkada. M. quadratus femoris yapışır.",
 "Fossa trochanterica": "Büyük trokanterin iç yanındaki çukur; m. obturatorius externus yapışır.",
 "Tuberositas glutea": "M. gluteus maximus'un derin lifleri yapışır.",
 "Linea pectinea": "M. pectineus yapışır.",
 "Linea aspera": "Arka yüzdeki iki dudaklı pürüzlü çizgi. Addüktörler yapışır; m. vastus medialis, m. vastus lateralis ve m. biceps femoris'in kısa başı başlar.",
 "Condylus medialis femoris": "Dıştakinden aşağı iner; femur eğik dururken diz bu sayede yatay kalır.",
 "Condylus lateralis femoris": "Öne daha çok çıkar; patellanın dışa kaymasını önler.",
 "Epicondylus medialis femoris": "Lig. collaterale tibiale tutunur.",
 "Epicondylus lateralis femoris": "Lig. collaterale fibulare tutunur.",
 "Tuberculum adductorium": "İç epikondilin üstünde; m. adductor magnus'un kirişi yapışır.",
 "Fossa intercondylaris": "Arkada, iki kondilin arasında; ön ve arka çapraz bağlar tutunur.",
 "Facies patellaris femoris": "Önde; diz bükülürken patella burada kayar.",
 "Facies poplitea femoris": "Linea aspera'nın ayrılan iki kolu arasındaki üçgen; fossa poplitea'nın tabanı.",
},
"patella": {"": "Vücudun en büyük sesamoid kemiği; m. quadriceps femoris kirişinin içindedir. Tabanı yukarıda, sivri ucu aşağıdadır. Arkadaki eklem yüzünün dış parçası daha geniştir."},
"tibia": {
 "": "Bacağın iç yandaki, yükü taşıyan kemiği. İç yüzü ve ön kenarı deri altındadır.",
 "Condylus medialis tibiae": "Dıştakinden büyük ve daha çukurdur; arkasına m. semimembranosus yapışır.",
 "Condylus lateralis tibiae": "Arka dışında fibula başıyla eklemleşir; önüne tractus iliotibialis tutunur.",
 "Eminentia intercondylaris": "Üst yüzün ortasındaki iki tepecik; önünde ve arkasında çapraz bağların tutunduğu alanlar vardır.",
 "Area intercondylaris anterior": "Ön çapraz bağ (lig. cruciatum anterius) tutunur.",
 "Area intercondylaris posterior": "Arka çapraz bağ (lig. cruciatum posterius) tutunur.",
 "Facies articularis fibularis": "Fibula başıyla art. tibiofibularis'i yapar.",
 "Tuberositas tibiae": "Lig. patellae tutunur; m. quadriceps femoris'in asıl yapışma yeri.",
 "Margo anterior tibiae": "Deri altındaki keskin ön kenar.",
 "Facies medialis tibiae": "Kasla örtülü değildir, deri altındadır. Üst bölümüne m. sartorius, m. gracilis ve m. semitendinosus yapışır (pes anserinus).",
 "Linea musculi solei": "Arka yüzde eğik iner; m. soleus'un bir bölümü başlar.",
 "Incisura fibularis": "Fibulanın alt ucu oturur; arada güçlü bağlar vardır (syndesmosis tibiofibularis).",
 "Malleolus medialis": "Lig. deltoideum tutunur. Arkasından m. tibialis posterior, m. flexor digitorum longus, a. tibialis posterior, n. tibialis ve m. flexor hallucis longus sırayla geçer.",
},
"fibula": {
 "": "Bacağın dış yandaki ince kemiği. Neredeyse yük taşımaz; kaslara tutunma yeri olur ve ayak bileğini dıştan sarar.",
 "Caput fibulae": "Diz eklemine katılmaz. M. biceps femoris ve lig. collaterale fibulare tutunur.",
 "Collum fibulae": "N. fibularis communis burayı dolanır, kemiğe çok yakındır. Kırık ya da alçı sıkıştırırsa ayak bileği kaldırılamaz (düşük ayak).",
 "Malleolus lateralis": "İçtekinden daha aşağı iner ve daha arkadadır. Ayak içe burkulunca en sık buradaki lig. talofibulare anterius yırtılır.",
 "Fossa malleoli lateralis": "Dış malleolün arka iç yüzünde; lig. talofibulare posterius tutunur.",
},
"talus": {
 "": "Ayak bileğinin anahtar kemiği: ağırlığı bacaktan alıp ayağa dağıtır. Hiçbir kas yapışmaz.",
 "Trochlea ossis tali": "Tibia ve fibulanın yaptığı çatala oturur (art. talocruralis): ayağı yukarı ve aşağı hareket ettiren eklem.",
 "Collum ossis tali": "Kırılırsa gövdenin beslenmesi bozulabilir.", "Caput ossis tali": "Os naviculare ile eklemleşir.",
 "Sulcus ossis tali": "Calcaneus'taki olukla birleşip sinus tarsi'yi yapar.",
},
"calcaneus": {
 "": "Ayağın en büyük kemiği.", "Tuber calcanei": "Topuk. Tendo calcaneus (Aşil kirişi) yapışır.",
 "Sustentaculum tali": "İç yanda talusu alttan taşıyan raf; altından m. flexor hallucis longus kirişi geçer.",
 "Sulcus calcanei": "Talustaki olukla birleşip sinus tarsi'yi yapar.",
},
"navicular-bone": {"": "Talus başı ile üç kama kemiğin arasında; iç kemerin tepesi.", "Tuberositas ossis navicularis": "İç yanda elle bulunur; m. tibialis posterior yapışır."},
"cuboid-bone": {"": "Dış yanda; calcaneus ile 4. ve 5. metatars arasında.", "Sulcus tendinis musculi fibularis longi ossis cuboidei": "M. fibularis longus kirişi buradan ayak tabanına geçer."},
"medial-cuneiform-bone": {"": "Üç kama kemiğin en büyüğü; 1. metatarsla eklemleşir."},
"intermediate-cuneiform-bone": {"": "Kama kemiklerin en küçüğü; 2. metatarsla eklemleşir."},
"lateral-cuneiform-bone": {"": "Os cuboideum'un yanında; 3. metatarsla eklemleşir."},
"third-metatarsal-bone": {"Basis ossis metatarsi": "Tarsal kemiklerle eklemleşen uç.", "Caput ossis metatarsi": "Yürürken yere basan uç; falanksla eklemleşir."},
"fifth-metatarsal-bone": {"": "Tabanındaki dışa taşan pürtüğe m. fibularis brevis yapışır; ayak burkulunca buradan kopabilir."},
"manubrium-of-sternum": {"": "Sternumun üst parçası; klavikula ile 1. ve 2. kaburga kıkırdakları tutunur. Üst kenarındaki çukur (incisura jugularis) T2–T3 düzeyindedir.", "Incisura clavicularis": "Klavikulanın sternal ucu oturur (art. sternoclavicularis); kolun gövdeye bağlandığı tek eklem."},
"body-of-sternum": {"": "Sternumun orta parçası.", "Angulus sterni": "Manubrium ile corpus'un birleştiği, elle bulunan çıkıntı. 2. kaburga buraya gelir: kaburgalar buradan sayılır. T4–T5 düzeyidir.", "Incisurae costales": "2. ile 7. kaburga kıkırdaklarının oturduğu çentikler."},
"xiphoid-process": {"": "Sternumun alt ucu; geç kemikleşir. Yaklaşık T9 düzeyindedir. Kalp masajında üstüne basılmaz."},
"first-rib": {"": "En kısa, en geniş, en kıvrık kaburga. Üst yüzünde m. scalenus anterior'un yapıştığı tüberkülün önünden v. subclavia, arkasından a. subclavia ve truncus inferior geçer."},
"sixth-rib": {
 "": "Tipik kaburga: baş, boyun, tüberkül, açı ve gövde. İlk 7 kaburga sternuma kendi kıkırdağıyla bağlanır (gerçek), 8–10 dolaylı bağlanır (yalancı), 11 ve 12 boştadır (yüzen).",
 "Caput costae": "Aynı numaralı omur ile bir üstteki omurun gövdesine oturur (6. kaburga: T5 ve T6).",
 "Collum costae": "Baş ile tüberkül arasındaki dar bölüm.",
 "Tuberculum costae": "Aynı numaralı omurun processus transversus'una değer.",
 "Facies articularis tuberculi costae": "Aynı numaralı omurun enine çıkıntısıyla eklemleşir.",
 "Angulus costae": "Gövdenin öne döndüğü yer; kaburganın en zayıf bölgesi, kırıklar en çok buranın önünde olur.",
 "Sulcus costae": "Alt kenarın iç yüzündedir. Yukarıdan aşağı ven, arter, sinir dizilir; göğse iğne bu yüzden alttaki kaburganın üst kenarından girilir.",
},
"eleventh-rib": {"": "Yüzen kaburga: önde sternuma ulaşmaz, ucu karın kaslarının içinde biter."},
"vertebra-l3": {
 "": "Bel omuru: gövdesi büyük ve böbrek biçimli, omur deliği üçgen, dikensi çıkıntısı kısa ve geniştir. Kaburga yüzü ve enine çıkıntı deliği yoktur.",
 "Corpus vertebrae": "Yükü taşıyan bölüm; aşağı indikçe büyür. İki gövdenin arasında discus intervertebralis vardır.",
 "Pediculus arcus vertebrae": "Kemeri gövdeye bağlayan kısa sap; üstündeki ve altındaki çentikler sinir deliğini oluşturur.",
 "Lamina arcus vertebrae": "Pedikülden arkaya uzanan yassı parça; laminaların arasını lig. flavum kapatır.",
 "Processus spinosus": "Arkada elle bulunan çıkıntı. Boyunda çoğu çatallı, göğüste uzun ve aşağı eğik, belde kısa ve geniştir.",
 "Processus transversus": "Yana uzanan çıkıntı; derin sırt kasları tutunur. Göğüste kaburga tüberkülüyle eklemleşir.",
 "Processus articularis superior vertebrae": "Üstteki omurun alt eklem çıkıntısıyla faset eklemini yapar. Belde öne-arkaya eğilme rahat, dönme kısıtlıdır.",
 "Foramen vertebrale": "Üst üste gelince canalis vertebralis olur. Medulla spinalis erişkinde L1–L2 düzeyinde biter; altında cauda equina vardır.",
 "Incisura inferior vertebrae": "Derin olan çentik; alttaki omurun üst çentiğiyle foramen intervertebrale'yi yapar.",
 "Foramen intervertebrale": "Spinal sinir buradan çıkar; disk fıtığı onu burada sıkıştırabilir.",
},
"atlas-c1": {
 "": "Gövdesi ve dikensi çıkıntısı olmayan, halka biçimli omur. Kafayı taşır.",
 "Massa lateralis atlantis": "İki kemeri birleştiren yan kütle; üstte condylus occipitalis, altta axis ile eklemleşir.",
 "Facies articularis superior atlantis": "Condylus occipitalis oturur (art. atlantooccipitalis): başı evet der gibi sallama.",
 "Arcus anterior atlantis": "Öndeki kısa kemer; arka yüzünde dens için eklem yüzü vardır.",
 "Tuberculum anterius atlantis": "Ön kemerin ortasındaki çıkıntı; lig. longitudinale anterius tutunur.",
 "Fovea dentis": "Dens axis'in ön yüzü oturur (art. atlantoaxialis mediana): başı hayır der gibi çevirme.",
 "Arcus posterior atlantis": "Arkadaki uzun kemer; üst yüzünde a. vertebralis'in oluğu vardır.",
 "Sulcus a. vertebralis": "A. vertebralis enine çıkıntı deliğinden çıkınca bu oluktan dolanıp foramen magnum'a yönelir.",
 "Tuberculum posterius atlantis": "Dikensi çıkıntının yerindeki küçük kabartı.",
},
"axis-c2": {
 "": "Üstündeki dişle tanınır; atlas ve kafa bu dişin çevresinde döner.",
 "Dens axis": "Atlasın kaybettiği gövdeye karşılık gelir. Lig. transversum atlantis arkadan tutar; kırılırsa medulla spinalis tehlikeye girer.",
 "Facies articularis anterior dentis axis": "Atlasın ön kemerindeki fovea dentis ile eklemleşir.",
},
"vertebra-c4": {
 "": "Tipik boyun omuru: gövdesi küçük, omur deliği büyük ve üçgen, dikensi çıkıntısı çatallıdır.",
 "Foramen transversarium": "Yalnız boyun omurlarında vardır. A. vertebralis C6'dan girip yukarı çıkar; C7'dekinden genellikle yalnız venler geçer.",
 "Tuberculum anterius processus transversi": "M. scalenus anterior başlar. C6'daki büyüğü tuberculum caroticum'dur; a. carotis communis ona bastırılabilir.",
 "Tuberculum posterius processus transversi": "M. scalenus medius ve m. scalenus posterior başlar.",
 "Sulcus nervi spinalis": "İki tüberkülün arasında; boyun spinal sinirinin ön dalı geçer.",
},
"vertebra-c7": {"": "Vertebra prominens: ensede elle bulunan ilk belirgin dikensi çıkıntı; omur saymaya buradan başlanır. Çıkıntısı çatallı değildir."},
"vertebra-t8": {
 "": "Göğüs omuru: gövdesinde ve enine çıkıntısında kaburga eklem yüzleri vardır; dikensi çıkıntısı uzun ve aşağı eğiktir.",
 "Fovea costalis superior": "Aynı numaralı kaburganın başı oturur (T8 için 8. kaburga).",
 "Fovea costalis inferior": "Bir alttaki kaburganın başı oturur (T8 için 9. kaburga).",
 "Fovea costalis processus transversi": "Aynı numaralı kaburganın tüberkülü oturur. T11 ve T12'de yoktur.",
},
"sacrum": {
 "": "Beş sakral omurun kaynaşmasıyla oluşur; yükü omurgadan iki kalça kemiğine aktarır. Kadında daha kısa ve geniştir.",
 "Basis ossis sacri": "Yukarı bakar; L5 ile eklemleşir.",
 "Promontorium": "Tabanın öne taşan kenarı; pelvis girişinin arka sınırı, doğumda önemli ön-arka çap (conjugata) buradan ölçülür.",
 "Ala ossis sacri": "Tabanın iki yanındaki kanat; önünden truncus lumbosacralis iner.",
 "Facies auricularis ossis sacri": "Kalça kemiğiyle art. sacroiliaca'yı yapar.",
 "Lineae transversae": "Kaynaşan omur gövdelerinin sınırları.",
 "Foramina sacralia anteriora": "Sakral spinal sinirlerin ön dalları çıkar; plexus sacralis'e katılır.",
 "Foramina sacralia posteriora": "Sakral spinal sinirlerin arka dalları çıkar.",
 "Crista sacralis mediana": "Kaynaşan dikensi çıkıntılar; ortada elle bulunur.",
 "Crista sacralis lateralis": "Kaynaşan enine çıkıntıların uçları.",
 "Canalis sacralis": "Canalis vertebralis'in devamı; cauda equina'nın kökleri iner.",
 "Hiatus sacralis": "5. sakral omurun laminaları birleşmediği için kalan açıklık; kaudal anestezi buradan yapılır.",
 "Cornu sacrale": "Açıklığın iki yanındaki boynuz; kaudal anestezide yeri elle bulmaya yarar.",
},
"coccyx": {"": "3–5 küçük omurun kaynaşması. M. gluteus maximus ve pelvis tabanı kasları tutunur.", "Cornu coccygeum": "Sakral boynuzlara bağla bağlanan küçük çıkıntı."},
"frontal-bone": {
 "Squama frontalis": "Alnı yapan dik parça.",
 "Glabella": "İki kaş arasındaki düz yer.",
 "Arcus superciliaris": "Kaşın altındaki kabartı, erkekte belirgindir. Arkasında sinus frontalis vardır.",
 "Incisura supraorbitalis": "N. supraorbitalis ve a. supraorbitalis çıkar; bazı insanlarda delik biçimindedir.",
 "Tuber frontale": "Alnın en bombeli yeri.",
 "Processus zygomaticus ossis frontalis": "Os zygomaticum ile birleşir; göz çukurunun dış kenarını yapar.",
 "Linea temporalis": "M. temporalis'in üst sınırının ön ucu.",
 "Pars orbitalis ossis frontalis": "Göz çukurunun tavanı, aynı zamanda ön kafa çukurunun tabanı.",
 "Fossa glandulae lacrimalis": "Göz çukurunun üst dış köşesi; gözyaşı bezi oturur.",
 "Foramen caecum": "Crista galli'nin önündeki kör delik; çocukta içinden küçük bir ven geçebilir.",
 "Crista frontalis": "Falx cerebri tutunur.",
 "Bregma": "Sutura coronalis ile sutura sagittalis'in birleştiği yer. Bebekte ön bıngıldaktır (fonticulus anterior), 18–24. ayda kapanır.",
 "Sutura coronalis": "Frontal kemik ile iki parietal kemik arasında.",
 "Fossa cranii anterior": "Beynin frontal loblarını taşır. Arka sınırı ala minor'dur.",
},
"ethmoid-bone": {"": "Burun boşluğu, göz çukuru ve ön kafa çukuru arasında; içi hava hücreleriyle doludur.", "Lamina cribrosa": "N. olfactorius'un (I) lifleri burundan kafaya bu deliklerden geçer. Kırılırsa burundan beyin omurilik sıvısı gelebilir, koku duyusu kaybolabilir.", "Crista galli": "Falx cerebri'nin önde tutunduğu dikey çıkıntı."},
"sphenoid-bone": {
 "": "Kafa tabanının ortasında, beyin kutusunun bütün kemikleriyle komşu; gövde, iki büyük kanat, iki küçük kanat ve iki pterigoid çıkıntıdan oluşur.",
 "Corpus ossis sphenoidalis": "İçinde sinus sphenoidalis vardır; hipofize burun yolundan buradan ulaşılır.",
 "Sella turcica": "Önde tuberculum sellae, ortada fossa hypophysialis, arkada dorsum sellae.",
 "Fossa hypophysialis": "Hipofiz bezi oturur.",
 "Dorsum sellae": "Hipofiz çukurunun arka duvarı.",
 "Processus clinoideus anterior": "Ala minor'un arka ucu; tentorium cerebelli tutunur.",
 "Processus clinoideus posterior": "Dorsum sellae'nin üst köşesi; tentorium cerebelli tutunur.",
 "Ala minor": "Ön ve orta kafa çukurunu ayırır; kökünden canalis opticus geçer.",
 "Ala major": "Orta kafa çukurunun tabanına ve göz çukurunun dış duvarına katılır; foramen rotundum, ovale ve spinosum bundadır.",
 "Canalis opticus": "N. opticus (II) ve a. ophthalmica geçer.",
 "Fissura orbitalis superior": "Göze giden sinirlerin yolu: III, IV, VI ve V1 (n. ophthalmicus) ile v. ophthalmica superior.",
 "Fissura orbitalis inferior": "V2'nin dalları n. infraorbitalis ve n. zygomaticus ile a. infraorbitalis geçer.",
 "Foramen rotundum": "N. maxillaris (V2) geçer; fossa pterygopalatina'ya açılır.",
 "Foramen ovale": "N. mandibularis (V3) geçer; fossa infratemporalis'e açılır.",
 "Foramen spinosum": "A. meningea media kafa içine buradan girer.",
 "Processus pterygoideus": "Aşağı inen, iki yapraklı çıkıntı.",
 "Lamina lateralis processus pterygoidei": "Dış yüzünden m. pterygoideus lateralis'in alt başı, iç yüzünden m. pterygoideus medialis başlar.",
 "Lamina medialis processus pterygoidei": "Choana'nın dış duvarını yapar; alt ucu hamulus'tur.",
 "Fossa pterygoidea": "İki yaprağın arasında; m. pterygoideus medialis başlar.",
 "Hamulus pterygoideus": "M. tensor veli palatini'nin kirişi çevresinden dolanır.",
 "Canalis pterygoideus": "N. canalis pterygoidei (Vidian siniri) geçer.",
 "Fossa infratemporalis": "M. pterygoideus medialis ve lateralis, a. maxillaris, plexus pterygoideus ve n. mandibularis buradadır.",
 "Fossa pterygopalatina": "Ganglion pterygopalatinum, n. maxillaris (V2) ve a. maxillaris'in son bölümü buradadır. Burna, göz çukuruna, damağa ve orta kafa çukuruna açılır.",
 "Choana": "Burun boşluğunu yutağa (nasopharynx) bağlar; iki yanı vomer ayırır.",
},
"temporal-bone": {
 "": "İşitme ve denge organını taşır; çene ekleminin üst yarısını yapar.",
 "Pars squamosa ossis temporalis": "Yandaki ince, yassı parça; m. temporalis'in altındadır.",
 "Pars petrosa ossis temporalis": "Orta ve iç kulağı taşıyan sert parça; orta ve arka kafa çukurunu ayırır.",
 "Processus zygomaticus ossis temporalis": "Os zygomaticum ile birleşip arcus zygomaticus'u yapar.",
 "Arcus zygomaticus": "Alt kenarından m. masseter başlar; iç yanından m. temporalis'in kirişi iner.",
 "Fossa mandibularis": "Mandibulanın processus condylaris'iyle çene eklemini (art. temporomandibularis) yapar.",
 "Porus acusticus externus": "Dış kulak yolunun kemik ağzı.",
 "Processus mastoideus": "Kulağın arkasında elle bulunur; m. sternocleidomastoideus yapışır. İçi orta kulakla bağlantılı hava hücreleriyle doludur.",
 "Processus styloideus": "M. styloglossus, m. stylohyoideus ve m. stylopharyngeus ile lig. stylohyoideum başlar.",
 "Foramen stylomastoideum": "Stiloid ve mastoid çıkıntının arasında; n. facialis (VII) kafadan buradan çıkar.",
 "Canalis caroticus": "A. carotis interna kafaya buradan girer.",
 "Foramen jugulare": "V. jugularis interna başlar; n. glossopharyngeus (IX), n. vagus (X) ve n. accessorius (XI) çıkar.",
 "Foramen lacerum": "Canlıda kıkırdakla kapalıdır; a. carotis interna içinden değil, üstünden geçer.",
 "Porus acusticus internus": "N. facialis (VII), n. vestibulocochlearis (VIII) ve a. labyrinthi girer.",
 "Eminentia arcuata": "Altında iç kulağın ön (üst) yarım daire kanalı vardır.",
 "Tegmen tympani": "Orta kulağın ince tavanı; iltihap buradan kafa içine geçebilir.",
 "Sutura squamosa": "Temporal ile parietal kemik arasında.",
 "Fossa temporalis": "M. temporalis doldurur.",
 "Fossa cranii media": "Beynin temporal loblarını taşır; ortasında hipofiz durur.",
},
"occipital-bone": {
 "Squama occipitalis": "Arkadaki geniş, eğri parça.",
 "Foramen magnum": "Medulla oblongata, aa. vertebrales ve n. accessorius'un (XI) spinal kökü geçer.",
 "Condylus occipitalis": "Atlasın üst eklem yüzüne oturur (art. atlantooccipitalis).",
 "Canalis nervi hypoglossi": "Condylus occipitalis'in üstünden n. hypoglossus (XII) çıkar.",
 "Pars basilaris ossis occipitalis": "Foramen magnum'un önündeki parça; sfenoidle birlikte clivus'u yapar. Üstünde pons ve medulla oblongata durur.",
 "Tuberculum pharyngeum": "Yutağın orta çizgisi (raphe pharyngis) tutunur.",
 "Protuberantia occipitalis externa": "Ensede elle bulunan çıkıntı; lig. nuchae ve m. trapezius tutunur.",
 "Linea nuchalis superior": "Çıkıntıdan yana uzanır; m. trapezius ve m. sternocleidomastoideus tutunur.",
 "Protuberantia occipitalis interna": "İçte sinüslerin birleştiği yer (confluens sinuum).",
 "Sulcus sinus transversi": "Sinus transversus oturur; kenarına tentorium cerebelli tutunur.",
 "Fossa cerebellaris": "Beyincik yarımküresi oturur.",
 "Fossa cranii posterior": "En derin kafa çukuru; beyincik, pons ve medulla oblongata oturur.",
},
"parietal-bone": {
 "Tuber parietale": "Kafatasının yandaki en geniş yeri.",
 "Sutura sagittalis": "İki parietal kemik arasında, ortada.",
 "Sutura lambdoidea": "Parietal kemikler ile oksipital kemik arasında.",
 "Lambda": "Sutura sagittalis ile sutura lambdoidea'nın birleştiği yer. Bebekte arka bıngıldaktır (fonticulus posterior), 2–3. ayda kapanır.",
 "Pterion": "Dört kemiğin birleştiği en ince yer; hemen içinden a. meningea media'nın ön dalı geçer. Darbede epidural kanama buradan olur.",
 "Asterion": "Parietal, temporal ve oksipital kemiğin birleştiği yer; içinde sinus transversus kıvrılır.",
 "Linea temporalis superior": "Fascia temporalis tutunur.",
 "Linea temporalis inferior": "M. temporalis'in başlangıç sınırı.",
 "Foramen parietale": "Kafa derisi venlerini sinus sagittalis superior'a bağlayan ven geçer.",
 "Sulcus a. meningeae mediae": "A. meningea media'nın dallarının iç yüzde bıraktığı iz.",
},
"mandible": {
 "": "Yüzün tek hareketli, en büyük ve en sağlam kemiği.",
 "Corpus mandibulae": "Dişleri taşıyan yatay bölüm.",
 "Ramus mandibulae": "Yukarı çıkan kol; dış yüzüne m. masseter yapışır.",
 "Angulus mandibulae": "Dıştan m. masseter, içten m. pterygoideus medialis yapışır; ikisi çeneyi askı gibi tutar.",
 "Processus condylaris": "Başı fossa mandibularis'e oturur (art. temporomandibularis); boynuna m. pterygoideus lateralis yapışır.",
 "Processus coronoideus mandibulae": "M. temporalis yapışır.",
 "Incisura mandibulae": "N. ve a. masseterica buradan kasa geçer.",
 "Foramen mandibulae": "Ramusun iç yüzünde; n. alveolaris inferior girer. Alt dişler, iğne bu deliğin yanına yapılarak uyuşturulur.",
 "Foramen mentale": "2. küçük azı hizasında; n. mentalis çıkar, alt dudak ve çene derisinin duyusunu taşır.",
 "Protuberantia mentalis": "Çene ucu.",
 "Linea mylohyoidea": "İç yüzde; m. mylohyoideus (ağız tabanı) başlar. Üstünde dil altı, altında çene altı tükürük bezi durur.",
 "Linea obliqua mandibulae": "Ramusun ön kenarının gövde dış yüzündeki devamı.",
 "Spina mentalis superior": "İç yüzde, ortada; m. genioglossus başlar (alttakinden m. geniohyoideus).",
},
"maxilla": {
 "": "Göz çukuru tabanı, burun yan duvarı ve sert damağın büyük bölümünü yapar; içinde en büyük sinüs olan sinus maxillaris vardır.",
 "Foramen infraorbitale": "V2'nin dalı n. infraorbitalis çıkar; alt göz kapağı, yanak ve üst dudağın duyusu.",
 "Processus frontalis maxillae": "Frontal kemiğe uzanır; burnun yanını ve göz çukurunun iç kenarını yapar.",
 "Processus alveolaris maxillae": "Üst dişlerin yuvaları.",
 "Processus palatinus maxillae": "Sert damağın ön, büyük parçası.",
 "Foramen incisivum": "Kesici dişlerin arkasında; n. nasopalatinus geçer.",
 "Spina nasalis anterior": "Burun bölmesi kıkırdağının ön alt desteği.",
},
"palatine-bone": {"": "L biçimli; sert damağın arkasını ve burun boşluğunun arka yan duvarını yapar.", "Lamina horizontalis ossis palatini": "Sert damağın arka parçası.", "Foramen palatinum majus": "Son büyük azının iç yanında; n. palatinus major ve a. palatina major çıkar."},
"zygomatic-bone": {"": "Elmacık kemiği; frontal, maxilla, temporal ve sfenoid ile birleşir. Göz çukurunun dış alt kenarını yapar, m. masseter başlar."},
"nasal-bone": {"": "Burun sırtının üst, sert bölümü; yüzün en sık kırılan kemiklerinden."},
"lacrimal-bone": {"": "Yüzün en küçük kemiği, göz çukurunun iç duvarında; gözyaşı kesesinin çukuruna katılır."},
"vomer": {"": "Burun bölmesinin arka alt parçası; iki choana'yı ayırır."},
"inferior-nasal-concha-bone": {"": "Burun yan duvarındaki ayrı kemik (üst ve orta konka etmoidin parçasıdır). Altındaki boşluğa gözyaşı kanalı açılır."},
"hyoid-bone": {"": "Başka hiçbir kemikle eklem yapmaz, kas ve bağlarla asılı durur; C3 düzeyindedir. Dil ve gırtlak hareketinin tutunma yeri.", "Corpus ossis hyoidei": "Öndeki parça; ağız tabanı ve dil altı kaslarının çoğu tutunur.", "Cornu majus ossis hyoidei": "Arkaya uzanan büyük boynuz; m. hyoglossus başlar.", "Cornu minus ossis hyoidei": "Lig. stylohyoideum tutunur."},
}
YAN = {
"clavicle": "Yassı uç dışa, kalın yuvarlak uç içe gelir. İç üçte ikinin bombesi öne, pürüzlü yüz aşağı bakar.",
"scapula": "Cavitas glenoidalis dışa, spina scapulae arkaya bakar; acromion yukarıdadır.",
"humerus": "Baş içe ve yukarı bakar. Alt uçtaki tek büyük çukur (fossa olecrani) arkaya gelir.",
"radius": "Kalın uç aşağıda. Processus styloideus dışta, Lister tüberkülü arkadadır.",
"ulna": "Olecranon yukarıda ve arkada. Incisura trochlearis öne açılır, incisura radialis dışa bakar.",
"hip-bone": "Acetabulum dışa, pubis öne bakar; tuber ischiadicum aşağıda ve arkadadır.",
"femur": "Baş içe ve yukarı, linea aspera arkaya bakar.",
"tibia": "Tuberositas tibiae önde ve yukarıda, malleolus medialis içte ve aşağıdadır.",
"fibula": "Malleolus lateralis aşağıdadır; talusa bakan eklem yüzü içe, fossa malleoli lateralis arkaya gelir.",
"patella": "Sivri uç aşağıda, eklem yüzü arkadadır. Eklem yüzünün geniş parçası dış yandadır; masaya koyunca o yana yatar.",
"talus": "Trochlea yukarı, caput öne bakar. Büyük üçgen malleol yüzü dış yandadır.",
"calcaneus": "Tuber calcanei arkada; sustentaculum tali iç yandadır.",
"sixth-rib": "Baş arkada ve ortaya yakın; sulcus costae alt kenarın iç yüzündedir.",
"temporal-bone": "Processus mastoideus arkada ve aşağıda, zigomatik çıkıntı öne uzanır; pars petrosa içe bakar.",
}
# derste bakış: "kemik|nokta": [yan açı, yükseklik, 1 = yalnız o kemik]. Yazılmayan noktada yön kendiliğinden bulunur (0 ön, 180 arka, -90 sağ yan, 90 iç yan)
YON = {
 "sphenoid-bone|Canalis opticus": [-20, 5], "sphenoid-bone|Foramen rotundum": [20, 5, 1],
"clavicle|": [0, 20], "scapula|": [180, 0], "scapula|Cavitas glenoidalis": [-70, 0, 1], "scapula|Incisura scapulae": [180, 25, 1], "scapula|Tuberculum supraglenoideum": [-60, 15, 1], "scapula|Tuberculum infraglenoideum": [-75, -5, 1], "scapula|Processus coracoideus": [-20, 10],
"humerus|": [0, 0], "humerus|Caput humeri": [40, 10, 1], "humerus|Trochlea humeri": [0, 5, 1], "humerus|Capitulum humeri": [-25, 5, 1], "humerus|Fossa olecrani": [180, 5, 1], "humerus|Sulcus n. ulnaris": [165, -5, 1], "humerus|Sulcus n. radialis": [180, 0],
"radius|": [0, 0], "radius|Fovea articularis capitis radii": [10, 55, 1], "radius|Circumferentia articularis capitis radii": [-90, 5], "radius|Incisura ulnaris": [75, -5, 1], "radius|Facies articularis carpea": [0, -55, 1], "radius|Tuberositas radii": [25, 0], "radius|Tuberculum dorsale radii": [180, 5],
"ulna|": [0, 0], "ulna|Olecranon": [180, 10], "ulna|Incisura trochlearis": [-10, 15, 1], "ulna|Processus coronoideus ulnae": [0, 10, 1], "ulna|Incisura radialis": [-70, 10, 1], "ulna|Tuberositas ulnae": [0, 0, 1], "ulna|Caput ulnae": [100, -5],
**{b + "|": [0, 5] for b in ("scaphoid-bone", "lunate-bone", "triquetrum-bone", "pisiform-bone", "trapezium-bone", "trapezoid-bone", "capitate-bone", "hamate-bone")}, "hamate-bone|Hamulus ossis hamati": [0, 5], "third-metacarpal-bone|Caput ossis metacarpi": [180, 0], "triquetrum-bone|": [180, 0], "trapezoid-bone|": [180, 0],
"hip-bone|": [-65, 0], "hip-bone|Os ilium": [-70, 0], "hip-bone|Os ischii": [-110, -5, 1], "hip-bone|Os pubis": [0, 0], "hip-bone|Acetabulum": [-70, 0, 1], "hip-bone|Facies lunata": [-70, -5, 1], "hip-bone|Foramen obturatum": [125, -5, 1], "hip-bone|Crista iliaca": [-70, 25], "hip-bone|Facies symphysialis ossis pubis": [80, 0, 1], "hip-bone|Tuberculum pubicum": [0, 5],
"femur|": [0, 0], "femur|Caput femoris": [15, 5, 1], "femur|Fovea capitis femoris": [80, 10, 1], "femur|Collum femoris": [0, 0, 1], "femur|Trochanter minor": [160, 0, 1], "femur|Crista intertrochanterica": [180, 0], "femur|Linea aspera": [180, 0], "femur|Condylus medialis femoris": [150, -5, 1], "femur|Condylus lateralis femoris": [-150, -5, 1], "femur|Epicondylus medialis femoris": [70, 0], "femur|Facies patellaris femoris": [0, 0, 1],
"patella|": [0, 5], "tibia|": [0, 0], "tibia|Condylus medialis tibiae": [30, 20, 1], "tibia|Condylus lateralis tibiae": [-30, 20, 1], "tibia|Eminentia intercondylaris": [0, 30, 1], "tibia|Malleolus medialis": [40, 0], "fibula|": [-60, 0], "fibula|Caput fibulae": [-80, 5], "fibula|Fossa malleoli lateralis": [150, -5, 1],
"talus|": [-30, 35], "talus|Trochlea ossis tali": [0, 45, 1], "calcaneus|Tuber calcanei": [-120, 10], "calcaneus|Sustentaculum tali": [80, 10], "navicular-bone|": [40, 45], "navicular-bone|Tuberositas ossis navicularis": [75, 15], "cuboid-bone|": [-60, 40], "medial-cuneiform-bone|": [45, 45], "intermediate-cuneiform-bone|": [0, 65], "lateral-cuneiform-bone|": [-20, 60], "fifth-metatarsal-bone|": [-70, 35],
"manubrium-of-sternum|": [0, 0], "xiphoid-process|": [0, 0], "body-of-sternum|Incisurae costales": [-70, 5, 1], "sixth-rib|": [-50, 10], "sixth-rib|Caput costae": [90, 10, 1], "sixth-rib|Collum costae": [170, 20, 1], "sixth-rib|Tuberculum costae": [170, 0, 1], "sixth-rib|Facies articularis tuberculi costae": [160, -10, 1], "sixth-rib|Sulcus costae": [60, -25, 1], "sixth-rib|Angulus costae": [180, 5], "first-rib|": [0, 50], "eleventh-rib|": [-140, 0],
"vertebra-l3|": [-50, 20], "vertebra-l3|Corpus vertebrae": [-50, 10], "vertebra-l3|Lamina arcus vertebrae": [180, 5, 1], "vertebra-l3|Processus spinosus": [-100, 5], "vertebra-l3|Processus transversus": [150, 15], "vertebra-l3|Foramen vertebrale": [0, 80, 1], "vertebra-l3|Processus articularis superior vertebrae": [150, 20, 1],
"atlas-c1|": [0, 45, 1], "atlas-c1|Massa lateralis atlantis": [-20, 20, 1], "atlas-c1|Facies articularis superior atlantis": [0, 65, 1], "atlas-c1|Arcus anterior atlantis": [0, 20, 1], "atlas-c1|Fovea dentis": [180, 20, 1], "atlas-c1|Arcus posterior atlantis": [180, 30, 1], "atlas-c1|Sulcus a. vertebralis": [-150, 45, 1], "axis-c2|": [-40, 15, 1], "axis-c2|Dens axis": [0, 10, 1],
"vertebra-c4|": [-30, 20], "vertebra-c4|Foramen transversarium": [0, 70, 1], "vertebra-c4|Tuberculum anterius processus transversi": [-25, 20, 1], "vertebra-c4|Tuberculum posterius processus transversi": [-120, 20, 1], "vertebra-c4|Sulcus nervi spinalis": [-85, 35, 1], "vertebra-c7|": [-100, 5],
"vertebra-t8|": [-60, 10, 1], "vertebra-t8|Fovea costalis superior": [-100, 10, 1], "vertebra-t8|Fovea costalis inferior": [-100, -5, 1], "vertebra-t8|Fovea costalis processus transversi": [100, 5],
"sacrum|": [0, 0], "sacrum|Promontorium": [-30, 15], "sacrum|Facies auricularis ossis sacri": [-95, 0, 1], "sacrum|Hiatus sacralis": [180, -10], "sacrum|Cornu sacrale": [180, -5], "coccyx|": [180, 0],
"frontal-bone|Bregma": [0, 70], "frontal-bone|Sutura coronalis": [-40, 45], "parietal-bone|Sutura sagittalis": [180, 70], "temporal-bone|Processus styloideus": [-80, -8], "zygomatic-bone|": [-45, 0], "nasal-bone|": [-20, 0], "lacrimal-bone|": [-50, 5], "inferior-nasal-concha-bone|": [-25, 5, 1], "vomer|": [-65, 0, 1], "sphenoid-bone|Choana": [180, -30],
"maxilla|": [-25, 0], "maxilla|Foramen incisivum": [0, -70, 1], "maxilla|Processus palatinus maxillae": [0, -70, 1], "palatine-bone|": [180, -45], "mandible|": [-50, 5], "mandible|Processus coronoideus mandibulae": [-85, 5, 1], "mandible|Processus condylaris": [-85, 5, 1], "mandible|Incisura mandibulae": [-85, 5], "mandible|Spina mentalis superior": [180, 5], "hyoid-bone|": [-35, 25, 1], "hyoid-bone|Corpus ossis hyoidei": [0, 20, 1], "hyoid-bone|Cornu majus ossis hyoidei": [-90, 15, 1], "hyoid-bone|Cornu minus ossis hyoidei": [-40, 30, 1],
"occipital-bone|Pars basilaris ossis occipitalis": [0, 78], "occipital-bone|Foramen magnum": None, "occipital-bone|Canalis nervi hypoglossi": [75, 55], "sphenoid-bone|Lamina lateralis processus pterygoidei": [-80, -5, 1], "sphenoid-bone|Processus pterygoideus": [180, -5, 1], "sphenoid-bone|Fossa pterygoidea": [180, -10, 1], "sphenoid-bone|Hamulus pterygoideus": [180, -20, 1],
}
# modelin kaynağında yanlış yerde duran noktalar: [yer, yön]. Sakral açıklık modelde kanalın üst ağzındaydı; arka duvarın bittiği yer y 868-883
YER = {"sacrum|Hiatus sacralis": [[0.0, 880.0, -83.5], [0.0, -0.2, -0.98]]}
h = lambda b, *L: [[b, l] for l in (L or ("",))]
DERS = {
"ust-kemik": [
 ["Clavicula", h("clavicle", "", "Extremitas sternalis", "Extremitas acromialis", "Tuberculum conoideum", "Impressio lig. costoclavicularis")],
 ["Scapula, arka yüz ve kenarlar", h("scapula", "", "Spina scapulae", "Acromion", "Fossa supraspinata", "Fossa infraspinata", "Margo medialis scapulae", "Margo lateralis scapulae", "Angulus inferior scapulae")],
 ["Scapula, ön yüz ve eklem", h("scapula", "Fossa subscapularis", "Processus coracoideus", "Incisura scapulae", "Cavitas glenoidalis", "Tuberculum supraglenoideum", "Tuberculum infraglenoideum")],
 ["Humerus, üst uç ve gövde", h("humerus", "", "Caput humeri", "Collum anatomicum humeri", "Tuberculum majus", "Tuberculum minus", "Sulcus intertubercularis", "Collum chirurgicum humeri", "Tuberositas deltoidea", "Sulcus n. radialis")],
 ["Humerus, alt uç", h("humerus", "Epicondylus medialis humeri", "Sulcus n. ulnaris", "Epicondylus lateralis humeri", "Trochlea humeri", "Capitulum humeri", "Fossa coronoidea", "Fossa radialis", "Fossa olecrani")],
 ["Radius", h("radius", "", "Fovea articularis capitis radii", "Circumferentia articularis capitis radii", "Collum radii", "Tuberositas radii", "Tuberculum dorsale radii", "Incisura ulnaris", "Processus styloideus radii", "Facies articularis carpea")],
 ["Ulna", h("ulna", "", "Olecranon", "Incisura trochlearis", "Processus coronoideus ulnae", "Incisura radialis", "Tuberositas ulnae", "Caput ulnae", "Processus styloideus ulnae")],
 ["El bileği ve el", h("scaphoid-bone") + h("lunate-bone") + h("triquetrum-bone") + h("pisiform-bone") + h("trapezium-bone") + h("trapezoid-bone") + h("capitate-bone") + h("hamate-bone", "", "Hamulus ossis hamati") + h("third-metacarpal-bone", "Caput ossis metacarpi")],
],
"alt-kemik": [
 ["Os coxae, üç parça ve acetabulum", h("hip-bone", "", "Os ilium", "Os ischii", "Os pubis", "Acetabulum", "Facies lunata", "Foramen obturatum")],
 ["Os coxae, ilium", h("hip-bone", "Crista iliaca", "Spina iliaca anterior superior", "Spina iliaca anterior inferior", "Spina iliaca posterior superior", "Spina iliaca posterior inferior", "Fossa iliaca", "Linea arcuata ossis ilii", "Facies auricularis ossis ilii")],
 ["Os coxae, iskium ve pubis", h("hip-bone", "Incisura ischiadica major", "Spina ischiadica", "Incisura ischiadica minor", "Tuber ischiadicum", "Tuberculum pubicum", "Pecten ossis pubis", "Facies symphysialis ossis pubis")],
 ["Femur, üst uç", h("femur", "", "Caput femoris", "Fovea capitis femoris", "Collum femoris", "Trochanter major", "Trochanter minor", "Linea intertrochanterica", "Crista intertrochanterica")],
 ["Femur, gövde ve alt uç", h("femur", "Tuberositas glutea", "Linea aspera", "Condylus medialis femoris", "Condylus lateralis femoris", "Epicondylus medialis femoris", "Tuberculum adductorium", "Fossa intercondylaris", "Facies patellaris femoris", "Facies poplitea femoris")],
 ["Patella ve tibia", h("patella") + h("tibia", "", "Condylus medialis tibiae", "Condylus lateralis tibiae", "Eminentia intercondylaris", "Tuberositas tibiae", "Margo anterior tibiae", "Linea musculi solei", "Malleolus medialis")],
 ["Fibula", h("fibula", "", "Caput fibulae", "Collum fibulae", "Malleolus lateralis", "Fossa malleoli lateralis")],
 ["Ayak", h("talus", "", "Trochlea ossis tali") + h("calcaneus", "Tuber calcanei", "Sustentaculum tali") + h("navicular-bone", "", "Tuberositas ossis navicularis") + h("cuboid-bone") + h("medial-cuneiform-bone") + h("intermediate-cuneiform-bone") + h("lateral-cuneiform-bone") + h("fifth-metatarsal-bone")],
],
"toraks": [
 ["Sternum", h("manubrium-of-sternum", "", "Incisura clavicularis") + h("body-of-sternum", "Angulus sterni", "Incisurae costales") + h("xiphoid-process")],
 ["Kaburga", h("sixth-rib", "", "Caput costae", "Collum costae", "Tuberculum costae", "Angulus costae", "Sulcus costae")],
 ["Özel kaburgalar", h("first-rib") + h("eleventh-rib")],
 ["Kaburganın omurla eklemi", h("vertebra-t8", "", "Fovea costalis superior", "Fovea costalis inferior", "Fovea costalis processus transversi") + h("sixth-rib", "Facies articularis tuberculi costae")],
],
"columna": [
 ["Bir omurun yapısı (L3)", h("vertebra-l3", "", "Corpus vertebrae", "Pediculus arcus vertebrae", "Lamina arcus vertebrae", "Processus spinosus", "Processus transversus", "Processus articularis superior vertebrae", "Foramen vertebrale", "Foramen intervertebrale")],
 ["Atlas ve axis", h("atlas-c1", "", "Massa lateralis atlantis", "Facies articularis superior atlantis", "Arcus anterior atlantis", "Fovea dentis", "Arcus posterior atlantis", "Sulcus a. vertebralis") + h("axis-c2", "", "Dens axis")],
 ["Boyun omurları", h("vertebra-c4", "", "Foramen transversarium", "Tuberculum anterius processus transversi", "Tuberculum posterius processus transversi", "Sulcus nervi spinalis") + h("vertebra-c7")],
 ["Göğüs omurları", h("vertebra-t8", "", "Fovea costalis superior", "Fovea costalis inferior", "Fovea costalis processus transversi")],
 ["Sakrum ve koksiks", h("sacrum", "", "Promontorium", "Ala ossis sacri", "Facies auricularis ossis sacri", "Foramina sacralia anteriora", "Foramina sacralia posteriora", "Crista sacralis mediana", "Hiatus sacralis", "Cornu sacrale") + h("coccyx")],
],
"kafa": [
 ["Üstten, sütürler", h("frontal-bone", "Sutura coronalis", "Bregma") + h("parietal-bone", "Sutura sagittalis", "Lambda", "Sutura lambdoidea", "Tuber parietale")],
 ["Yandan", h("parietal-bone", "Pterion", "Asterion") + h("temporal-bone", "Sutura squamosa", "Fossa temporalis", "Arcus zygomaticus", "Porus acusticus externus", "Processus mastoideus", "Processus styloideus")],
 ["Önden", h("frontal-bone", "Glabella", "Arcus superciliaris", "Incisura supraorbitalis") + h("zygomatic-bone") + h("nasal-bone") + h("maxilla", "Foramen infraorbitale") + h("mandible", "Foramen mentale")],
 ["Arkadan", h("occipital-bone", "Squama occipitalis", "Protuberantia occipitalis externa", "Linea nuchalis superior")],
 ["Alttan, damak ve choana", h("maxilla", "Processus palatinus maxillae", "Foramen incisivum") + h("palatine-bone", "Lamina horizontalis ossis palatini", "Foramen palatinum majus") + h("sphenoid-bone", "Choana", "Hamulus pterygoideus") + h("vomer")],
 ["Alttan, delikler", h("sphenoid-bone", "Foramen ovale", "Foramen spinosum") + h("temporal-bone", "Foramen lacerum", "Canalis caroticus", "Foramen jugulare", "Foramen stylomastoideum", "Fossa mandibularis") + h("occipital-bone", "Foramen magnum", "Condylus occipitalis")],
],
"splanknokranyum": [
 ["Maxilla ve damak", h("maxilla", "", "Processus frontalis maxillae", "Foramen infraorbitale", "Processus alveolaris maxillae", "Processus palatinus maxillae", "Foramen incisivum") + h("palatine-bone", "", "Foramen palatinum majus")],
 ["Mandibula", h("mandible", "", "Corpus mandibulae", "Ramus mandibulae", "Angulus mandibulae", "Processus condylaris", "Processus coronoideus mandibulae", "Incisura mandibulae")],
 ["Mandibula, delikler ve çizgiler", h("mandible", "Foramen mandibulae", "Foramen mentale", "Linea mylohyoidea", "Linea obliqua mandibulae", "Spina mentalis superior")],
 ["Küçük yüz kemikleri", h("zygomatic-bone") + h("nasal-bone") + h("lacrimal-bone") + h("inferior-nasal-concha-bone") + h("vomer")],
 ["Os hyoideum", h("hyoid-bone", "", "Corpus ossis hyoidei", "Cornu majus ossis hyoidei", "Cornu minus ossis hyoidei")],
],
"norokranyum": [
 ["Ön kafa çukuru", h("frontal-bone", "Fossa cranii anterior", "Pars orbitalis ossis frontalis", "Foramen caecum") + h("ethmoid-bone", "Crista galli", "Lamina cribrosa") + h("sphenoid-bone", "Ala minor")],
 ["Orta kafa çukuru, sella ve çevresi", h("temporal-bone", "Fossa cranii media") + h("sphenoid-bone", "Sella turcica", "Fossa hypophysialis", "Dorsum sellae", "Processus clinoideus anterior", "Canalis opticus")],
 ["Orta kafa çukuru, delikler", h("sphenoid-bone", "Fissura orbitalis superior", "Foramen rotundum", "Foramen ovale", "Foramen spinosum") + h("temporal-bone", "Foramen lacerum", "Eminentia arcuata", "Tegmen tympani")],
 ["Arka kafa çukuru", h("occipital-bone", "Fossa cranii posterior", "Foramen magnum", "Pars basilaris ossis occipitalis", "Canalis nervi hypoglossi") + h("temporal-bone", "Porus acusticus internus", "Foramen jugulare") + h("occipital-bone", "Sulcus sinus transversi", "Protuberantia occipitalis interna")],
],
"temporal": [
 ["Fossa temporalis", h("temporal-bone", "Fossa temporalis", "Pars squamosa ossis temporalis", "Arcus zygomaticus") + h("parietal-bone", "Linea temporalis inferior", "Pterion")],
 ["Fossa infratemporalis", h("sphenoid-bone", "Fossa infratemporalis", "Lamina lateralis processus pterygoidei", "Foramen ovale", "Foramen spinosum") + h("temporal-bone", "Fossa mandibularis") + h("mandible", "Processus coronoideus mandibulae", "Foramen mandibulae")],
 ["Fossa pterygopalatina", h("sphenoid-bone", "Fossa pterygopalatina", "Processus pterygoideus", "Fissura orbitalis inferior", "Fossa pterygoidea", "Hamulus pterygoideus")],
],
}

# Komşu kemikler: hangi kemik hangisiyle, hangi eklemle (genel anatomi; hocanın slaytı gelince karşılaştır). [kemik, kemik, eklemin Latince adı]
def _kom():
    L = []; e = lambda a, ad, *B: L.extend([a, b, ad] for b in B)
    e("scapula", "Art. acromioclavicularis", "clavicle"); e("clavicle", "Art. sternoclavicularis", "manubrium-of-sternum"); e("scapula", "Art. humeri", "humerus")
    e("humerus", "Art. humeroulnaris", "ulna"); e("humerus", "Art. humeroradialis", "radius"); e("radius", "Art. radioulnaris proximalis ve distalis", "ulna"); e("radius", "Art. radiocarpea", "scaphoid-bone", "lunate-bone")
    e("scaphoid-bone", "Artt. intercarpeae", "lunate-bone"); e("scaphoid-bone", "Art. mediocarpea", "capitate-bone", "trapezium-bone", "trapezoid-bone"); e("lunate-bone", "Artt. intercarpeae", "triquetrum-bone"); e("lunate-bone", "Art. mediocarpea", "capitate-bone", "hamate-bone")
    e("triquetrum-bone", "Art. ossis pisiformis", "pisiform-bone"); e("triquetrum-bone", "Art. mediocarpea", "hamate-bone"); e("trapezium-bone", "Artt. intercarpeae", "trapezoid-bone"); e("trapezoid-bone", "Artt. intercarpeae", "capitate-bone"); e("capitate-bone", "Artt. intercarpeae", "hamate-bone")
    e("trapezium-bone", "Art. carpometacarpea pollicis", "first-metacarpal-bone"); C = "Artt. carpometacarpeae"
    e("trapezium-bone", C, "second-metacarpal-bone"); e("trapezoid-bone", C, "second-metacarpal-bone"); e("capitate-bone", C, "second-metacarpal-bone", "third-metacarpal-bone", "fourth-metacarpal-bone"); e("hamate-bone", C, "fourth-metacarpal-bone", "fifth-metacarpal-bone")
    N = "first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth".split()
    for i in N[:5]: e(i + "-metacarpal-bone", "Artt. metacarpophalangeae", f"proximal-phalanx-of-{i}-finger-of-hand"); e(i + "-metatarsal-bone", "Artt. metatarsophalangeae", f"proximal-phalanx-of-{i}-finger-of-foot")
    e("hip-bone", "Art. sacroiliaca", "sacrum"); e("hip-bone", "Art. coxae", "femur"); e("femur", "Art. genus", "tibia", "patella"); e("tibia", "Art. tibiofibularis ve syndesmosis tibiofibularis", "fibula"); e("talus", "Art. talocruralis", "tibia", "fibula")
    e("talus", "Art. subtalaris", "calcaneus"); e("talus", "Art. talocalcaneonavicularis", "navicular-bone"); e("calcaneus", "Art. calcaneocuboidea", "cuboid-bone")
    e("navicular-bone", "Art. cuneonavicularis", "medial-cuneiform-bone", "intermediate-cuneiform-bone", "lateral-cuneiform-bone"); e("intermediate-cuneiform-bone", "Artt. intercuneiformes", "medial-cuneiform-bone", "lateral-cuneiform-bone"); e("cuboid-bone", "Art. cuneocuboidea", "lateral-cuneiform-bone")
    T = "Artt. tarsometatarsales"; e("medial-cuneiform-bone", T, "first-metatarsal-bone", "second-metatarsal-bone"); e("intermediate-cuneiform-bone", T, "second-metatarsal-bone"); e("lateral-cuneiform-bone", T, "third-metatarsal-bone"); e("cuboid-bone", T, "fourth-metatarsal-bone", "fifth-metatarsal-bone")
    e("body-of-sternum", "Symphysis manubriosternalis", "manubrium-of-sternum"); e("body-of-sternum", "Symphysis xiphosternalis", "xiphoid-process")
    for i, n in enumerate(N, 1):
        e(n + "-rib", "Art. capitis costae ve art. costotransversaria" if i < 11 else "Art. capitis costae", f"vertebra-t{i}")
        if 1 < i < 11: e(n + "-rib", "Art. capitis costae", f"vertebra-t{i-1}")
        if i < 11: e(n + "-rib", "Artt. costochondrales", f"costal-cartilage-of-{n}-rib")
    e("manubrium-of-sternum", "Synchondrosis costae primae", "costal-cartilage-of-first-rib"); e("manubrium-of-sternum", "Artt. sternocostales", "costal-cartilage-of-second-rib")
    e("body-of-sternum", "Artt. sternocostales", *[f"costal-cartilage-of-{n}-rib" for n in N[1:7]])
    e("atlas-c1", "Art. atlantooccipitalis", "occipital-bone"); e("atlas-c1", "Art. atlantoaxialis", "axis-c2")
    V = ["axis-c2"] + [f"vertebra-c{i}" for i in range(3, 8)] + [f"vertebra-t{i}" for i in range(1, 13)] + [f"vertebra-l{i}" for i in range(1, 6)]
    for a, b in zip(V, V[1:]): e(a, "Symphysis intervertebralis ve artt. zygapophysiales", b)
    e("sacrum", "Art. lumbosacralis", "vertebra-l5"); e("sacrum", "Art. sacrococcygea", "coccyx")
    for a, b, ad in [("frontal", "parietal", "Sutura coronalis"), ("parietal", "occipital", "Sutura lambdoidea"), ("parietal", "temporal", "Sutura squamosa"), ("parietal", "sphenoid", "Sutura sphenoparietalis"), ("temporal", "occipital", "Sutura occipitomastoidea"),
        ("temporal", "sphenoid", "Sutura sphenosquamosa"), ("temporal", "zygomatic", "Sutura temporozygomatica"), ("frontal", "sphenoid", "Sutura sphenofrontalis"), ("frontal", "ethmoid", "Sutura frontoethmoidalis"), ("frontal", "lacrimal", "Sutura frontolacrimalis"),
        ("frontal", "nasal", "Sutura frontonasalis"), ("frontal", "zygomatic", "Sutura frontozygomatica"), ("sphenoid", "occipital", "Synchondrosis sphenooccipitalis"), ("sphenoid", "ethmoid", "Sutura sphenoethmoidalis"), ("sphenoid", "zygomatic", "Sutura sphenozygomatica"),
        ("sphenoid", "palatine", ""), ("ethmoid", "lacrimal", "Sutura ethmoidolacrimalis"), ("ethmoid", "palatine", "Sutura palatoethmoidalis")]: e(a + "-bone", ad, b + "-bone")
    e("vomer", "", "sphenoid-bone", "ethmoid-bone", "palatine-bone", "maxilla"); K = "inferior-nasal-concha-bone"; e(K, "", "maxilla", "palatine-bone", "ethmoid-bone"); e(K, "Sutura lacrimoconchalis", "lacrimal-bone")
    for b, ad in [("frontal-bone", "Sutura frontomaxillaris"), ("zygomatic-bone", "Sutura zygomaticomaxillaris"), ("nasal-bone", "Sutura nasomaxillaris"), ("lacrimal-bone", "Sutura lacrimomaxillaris"), ("ethmoid-bone", "Sutura ethmoidomaxillaris"), ("palatine-bone", "Sutura palatina transversa")]: e("maxilla", ad, b)
    e("mandible", "Art. temporomandibularis", "temporal-bone")
    return L
KOM = _kom()
# tartışmalı ya da yalnız yakın duran çiftler: komşu diye yazılmaz, soruda yanlış şık da olmaz
KOMK = [["capitate-bone", "fourth-metacarpal-bone"], ["capitate-bone", "second-metacarpal-bone"], ["trapezium-bone", "second-metacarpal-bone"], ["medial-cuneiform-bone", "second-metatarsal-bone"], ["scaphoid-bone", "trapezoid-bone"], ["lunate-bone", "hamate-bone"],
    ["ethmoid-bone", "palatine-bone"], ["inferior-nasal-concha-bone", "ethmoid-bone"], ["vomer", "maxilla"], ["vomer", "palatine-bone"], ["vomer", "sphenoid-bone"]]  # komşudur ama küçük temas: listede yazar, sorulmaz
KOMX = [["navicular-bone", "cuboid-bone"], ["calcaneus", "navicular-bone"], ["ulna", "lunate-bone"], ["ulna", "triquetrum-bone"], ["clavicle", "first-rib"], ["clavicle", "costal-cartilage-of-first-rib"], ["lateral-cuneiform-bone", "second-metatarsal-bone"], ["lateral-cuneiform-bone", "fourth-metatarsal-bone"],
    ["sphenoid-bone", "maxilla"], ["ethmoid-bone", "nasal-bone"], ["axis-c2", "occipital-bone"], ["fibula", "calcaneus"], ["trapezoid-bone", "third-metacarpal-bone"], ["cuboid-bone", "talus"], ["cuboid-bone", "third-metatarsal-bone"], ["hamate-bone", "pisiform-bone"], ["tibia", "patella"], ["trapezium-bone", "capitate-bone"], ["scaphoid-bone", "hamate-bone"], ["trapezoid-bone", "first-metacarpal-bone"]] \
    + [["scapula", n + "-rib"] for n in "second third fourth fifth sixth seventh".split()] + [[f"{a}-meta{t}al-bone", f"{b}-meta{t}al-bone"] for t in ("carp", "tars") for a, b in zip("first second third fourth".split(), "second third fourth fifth".split())]


def main():
    dz = os.path.join(K, "veri/dizin.json"); z = json.load(open(dz, encoding="utf-8")); D = {b["id"]: b for b in z["x"]}; hata = []; bos = []
    nokta = {b: {l["la"]: l for l in D[b].get("L") or []} for b in D}
    if any(nokta[x.split("|")[0]][x.split("|")[1]]["p"] != p for x, (p, n) in YER.items()):
        for x, (p, n) in YER.items(): nokta[x.split("|")[0]][x.split("|")[1]].update(p=p, n=n)
        json.dump(z, open(dz, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":")); print("dizin.json: yeri düzeltilen nokta", len(YER))
    kasla = [b["la"] for b in z["x"] if b["t"] == "m"] + [u["la"] for u in z.get("b", [])]
    for b, T in B.items():
        if b not in D: hata.append("kemik yok: " + b); continue
        for la, t in T.items():
            if la and la not in nokta[b]: hata.append(f"nokta yok: {b} | {la}")
            if len(t) > 260: hata.append(f"uzun ({len(t)}): {b} | {la}")
    for k, P in DERS.items():
        for ad, L in P:
            for b, la in L:
                if b not in B or la not in B[b]: hata.append(f"ders {k} · {ad}: yazısı yok {b} | {la}")
    for x in YON:
        b, la = x.split("|")
        if b not in B or la and la not in nokta[b]: hata.append("yön: " + x)
    for b in YAN:
        if b not in D or D[b].get("o"): hata.append("yan: " + b)
    for b in D.values():
        for l in b.get("L") or []:
            if l["q"] and l["la"] not in B.get(b["id"], {}): bos.append(b["id"] + " | " + l["la"])
    # yazılan her kas–kemik ilişkisi modeldeki tutunma kaydıyla karşılaştırılır (yalnız uyarı; model kaynağında eksikler var)
    for b, T in B.items():
        L = " ".join((D[b].get("ko") or []) + (D[b].get("ke") or [])).lower()
        for la, t in T.items():
            for m in re.findall(r"[Mm]\. [a-z]+(?: [a-z]+){0,2}(?='| (?:başlar|yapışır|tutunur|ve|ile)|,)", t):
                w = m[3:].split()[0]
                if L and w[:6] not in L and re.search(r"başla|yapış|tutun", t): print("  bak:", b, "|", la, "|", m)
    for a, b, *_ in KOM + KOMX + KOMK:
        if a not in D or b not in D: hata.append(f"komşu: {a} – {b}")
    kc = [frozenset(x[:2]) for x in KOM]
    if len(kc) != len(set(kc)): hata.append("komşu iki kez: " + ", ".join("–".join(x) for x in set(kc) if kc.count(x) > 1))
    if hata: sys.exit("\n".join(hata))
    json.dump({"i": {b + "|" + la: t for b, T in B.items() for la, t in T.items()}, "yan": YAN, "yon": {a: y for a, y in YON.items() if y}, "ders": DERS, "kom": KOM, "komx": KOMX + KOMK}, open(os.path.join(K, "veri/bilgi.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    n = sum(len(L) for P in DERS.values() for _, L in P); print("yazı", sum(len(T) for T in B.values()), "· ders bölümü", sum(len(P) for P in DERS.values()), "· durak", n, "· yazısız önemli nokta", len(bos)); print("\n".join(bos))


if __name__ == "__main__":
    main()
