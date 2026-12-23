"""Atlası MedLock'la uyumlu tutar. Tekrar tekrar çalıştırılabilir; Blender gerekmez.
  python3 kaynak/uyum.py adlar <medlock klasörü>   # adlar, bütün yapılar, adres listesi (veri/dizin.json, veri/adlar.json)
  python3 kaynak/uyum.py medlock <medlock klasörü> # adres listesini MedLock'a kopyalar (tools/atlas_adlar.py; sonra orada: medlock.py index)
  python3 kaynak/uyum.py artifact <boş klasör>     # claude.ai'deki kopya için dosyalar (adreslerde ?s= yok, çevrimdışı parçası yok)
  python3 kaynak/uyum.py damga                     # sürüm damgaları (veri/ozet.js, index.html); her değişiklikten sonra
Ad kuralı: önce hocanın slaytı, sonra MedLock sözlüğü (tools/anatomi.py › EX), sonra atlas. Aynı yapının Türkçesi her yerde aynı başlar;
atlas parantez içinde ek bilgi verebilir. Bir Latince ad değişirse eskisi ESKI'ye yazılır (kayıtlar ve bağlantılar kopmasın)."""
import hashlib, inspect, json, os, re, sys, unicodedata
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
yol = lambda *a: os.path.join(KOK, *a)
j = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))

# Slaytlardaki yazım (Deniz Ay: "Bulla ethmoidalis", "corpus ossis ilii"); model dosyasındaki TA2 yazımı ESKI'de kalır
YAZIM = [(r"\bossis sphenoidei\b", "ossis sphenoidalis"), (r"\b(Limbus|Angulus) sphenoideus\b", r"\1 sphenoidalis"), (r"\b(Os|Jugum) sphenoideum\b", r"\1 sphenoidale"),
         (r"\bOs ethmoideum\b", "Os ethmoidale"), (r"\bethmoidea\b", "ethmoidalis"), (r"\bossis ilium\b", "ossis ilii")]
# Türkçesi sözlükten gelen yerlerde parantez içindeki ek bilgi
EK = {"epicondylus medialis humeri": "iç epikondil", "epicondylus lateralis humeri": "dış epikondil", "fossa olecrani": "arkada, olecranon'un girdiği çukur",
      "processus coracoideus": "gaga benzeri", "cavitas glenoidalis": "humerus başının oturduğu eklem çukuru", "tuberositas radii": "biceps burada yapışır",
      "linea aspera": "femurun arkasında", "condylus medialis femoris": "iç kondil", "condylus lateralis femoris": "dış kondil", "tuberositas tibiae": "lig. patellae tutunur",
      "fossa pterygopalatina": "maxilla ile pterigoid çıkıntı arasında", "fossa infratemporalis": "zigomatik kemerin altında, ramusun iç yanında",
      "canalis opticus": "II", "fissura orbitalis superior": "III, IV, V1 ve VI. sinirler", "foramen ovale": "V3", "foramen rotundum": "V2", "foramen spinosum": "a. meningea media",
      "crista iliaca": "iliak kresta", "os occipitale": "oksipital kemik", "os parietale": "parietal kemik"}
PURTUK = [(r"^sakrum pürt.*$", "sakrumun pürtüklü kabartısı"), (r"^cuboideum pürt.*$", "küboid kemiğin pürtüklü kabartısı"),
          (r"^naviculare pürt.*$", "naviküler kemiğin pürtüklü kabartısı"), (r"^uç falanks pürtüğü$", "uç falanksın pürtüklü kabartısı"), (r"^ulna pürt.*$", "ulnanın pürtüklü kabartısı"),
          (r"pürtüğü$", "pürtüklü kabartısı"), (r"pürtük$", "pürtüklü kabartı")]
# Bütün yapılar: parçaları ayrı model olanlar. "X, pars …" adlıları kendiliğinden kurulur
def V(*r): return lambda x: any(re.search(p, x["id"]) or re.search(p, x["la"]) for p in r)
BUTUN = [
    ("sternum", "Sternum", "göğüs kemiği", V(r"^Manubrium sterni$", r"^Corpus sterni$", r"^Processus xiphoideus$"), 3),
    ("columna-vertebralis", "Columna vertebralis", "omurga", V(r"^(Vertebra |Atlas|Axis|Os sacrum|Os coccygis)"), 26),
    ("vertebrae-cervicales", "Vertebrae cervicales", "boyun omurları", V(r"^(Vertebra cervicalis|Atlas|Axis)"), 7),
    ("vertebrae-thoracicae", "Vertebrae thoracicae", "göğüs omurları", V(r"^Vertebra thoracica"), 12),
    ("vertebrae-lumbales", "Vertebrae lumbales", "bel omurları", V(r"^Vertebra lumbalis"), 5),
    ("costae", "Costae", "kaburgalar", V(r"^Costa [IVX]+$"), 12),
    ("costae-verae", "Costae verae", "gerçek kaburgalar", V(r"^Costa (I|II|III|IV|V|VI|VII)$"), 7),
    ("costae-spuriae", "Costae spuriae", "yalancı kaburgalar", V(r"^Costa (VIII|IX|X|XI|XII)$"), 5),
    ("costae-fluctuantes", "Costae fluctuantes", "yüzen kaburgalar", V(r"^Costa (XI|XII)$"), 2),
    ("ossa-carpi", "Ossa carpi", "el bileği kemikleri", V(r"^Os (scaphoideum|lunatum|triquetrum|pisiforme|trapezium|trapezoideum|capitatum|hamatum)$"), 8),
    ("ossa-metacarpi", "Ossa metacarpi", "el tarak kemikleri", V(r"^Os metacarpi"), 5),
    ("phalanges-manus", "Phalanges manus", "el parmak kemikleri", V(r"^Phalanx .* manus$"), 14),
    ("ossa-tarsi", "Ossa tarsi", "ayak bileği kemikleri", V(r"^(Os tali|Calcaneus|Os naviculare|Os cuboideum|Os cuneiforme \w+)$"), 7),
    ("ossa-metatarsi", "Ossa metatarsi", "ayak tarak kemikleri", V(r"^Os metatarsi"), 5),
    ("phalanges-pedis", "Phalanges pedis", "ayak parmak kemikleri", V(r"^Phalanx .* pedis$"), 14),
    ("quadriceps-femoris", "M. quadriceps femoris", "uyluğun dört başlı kası", V(r"^M\. (rectus femoris|vastus \w+)$"), 4),
    ("triceps-surae", "M. triceps surae", "baldırın üç başlı kası", V(r"^M\. (gastrocnemius|soleus)"), 3),
    ("erector-spinae", "M. erector spinae", "omurgayı dikleştiren kas", V(r"^M\. (iliocostalis|longissimus|spinalis) "), 0),
    ("mm-intercostales", "Mm. intercostales", "kaburgalar arası kaslar", V(r"^Mm\. intercostales"), 3),
    ("plexus-brachialis", "Plexus brachialis", "kol sinir ağı", V(r"plexus brachialis$", r"^Fasciculus .* plexus brachialis"), 0),
    ("ligg-cruciata", "Ligg. cruciata genus", "dizin çapraz bağları", V(r"^Lig\. cruciatum (anterius|posterius)$"), 2)]
# Başka adlar → atlastaki ad (Latince; ders kitaplarında ve sözlükte geçen öbür biçimler)
ESAD = {"os sphenoideum": "Os sphenoidale", "os ethmoideum": "Os ethmoidale", "os femoris": "Femur", "os humeri": "Humerus", "talus": "Os tali", "coccyx": "Os coccygis", "os sacralis": "Os sacrum",
        "tuberculum majus humeri": "Tuberculum majus", "tuberculum minus humeri": "Tuberculum minus", "collum anatomicum": "Collum anatomicum humeri", "collum chirurgicum": "Collum chirurgicum humeri",
        "meatus acusticus externus": "Porus acusticus externus", "meatus acusticus internus": "Porus acusticus internus", "concha nasi inferior": "Concha nasalis inferior", "tendo calcanei": "Tendo calcaneus",
        "articulatio humeri": "Capsula articularis articulationis humeri", "articulatio cubiti": "Capsula articularis articulationis cubiti", "articulatio coxae": "Capsula articularis articulationis coxae",
        "articulatio genus": "Capsula articularis articulationis genus", "articulatio temporomandibularis": "Capsula articularis articulationis temporomandibularis",
        "articulatio sternoclavicularis": "Capsula articularis articulationis sternoclavicularis", "articulatio acromioclavicularis": "Capsula articularis articulationis acromioclavicularis",
        "ligamentum collaterale mediale": "Lig. collaterale tibiale", "ligamentum collaterale laterale": "Lig. collaterale fibulare", "musculi lumbricales": "Mm. lumbricales manus", "musculi interossei dorsales": "Mm. interossei dorsales manus",
        "nervus peroneus communis": "N. fibularis communis", "nervus peroneus superficialis": "N. fibularis superficialis", "nervus peroneus profundus": "N. fibularis profundus",
        "musculus peroneus longus": "M. fibularis longus", "musculus peroneus brevis": "M. fibularis brevis", "musculus peroneus tertius": "M. fibularis tertius", "arteria femoralis profunda": "A. profunda femoris"}
# Bir yapıya değil görünüme giden adlar
GORUNUM = {"fossa poplitea": "k=fossa-poplitea", "fossa axillaris": "k=aksilla", "axilla": "k=aksilla", "membrum superius": "b=ust", "membrum inferius": "b=alt", "basis cranii interna": "k=norokranyum",
           "regio glutea": "k=gluteal", "thorax": "k=toraks", "cranium": "k=kafa"}
KIS = {"m.": "musculus", "mm.": "musculi", "n.": "nervus", "nn.": "nervi", "a.": "arteria", "aa.": "arteriae", "v.": "vena", "vv.": "venae", "lig.": "ligamentum", "ligg.": "ligamenta",
       "r.": "ramus", "rr.": "rami", "art.": "articulatio", "proc.": "processus", "for.": "foramen"}


def duz(s):
    """MedLock'taki latNorm ile birebir aynı olmalı: küçük harf, aksansız, parantezsiz, kısaltmalar açık, tek boşluk."""
    s = re.sub(r"\([^)]*\)", " ", s).lower().replace("ı", "i")
    s = "".join(c for c in unicodedata.normalize("NFD", s) if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9.]+", " ", " ".join(KIS.get(w, w) for w in s.split())).replace(".", "").strip()


def adlar(medlock):
    sys.path.insert(0, os.path.join(medlock, "tools"))
    import anatomi
    EX = {duz(e[0]): e[1] for e in anatomi.EX}
    D = json.load(open(yol("veri/dizin.json"), encoding="utf-8"))
    ESKI = D.get("es", {})
    n = 0
    for x in D["x"]:
        for o in [x] + (x.get("L") or []):
            yeni = o["la"]
            for a, b in YAZIM: yeni = re.sub(a, b, yeni)
            if yeni != o["la"]: ESKI[o["la"]] = yeni; o["la"] = yeni; n += 1
            if o["la"].startswith("Tuberositas") and "tr" in o:   # slayttaki karşılık: "pürtüklü kabartı"
                t = o["tr"]
                for a, b in PURTUK: t = re.sub(a, b, t)
                n += t != o["tr"]; o["tr"] = t
            k = duz(o["la"])
            if k in EX and "tr" in o:
                t = re.sub(r" \([^)]*\)$", "", EX[k]) if k in EK else EX[k]
                t = t + (f" ({EK[k]})" if k in EK else "")
                if o["tr"].split(" (")[0] != t.split(" (")[0] or k in EK: n += o["tr"] != t; o["tr"] = t
    D["es"] = ESKI
    # bütün yapılar
    var = {x["la"] for x in D["x"]}; B = []; gr = {}
    for x in D["x"]:
        if "," in x["la"]: gr.setdefault(x["la"].split(",")[0], []).append(x)
    for ad, L in gr.items():
        if len(L) > 1 and ad not in var:
            tr = EX.get(duz(ad), "")
            B.append({"id": "b-" + re.sub(r"[^a-z0-9]+", "-", duz(ad)).strip("-"), "la": ad, "tr": tr, "u": [x["id"] for x in L]})
    for i, la, tr, f, say in BUTUN:
        L = [x["id"] for x in D["x"] if f(x)]
        if say and len(L) != say: sys.exit(f"{la}: {len(L)} parça bulundu, {say} bekleniyordu")
        if len(L) < 2: sys.exit(f"{la}: parça yok")
        B.append({"id": "b-" + i, "la": la, "tr": EX.get(duz(la), tr), "u": L})
    D["b"] = B
    kim = [x["id"] for x in D["x"]] + [b["id"] for b in B]
    assert len(kim) == len(set(kim)), "yapı kimliği tekrar ediyor"
    open(yol("veri/dizin.json"), "w", encoding="utf-8").write(j(D))
    # ad → adres
    A, cak = {}, []
    def koy(ad, adres):
        k = duz(ad)
        if k in A and A[k] != adres: cak.append((ad, A[k], adres)); return
        A[k] = adres
    for x in D["x"]:
        koy(x["la"], "y=" + x["id"])
        for l in x.get("L") or []: koy(l["la"], f"y={x['id']}&n={l['la']}")
    for b in B: koy(b["la"], "y=" + b["id"])
    for ad, hedef in list(ESAD.items()) + list(ESKI.items()):
        if duz(hedef) not in A: sys.exit("başka ad boşa gidiyor: " + ad + " → " + hedef)
        A.setdefault(duz(ad), A[duz(hedef)])
    for x in list(A):   # sırt kasları: TA2 "colli", ders kitaplarında "cervicis"
        if re.search(r"^muscul[ui]s? .* colli$", x) and "longus colli" not in x: A.setdefault(x[:-5] + "cervicis", A[x])
    for x in list(A):   # slaytlardaki eski yazım: m. glutaeus maximus
        if "glute" in x: A.setdefault(x.replace("glute", "glutae"), A[x])
    for ad, adres in GORUNUM.items(): A.setdefault(duz(ad), adres)
    open(yol("veri/adlar.json"), "w", encoding="utf-8").write(j(dict(sorted(A.items()))))
    for c in cak: print("aynı ad iki yerde:", *c)
    eksik = [e[0] for e in anatomi.EX if duz(e[0]) not in A]
    print(f"{n} ad düzeltildi · {len(B)} bütün yapı · {len(A)} ad → adres · sözlükte olup atlasta olmayan {len(eksik)}: {', '.join(eksik)}")


def medlock(klasor):
    A = json.load(open(yol("veri/adlar.json"), encoding="utf-8"))
    with open(os.path.join(klasor, "tools", "atlas_adlar.py"), "w", encoding="utf-8") as f:
        f.write('"""Latince ad → 3D atlas adresi. ELLE DÜZENLEME: Tixdinakar/Astronomican › kaynak/uyum.py medlock yazar. Aranan ad önce duz() ile yazılır."""\n'
                "import re, unicodedata\n\nKIS = " + json.dumps(KIS, ensure_ascii=False) + "\n\n\n" + inspect.getsource(duz) + "\n\nADLAR = {\n")
        f.writelines(f" {json.dumps(k, ensure_ascii=False)}: {json.dumps(v, ensure_ascii=False)},\n" for k, v in A.items()); f.write("}\n")
    print(len(A), "ad kopyalandı")


def damga():
    h = lambda f: hashlib.sha256(open(f, "rb").read()).hexdigest()[:8]
    P = {f[:-5]: h(yol("veri", f)) for f in sorted(os.listdir(yol("veri"))) if f.endswith(".json") and f != "adlar.json"}
    open(yol("veri/ozet.js"), "w", encoding="utf-8").write("// kaynak/uyum.py damga yazar: paket → özet (değişen paket yeniden iner)\nconst OZET=" + j(P) + ";\n")
    s = open(yol("index.html"), encoding="utf-8").read()
    s2 = re.sub(r'((?:src|href)=")([\w./-]+\.(?:js|css))(?:\?s=\w+)?"', lambda m: f'{m[1]}{m[2]}?s={h(yol(m[2]))}"' if os.path.exists(yol(m[2])) else m[0], s)
    open(yol("index.html"), "w", encoding="utf-8").write(s2)
    print("damga:", len(P), "paket,", len(re.findall(r"\?s=", s2)), "kabuk dosyası")


def artifact(klasor):
    import shutil
    os.makedirs(os.path.join(klasor, "veri"), exist_ok=True)
    for f in ("stil.css", "kopru.js", "sahne.js", "ders.js", "test.js", "uygulama.js", "three.min.js"): shutil.copy(yol(f), klasor)
    for f in os.listdir(yol("veri")):
        if f != "adlar.json": shutil.copy(yol("veri", f), os.path.join(klasor, "veri"))
    s = open(yol("index.html"), encoding="utf-8").read()
    open(os.path.join(klasor, "index.html"), "w", encoding="utf-8").write(re.sub(r"\?s=\w+", "", s))
    print("artifact dosyaları:", klasor)


if __name__ == "__main__":
    if sys.argv[1:2] == ["adlar"] and len(sys.argv) == 3: adlar(sys.argv[2])
    elif sys.argv[1:2] == ["medlock"] and len(sys.argv) == 3: medlock(sys.argv[2])
    elif sys.argv[1:2] == ["artifact"] and len(sys.argv) == 3: artifact(sys.argv[2])
    elif sys.argv[1:2] == ["damga"]: damga()
    else: sys.exit(__doc__)
