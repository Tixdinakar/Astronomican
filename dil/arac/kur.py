#!/usr/bin/env python3
"""icerik/ (elle yazılan YAML) -> veri/ (uygulamanın okuduğu JSON). Önce denetler, hata varsa yazmaz.

  python3 arac/kur.py            içerik + kabuk damgası
  python3 arac/kur.py denetle    yalnız denetim
  python3 arac/kur.py damga      yalnız kabuk damgası (js/css/html değişince)
  python3 arac/kur.py sayfa <boş klasör>   claude.ai kopyası için yayımlanacak dosyalar

Latincesi dogrula.py'den geçmemiş ya da geçtikten sonra değişmiş içerik "denetlenmedi" diye bildirilir ve sayfa hazırlanmaz.
"""
import hashlib
import html
import json
import re
import sys
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).parent))
import latince as L          # noqa: E402
import turkce as T           # noqa: E402



class Yukle(yaml.SafeLoader):
    """YAML 1.1 'no' ve 'on'u false/true sayar; burada yalnız true/false mantıksal."""


Yukle.yaml_implicit_resolvers = {k: [r for r in v if r[0] != "tag:yaml.org,2002:bool"] for k, v in yaml.SafeLoader.yaml_implicit_resolvers.items()}
Yukle.add_implicit_resolver("tag:yaml.org,2002:bool", re.compile(r"^(?:true|false)$"), list("tf"))


def oku(p):
    return yaml.load(p.read_text(), Loader=Yukle)


KOK = Path(__file__).resolve().parent.parent
ICERIK, VERI = KOK / "icerik", KOK / "veri"
KEL = re.compile(r"[A-Za-zÀ-ɏ\u0301]+")
HATA, UYARI = [], []
KOD = "la"                     # o an derlenen dil; notlardaki lang etiketi
HAL_AD = {"nom": ("Nominativus", "yalın"), "acc": ("Accusativus", "-i"), "gen": ("Genetivus", "-in"),
          "dat": ("Dativus", "-e"), "abl": ("Ablativus", "ile, -den, -de"), "voc": ("Vocativus", "seslenme")}


def hata(yer, m):
    HATA.append(f"{yer}: {m}")


def uyar(yer, m):
    UYARI.append(f"{yer}: {m}")


def slug(s):
    return re.sub(r"[^a-z0-9]", "", L.kisalt(s).lower())


def tr_kucuk(s):
    return s.replace("I", "ı").replace("İ", "i").lower()


def ozet(b):
    return hashlib.sha1(b if isinstance(b, bytes) else b.encode()).hexdigest()[:8]


def ozet_kelime(w):
    """Denetimden geçen kelimenin parmak izi: biri değişirse yeniden denetlenmesi gerekir (denetim/la.json)."""
    return ozet(json.dumps([w["l"], w.get("k"), w["a"], w.get("c"), w.get("f")], ensure_ascii=False))


def ozet_cumle(c):
    return ozet(json.dumps([c["y"], c["tr"], [p[1:3] for p in c["p"]]], ensure_ascii=False))


def ozet_yazi(u):
    """Kelime ve cümle listesi dışındaki yazılar: not, hazır sorular, okumanın girişi ve sonu, kelimelerin yanındaki tanıdık sözcükler; kurs.json'da duraklar."""
    kalan = {k: v for k, v in u.items() if k not in ("kelime", "cumle", "kaynak", "nokta")}
    return ozet(json.dumps([kalan, [w.get("iz") for w in u["kelime"] if isinstance(w, dict)]], ensure_ascii=False, sort_keys=True))


# ---------- kelime ----------

def kelime(d, no, zamanlar):
    p = [x.strip() for x in d["k"].split(",")]
    tur = d.get("t") or ("f" if len(p) >= 3 else "i" if d.get("c") else None)
    if not tur:
        raise ValueError(f"türü belli değil: {d['k']} (t: ya da c: yaz)")
    w = {"id": d.get("id") or slug(p[0]), "t": tur, "l": p[0], "a": d["a"], "u": no}
    if len(p) > 1:
        w["k"] = ", ".join(p)
    for a in ("iz", "not", "c", "y", "yh"):      # yh: Latincedeki -i hâli Türkçede hangi hâl (timeō: abl, -den korkmak)
        if d.get(a):
            w[a] = d[a]
    if d.get("ozel"):
        w["oz"] = 1
    taban = d.get("ty") or re.sub(r"\s*\(.*?\)", "", d["a"][0])
    tam = None
    if tur == "f":
        tam = L.sum_() if p[0] == "sum" else L.fiil(*p[:3])
        w["s"] = tam["sinif"]
        if L.duz(tam["praes"][0]) != p[0] or (p[0] != "sum" and L.duz(tam["inf"]) != p[1]):
            raise ValueError(f"temel biçimler tutmuyor: {d['k']}")
        w["f"] = {z: tam[z] for z in zamanlar if z in tam}
        w["tr"] = {z: [T.olmak(z, s) if p[0] == "sum" else T.fiil(taban, z, s) for s in T.SAHIS] for z in w["f"]}
    elif tur == "i" and p[0] in L.ZAMIR:
        tam = L.zamir(p[0])
        w["s"] = tam["sinif"]
        w["f"] = {k: [b or "" for b in tam[k]] for k in "sp" if k in tam}         # sē'nin yalın hâli yok: ""
        w["tr"] = {k: [b or "" for b in T.zamir(p[0])] for k in w["f"]}
    elif tur == "i":
        tam = L.isim(p[0], p[1], d["c"], d.get("i", False), d.get("cogul", True))
        if L.duz(tam["s" if "s" in tam else "p"][0]) != p[0]:
            raise ValueError(f"yalın hâl tutmuyor: {d['k']}")
        w["s"] = tam["sinif"]
        w["f"] = {k: tam[k] for k in "sp" if k in tam}
        w["tr"] = {k: [T.isim(taban, h, k, d.get("tyg")) for h in L.HAL] for k in w["f"]}
    elif tur == "s":
        tam = L.sifat(*p[:3])
        w["s"] = tam["sinif"]
        w["f"] = {c: tam[c] for c in "mfn"}
    if tur in "fis":
        if tur == "f":
            tam = {z: tam[z] for z in zamanlar if z in tam}
        dz = L.dizin(tur, tam)
    else:
        dz = {p[0]: [""]}
    return w, dz


# ---------- cümle ----------

def parcala(yer, s):
    """'LA = TR | TR2 {biçim=etiket}' -> (la, [tr..], {biçim: etiket})"""
    m = re.match(r"^(.*?)\s*=\s*(.*?)(?:\s*\{(.*)\})?$", s.strip())
    if not m:
        hata(yer, f"cümle biçimi 'LA = TR' değil: {s}")
        return None
    ip = {}
    for x in (m[3] or "").split(";"):
        if x.strip():
            a, _, b = x.partition("=")
            ip[a.strip().lower()] = b.strip()
    return m[1].strip(), [x.strip() for x in m[2].split("|") if x.strip()], ip


def coz(yer, la, ipucu, dizin, bilinen):
    """Cümleyi kelimelere ayırır, her birini tek bir sözlük biçimine bağlar."""
    par, son = [], 0
    for m in KEL.finditer(la):
        if par:
            par[-1][3] = la[son:m.start()].rstrip() if la[son:m.start()].strip() else ""
        elif m.start():
            hata(yer, f"cümle işaretle başlıyor: {la}")
        par.append([m[0], None, "", ""])
        son = m.end()
    if par:
        par[-1][3] = la[son:].strip()
    for i, p in enumerate(par):
        b = p[0]
        ad = [(w, e) for x in dict.fromkeys([b, b[0].lower() + b[1:]]) for w, e in dizin.get(x, [])]
        ad = [a for a in ad if a[0] in bilinen]
        if not ad:
            uz = {x for x in dizin if L.kisalt(x).lower() == L.kisalt(b).lower()}
            gec = {w for x in uz for w, _ in dizin[x]}
            if uz and not (gec & bilinen):
                hata(yer, f"“{b}” bu derste henüz öğretilmedi: {la}")
            elif uz:
                hata(yer, f"“{b}” yazımı tutmuyor, belki {', '.join(sorted(uz))}: {la}")
            else:
                hata(yer, f"“{b}” sözlükte yok: {la}")
            continue
        ist = ipucu.get(b.lower())
        if ist:
            ad = [a for a in ad if a[1] == ist]
            if not ad:
                hata(yer, f"“{b}” için {ist} olamaz: {la}")
                continue
        elif len(ad) > 1:
            on = next((W[par[i - 1][1]] for _ in [0] if i and par[i - 1][1]), None)
            if on and on["t"] == "e" and on.get("y"):
                ad = [a for a in ad if a[1].startswith(on["y"])]
            ad = [a for a in ad if not a[1].startswith("voc")] or ad
        if len(ad) != 1:
            hata(yer, f"“{b}” belirsiz ({', '.join(w + ' ' + e for w, e in ad)}); sonuna {{{b.lower()}=...}} yaz: {la}")
            continue
        p[1], p[2] = ad[0]
    return par


def kurallar(par):
    """Latincede sıra serbest; bozulmaması gerekenler: cümlecik sırası, edat+isim, nōn+sonraki, X et Y, tamlayan.
    c: her kelimenin cümleciği (-1: seslenme, her yerde durabilir). k: ['b',i] i'den hemen sonra i+1 gelir | ['y',i,j] yan yana | ['e',i,j,k] j ortada."""
    fiil = [p[1] and W[p[1]]["t"] == "f" for p in par]
    c, no, n = [], 0, len(par)
    for i, p in enumerate(par):
        if i and re.search(r"[,;:.?!]", par[i - 1][3]):
            no += 1
        elif i and p[1] and W[p[1]]["t"] == "b":
            bas = next((j for j in range(i) if c[j] == no), 0)
            if any(fiil[bas:i]) and any(fiil[i + 1:]):
                no += 1
        c.append(no)
    for n_ in set(c):                                       # "Amīce, semper rogās" = "Semper rogās, amīce"
        ix = [i for i in range(n) if c[i] == n_]
        if n > len(ix) and all(par[i][2].startswith("voc") for i in ix):
            for i in ix:
                c[i] = -1
    k = []
    for i, p in enumerate(par):
        if not p[1]:
            continue
        w = W[p[1]]
        if (w["t"] == "e" or p[1] == "non") and i + 1 < n:
            k.append(["b", i])
        if w["t"] == "z" and w.get("y") == "sonra" and i:   # quoque, vurguladığı kelimenin hemen arkasında durur
            k.append(["b", i - 1])
        if w["t"] == "b" and i and i + 1 < n and c[i] == c[i - 1]:
            k.append(["e", i - 1, i, i + 1])
        elif w["t"] == "b" and i and c[i] != c[i - 1]:
            k.append(["i", i])                      # yeni cümleciğin ilk kelimesi
        if p[2].startswith("gen") and i:
            k.append(["y", i - 1, i])
    return c, k


VAR = {"praes": "var", "impf": "vardı", "fut": "olacak", "perf": "vardı", "plup": "vardı", "futp": "olacak"}


def yerinde(par, c, tr):
    """Kelimeye dokununca görünen karşılık cümledeki göreviyle ayrılıyorsa beşinci göze yazılır (silvam timet: ormandan)."""
    for i, p in enumerate(par):
        w, (a, _, b) = W[p[1]], p[2].partition(".")
        f = next((W[q[1]] for j, q in enumerate(par) if c[j] == c[i] and j > i and W[q[1]]["t"] == "f"), None) \
            or next((W[q[1]] for j, q in reversed(list(enumerate(par))) if c[j] == c[i] and W[q[1]]["t"] == "f"), None)
        if w["t"] == "i" and a == "acc" and f and f.get("yh") and not (i and W[par[i - 1][1]]["t"] == "e"):
            p.append(w["tr"][b][L.HAL.index(f["yh"])].split(" / ")[-1])
        elif w["t"] == "i" and i and (e := T.HAL_EDAT.get(par[i - 1][1])) in ("dat", "den", "siz"):      # ad oppidum: şehre, sine tē: sensiz
            x = w["tr"][b]
            p.append(x[L.HAL.index("dat")] if e == "dat" else x[L.HAL.index("abl")].split(" / ")[1] if e == "den" else T.siz(w["tr"].get("s", x)[0]))
        elif w["t"] == "f" and (w["id"] == "habeo" or w.get("s") == "sum") and re.search(r"\b(var|yok|vardı|yoktu)\b", tr[0]):
            p.append(VAR[a])
        elif w.get("s") == "sum" and a in ("perf", "plup", "futp") and any(c[j] == c[i] and q[2].startswith("nom") and W[q[1]]["t"] == "i" for j, q in enumerate(par)) and "bulun" not in tr[0]:
            p.append(T.fiil("olmak", a, b))                        # servus fuistī: köle oldun; in īnsulā fuī: bulundum


def degisik(par, tr):
    """Türkçesi ayırt etmeyen biçimler: “şehirdeydim” eram da olur fuī de. [kelimenin sırası, öbür biçim, etiketi]"""
    o = []
    for i, p in enumerate(par):
        w, (z, _, s) = W[p[1]], p[2].partition(".")
        if w["t"] == "f" and (w["id"] == "habeo" or w.get("s") == "sum") and z in ("impf", "perf") and "bulun" not in tr[0]:
            z2 = "perf" if z == "impf" else "impf"
            b = L.duz(w["f"][z2][T.SAHIS.index(s)])
            o.append([i, b[0].upper() + b[1:] if p[0][0].isupper() else b, f"{z2}.{s}"])
        # “kılıçsız” sine gladiō da olur sine gladiīs de
        elif w["t"] == "i" and i and par[i - 1][1] == "sine" and w["s"] != "zamir" and len(w["f"]) == 2 and re.search(r"s[ıiuü]z\b", tr[0]):
            s2 = "p" if p[2].endswith("s") else "s"
            o.append([i, L.duz(w["f"][s2][L.HAL.index("abl")]), f"abl.{s2}"])
    return o


def cumle(yer, s, dizin, bilinen):
    x = parcala(yer, s)
    if not x:
        return None
    la, tr, ip = x
    par = coz(yer, la, ip, dizin, bilinen)
    if any(not p[1] for p in par):
        return None
    for t in tr:
        if t.rstrip("”")[-1] not in ".!?…":
            hata(yer, f"Türkçe cümle noktasız: {t}")
    if len(set(tr)) != len(tr):
        hata(yer, f"aynı çeviri iki kez: {s}")
    c, k = kurallar(par)
    yerinde(par, c, tr)
    o = {"id": "c" + ozet(L.kisalt(la).lower())[:6], "y": la, "tr": tr, "p": par}
    if y := degisik(par, tr):
        o["ya"] = y
    if any(c):
        o["c"] = c
    if k:
        o["k"] = k
    return o


# ---------- not (küçük markdown) ----------

def satir(s):
    s = html.escape(s, quote=False)
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    return re.sub(r"\*(.+?)\*", lambda m: f'<i lang="{KOD}">' + re.sub(r"\[(.+?)\]", r"<b>\1</b>", m[1]) + "</i>", s)


def ekli(b):
    p = [html.escape(x) for x in b.split("|")]
    return p[0] if len(p) == 1 else p[0] + "".join(f"<u>{x}</u>" for x in p[1:-1]) + f"<b>{p[-1]}</b>"


def tr_ekli(b, taban):
    n = 0
    while n < min(len(b), len(taban)) and b[n] == taban[n]:
        n += 1
    return html.escape(b[:n]) + (f"<b>{html.escape(b[n:])}</b>" if b[n:] else "")


def tablo(yer, komut):
    tur, ad, *ek = komut.split()
    w = next((x for x in W.values() if x["l"] == ad), None)
    if not w:
        hata(yer, f"tablo: {ad} sözlükte yok")
        return ""
    if tur == "fiil":
        z = ek[0]
        r = "".join(f'<tr><th>{T.ZAMIR[s]}</th><td lang="{KOD}">{ekli(b)}</td><td>{tr_ekli(t, w["tr"][z][2])}</td></tr>'
                    for s, b, t in zip(T.SAHIS, w["f"][z], w["tr"][z]))
        return f'<div class="kay"><table class="cek">{r}</table></div>'
    if tur == "zamir":                     # {{zamir ego nōs}}: iki zamir yan yana
        iki = [w, *(next(x for x in W.values() if x["l"] == a) for a in ek)]
        r = ""
        for h in ("nom", "acc", "gen", "dat", "abl"):
            i, hc = L.HAL.index(h), ""
            for x in iki:
                k = next(iter(x["f"]))
                hc += f'<td><span lang="{KOD}">{ekli(x["f"][k][i])}</span><small>{html.escape(x["tr"][k][i])}</small></td>' if x["f"][k][i] else "<td></td>"
            r += f"<tr><th>{HAL_AD[h][0]}<small>{HAL_AD[h][1]}</small></th>{hc}</tr>"
        return f'<div class="kay"><table class="cek hal">{r}</table></div>'
    r = ""
    for h in ("nom", "acc", "gen", "dat", "abl", "voc"):
        i = L.HAL.index(h)
        hc = "".join(f'<td><span lang="{KOD}">{ekli(w["f"][s][i])}</span><small>{html.escape(w["tr"][s][i])}</small></td>' for s in "sp" if s in w["f"])
        r += f"<tr><th>{HAL_AD[h][0]}<small>{HAL_AD[h][1]}</small></th>{hc}</tr>"
    bas = "".join(f"<th>{a}</th>" for s, a in (("s", "tekil"), ("p", "çoğul")) if s in w["f"])
    return f'<div class="kay"><table class="cek hal"><tr><td></td>{bas}</tr>{r}</table></div>'


def not_html(yer, s):
    o = []
    for b in re.split(r"\n\s*\n", s.strip()):
        st = [x.strip() for x in b.split("\n")]
        if st[0].startswith("## "):
            o.append(f"<h3>{satir(st[0][3:])}</h3>")
            st = st[1:]
            if not st:
                continue
        if st[0].startswith("{{"):
            o.append(tablo(yer, st[0].strip("{} ")))
        elif st[0].startswith("- "):
            o.append("<ul>" + "".join(f"<li>{satir(x[2:])}</li>" for x in st) + "</ul>")
        elif st[0].startswith("|"):
            r = [[satir(c.strip()) for c in x.strip("|").split("|")] for x in st]
            o.append('<div class="kay"><table><tr>' + "".join(f"<th>{c}</th>" for c in r[0]) + "</tr>"
                     + "".join("<tr>" + "".join(f"<td>{c}</td>" for c in x) + "</tr>" for x in r[1:]) + "</table></div>")
        elif st[0].startswith("> "):
            o.append('<div class="orn">' + "".join(
                '<p><i lang="{}">{}</i><span>{}</span></p>'.format(KOD, *[satir(y) for y in x[2:].split(" = ")]) for x in st) + "</div>")
        elif st[0].startswith("! "):
            o.append(f'<p class="uy">{satir(" ".join(st)[2:])}</p>')
        else:
            o.append(f"<p>{satir(' '.join(st))}</p>")
    return "".join(o)


def soru(yer, d, noktalar):
    if len(d["y"]) != 4:
        hata(yer, f"5 şık olmalı: {d['s']}")
    sik = [str(d["d"])] + [str(x) for x in d["y"]]
    if len(set(sik)) != 5:
        hata(yer, f"aynı şık iki kez: {d['s']}")
    uz = sorted(len(x) for x in sik[1:])
    if len(sik[0]) > 14 and len(sik[0]) > 1.5 * uz[-1]:
        uyar(yer, f"doğru şık öbürlerinden belirgin uzun: {d['s']}")
    if d.get("n") and d["n"] not in noktalar:
        hata(yer, f"nokta yok: {d['n']}")
    o = {"id": "s" + ozet(d["s"])[:6], "s": satir(d["s"]), "x": sik}
    if d.get("a"):
        o["a"] = satir(d["a"])
    if d.get("n"):
        o["n"] = d["n"]
    return o


# ---------- kurs ----------
W = {}


def kurs(kod):
    global W, KOD
    W, KOD = {}, kod
    kl = ICERIK / kod
    k = oku(kl / "kurs.yaml")
    dosya = {}
    for p in sorted(kl.glob("[0-9]*.yaml")):
        u = oku(p)
        u["_ad"] = p.name
        dosya[u["no"]] = u
    zamanlar = list(dict.fromkeys(n["zaman"] for u in dosya.values() for n in u.get("noktalar", []) if n.get("tur") == "fiil"))
    dizin, sozluk, noktalar = {}, [], {}
    for no, u in sorted(dosya.items()):
        for d in u.get("kelimeler", []):
            try:
                w, dz = kelime(d, no, zamanlar)
            except (ValueError, KeyError, StopIteration) as e:
                hata(u["_ad"], f"kelime {d.get('k')}: {e}")
                continue
            if w["id"] in W:
                hata(u["_ad"], f"kimlik iki kez: {w['id']} (id: ver)")
            W[w["id"]] = w
            for b, es in dz.items():
                dizin.setdefault(b, []).extend((w["id"], e) for e in es)
        for n in u.get("noktalar", []):
            if n["id"] in noktalar:
                hata(u["_ad"], f"nokta iki kez: {n['id']}")
            noktalar[n["id"]] = n
    bilinen, unite_d, gorulen, kul = {i for i, w in W.items() if w.get("oz")}, {}, {}, {}
    for no, u in sorted(dosya.items()):
        yer = u["_ad"]
        kendi = [i for i, w in W.items() if w["u"] == no]
        o = {"id": f"{kod}{no:02d}", "no": no, "not": not_html(yer, u["not"]), "kaynak": u.get("kaynak", {}),
             "nokta": u.get("noktalar", []), "kelime": [W[i] for i in kendi], "cumle": [], "ders": []}
        ogretilen, kim = [], set()
        for d in u["dersler"]:
            y2 = f"{yer} · {d['ad']}"
            if d.get("id") in kim or d.get("id") is None:
                hata(y2, "dersin id'si yok ya da iki kez")
            kim.add(d.get("id"))
            for w in d.get("yeni", []):
                if w not in W or W[w]["u"] != no:
                    hata(y2, f"yeni kelime bu ünitede yok: {w}")
                    continue
                ogretilen.append(w)
                bilinen.add(w)
            dd = {"id": f"{o['id']}-{d['id']}", "ad": d["ad"], "alt": d.get("alt", ""), "yeni": d.get("yeni", []), "n": d.get("noktalar", []), "c": []}
            for n in dd["n"]:
                if n not in noktalar:
                    hata(y2, f"nokta yok: {n}")
            for s in d.get("cumleler", []):
                c = cumle(y2, s, dizin, bilinen)
                if not c:
                    continue
                if c["id"] in gorulen:
                    hata(y2, f"cümle iki kez: {c['y']} ({gorulen[c['id']]})")
                gorulen[c["id"]] = y2
                for p in c["p"]:
                    kul[p[1]] = kul.get(p[1], 0) + 1
                dd["c"].append(c["id"])
                o["cumle"].append(c)
            if d.get("sahis"):
                dd["sahis"] = d["sahis"]
            if d.get("sorular"):
                dd["soru"] = [soru(y2, s, noktalar) for s in d["sorular"]]
            if d.get("vurgular"):
                dd["vurgu"] = d["vurgular"]
            o["ders"].append(dd)
        for i in kendi:
            if i not in ogretilen and not W[i].get("oz"):
                hata(yer, f"kelime hiçbir derste öğretilmiyor: {W[i]['l']}")
            elif kul.get(i, 0) < 2 and not W[i].get("oz"):
                uyar(yer, f"“{W[i]['l']}” yalnız {kul.get(i, 0)} cümlede geçiyor")
        if u.get("metin"):
            m = u["metin"]
            y2 = f"{yer} · metin"
            o["metin"] = {"id": f"{o['id']}-m", "ad": m["ad"], "alt": m.get("alt", ""), "giris": satir(m.get("giris", "")), "son": satir(m.get("son", "")),
                          "cumle": [x for x in (cumle(y2, s, dizin, bilinen) for s in m["cumleler"]) if x],
                          "soru": [soru(y2, s, noktalar) for s in m.get("sorular", [])]}
        unite_d[no] = o
        sozluk += [{"id": w["id"], "l": w["l"], "a": w["a"], "u": no, **({"oz": 1} if w.get("oz") else {})} for w in o["kelime"]]
    out = {"kod": kod, "yol": k["yol"], "birim": k["birim"], "liste": k.get("liste", ""), "nokta": [], "kelime": sozluk, "bolum": []}
    dosyalar = {}
    for b in k["bolumler"]:
        bb = {"ad": b["ad"], "bas": b["baslangic"], "ac": b.get("aciklama", ""), "unite": []}
        for u in b["uniteler"]:
            x = {"no": u["no"], "ad": u["ad"]}
            for a in ("durak", "mil", "bilgi"):
                if a in u:
                    x[a] = u[a]
            d = unite_d.get(u["no"])
            if d:
                x["id"] = d["id"]
                x["ders"] = [{"id": e["id"], "ad": e["ad"], "alt": e["alt"]} for e in d["ders"]]
                if "metin" in d:
                    x["metin"] = {"id": d["metin"]["id"], "ad": d["metin"]["ad"], "alt": d["metin"]["alt"]}
                x["nk"], x["nc"] = sum(1 for w in d["kelime"] if not w.get("oz")), len(d["cumle"])
                j = json.dumps(d, ensure_ascii=False, separators=(",", ":"))
                dosyalar[f"{kod}/{d['id']}.json"] = j
                x["h"] = ozet(j)
                out["nokta"] += [{**n, "u": u["no"]} for n in d["nokta"]]
            elif u.get("cevik"):
                x["cevik"] = u["cevik"]
            bb["unite"].append(x)
        out["bolum"].append(bb)
    eksik = set(unite_d) - {u["no"] for b in k["bolumler"] for u in b["uniteler"]}
    if eksik:
        hata("kurs.yaml", f"ünite iskelette yok: {sorted(eksik)}")
    dosyalar[f"{kod}/kurs.json"] = json.dumps(out, ensure_ascii=False, separators=(",", ":"))
    say = {"unite": len(unite_d), "kelime": sum(1 for w in W.values() if not w.get("oz")), "cumle": len(gorulen),
           "soru": sum(len(d.get("soru", [])) for u in unite_d.values() for d in u["ders"]), "metin": sum("metin" in u for u in unite_d.values())}
    return dosyalar, say


def denetlenmemis():
    """Denetimden (denetim/<kod>.json) geçmemiş ya da geçtikten sonra değişmiş kelime, cümle ve yazılar."""
    o = []
    for p in sorted(VERI.glob("*/[a-z][a-z][0-9]*.json")):
        d = KOK / "denetim" / f"{p.parent.name}.json"
        d = json.loads(d.read_text()) if d.exists() else {"kelime": {}, "cumle": {}, "yazi": {}}
        u = json.loads(p.read_text())
        o += [f"{u['no']}. ünite · not ve sorular"] * (d["yazi"].get(p.stem) != ozet_yazi(u))
        o += [f"{u['no']}. ünite · {w['l']}" for w in u["kelime"] if d["kelime"].get(w["id"], {}).get("z") != ozet_kelime(w)]
        o += [f"{u['no']}. ünite · {c['y']}" for c in [*u["cumle"], *u.get("metin", {}).get("cumle", [])] if ozet_cumle(c) not in d["cumle"]]
        if u["no"] == 1 and d["yazi"].get("kurs") != ozet_yazi(json.loads((p.parent / "kurs.json").read_text())):
            o.append("kurs.yaml · duraklar")
    return o


def icerik(yaz=True):
    diller = oku(ICERIK / "diller.yaml")
    tum = {}
    for d in diller:
        if d["durum"] != "acik":
            continue
        f, say = kurs(d["kod"])
        tum.update(f)
        d["say"], d["h"] = say, ozet(f[f"{d['kod']}/kurs.json"])
        print(f"{d['ad']}: " + ", ".join(f"{v} {k}" for k, v in say.items()))
    tum["dizin.json"] = json.dumps({"v": 1, "diller": diller}, ensure_ascii=False, separators=(",", ":"))
    for u in UYARI:
        print("  uyarı ·", u)
    if HATA:
        print(f"\n{len(HATA)} hata, hiçbir şey yazılmadı:")
        for h in HATA:
            print("  hata ·", h)
        sys.exit(1)
    if yaz:
        for a, j in tum.items():
            p = VERI / a
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(j)
        for p in VERI.rglob("*.json"):
            if str(p.relative_to(VERI)) not in tum:
                p.unlink()
        print(f"veri/: {len(tum)} dosya, {sum(len(j.encode()) for j in tum.values()) // 1024} KB")
        if x := denetlenmemis():
            print(f"DENETLENMEDİ: {len(x)} parça ({'; '.join(x[:4])}{' …' if len(x) > 4 else ''}). Sırada: arac/dogrula.py")


# ---------- kabuk damgası ----------
KABUK = ["index.html", "stil.css", "manifest.webmanifest"]


def damga():
    """sw.js'e kabuk dosyalarının listesini ve ortak özetini yazar. Özet değişince cihazdaki kabuk topluca yenilenir."""
    f = sorted([*KABUK, *(str(p.relative_to(KOK)) for d, u in (("js", "*.js"), ("yazi", "*.woff2"), ("simge", "*.png")) for p in (KOK / d).rglob(u))])
    h = hashlib.sha1()
    for p in f:
        h.update(p.encode() + (KOK / p).read_bytes())
    s = KOK / "sw.js"
    t = re.sub(r'const SURUM = "[^"]*"', f'const SURUM = "{h.hexdigest()[:10]}"', s.read_text())
    t = re.sub(r"const KABUK = \[.*?\];", "const KABUK = " + json.dumps(["./", *[x for x in f if x != "index.html"]]) + ";", t, flags=re.S)
    s.write_text(t)
    print(f"damga: {h.hexdigest()[:10]} ({len(f)} dosya)")


def sayfa(klasor):
    """claude.ai'deki kopya: aynı dosyalar, yalnız manifest ve çevrimdışı işçisi yok (orada ikisi de çalışmaz)."""
    if x := denetlenmemis():
        sys.exit(f"Latincesi denetlenmemiş {len(x)} parça var, sayfa hazırlanmadı: {'; '.join(x[:6])}. Önce arac/dogrula.py")
    h = Path(klasor)
    if h.exists() and any(h.iterdir()):
        sys.exit(f"{h} boş değil")
    for d, u in ((".", "stil.css"), ("js", "*.js"), ("veri", "*.json"), ("yazi", "*.woff2"), ("yazi", "OFL.txt"), ("simge", "64.png"), ("simge", "192.png")):
        for p in (KOK.glob(u) if d == "." else (KOK / d).rglob(u)):
            y = h / p.relative_to(KOK)
            y.parent.mkdir(parents=True, exist_ok=True)
            y.write_bytes(p.read_bytes())
    t = (KOK / "index.html").read_text()
    (h / "index.html").write_text(re.sub(r'<link rel="manifest"[^>]*>\n', "", t))
    f = sorted(str(p.relative_to(h)) for p in h.rglob("*") if p.is_file())
    print(f"{len(f)} dosya, {sum((h / x).stat().st_size for x in f) // 1024} KB")


if __name__ == "__main__":
    is_ = sys.argv[1] if len(sys.argv) > 1 else ""
    if is_ == "sayfa":
        sayfa(sys.argv[2])
        sys.exit()
    if is_ != "damga":
        L._sina()
        T._sina()
        icerik(is_ != "denetle")
    if is_ != "denetle" and (KOK / "sw.js").exists():
        damga()
