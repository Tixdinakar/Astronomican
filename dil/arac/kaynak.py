#!/usr/bin/env python3
"""dogrula.py'nin kaynaklarını indirir: python3 arac/kaynak.py <klasör>   (~500 MB, bir dakika; var olanı yeniden indirmez)

Hepsi serbest erişimli araştırma verisidir; depoya konmaz. Buğra'nın Familia Romana PDF'i elindeyse metnini
<klasör>/fr.txt olarak bırak: cümlelerin kitapta geçmediğine de bakılır (kitap telifli, depoya ve sayfaya girmez).
"""
import glob
import html
import json
import re
import subprocess
import sys
import urllib.request
from pathlib import Path

HAM = "https://raw.githubusercontent.com/"
GIT = "https://github.com/"


def indir(u, y):
    if not y.exists():
        print("  ", y.name)
        y.parent.mkdir(parents=True, exist_ok=True)
        urllib.request.urlretrieve(u, y)


def depo(ad, y):
    if not y.exists():
        print("  ", y.name)
        subprocess.run(["git", "clone", "--quiet", "--depth", "1", GIT + ad + ".git", str(y)], check=True)


def degistir(y, ciftler):
    s = y.read_text(encoding="utf-8")
    for a, b in ciftler:
        if b not in s:
            assert a in s, f"{y.name}: düzeltilecek satır bulunamadı: {a}"
            s = s.replace(a, b)
    y.write_text(s, encoding="utf-8")


def gramer(k):
    """Allen ve Greenough'un Latince grameri (1903, telifi bitmiş), düz metin. Notlardaki kural anlatımları elle bununla karşılaştırılır."""
    if (k / "ag.txt").exists():
        return
    y, git, o = k / "ag", lambda *a: subprocess.run(["git", *a], check=True), []
    if not y.exists():                                    # depo resimlerle 140 MB; yalnız sayfalar iner
        print("  ", y.name)
        git("clone", "--quiet", "--depth", "1", "--filter=blob:none", "--no-checkout", GIT + "alpheios-project/grammar-allen-greenough.git", str(y))
        git("-C", str(y), "sparse-checkout", "set", "--no-cone", "/*.htm")
        git("-C", str(y), "checkout", "--quiet")
    for f in sorted(y.glob("*.htm")):
        s = re.sub(r"(?is)<(script|style).*?</\1>", "", f.read_text(encoding="utf-8", errors="replace"))
        s = re.sub(r"(?i)</t[dh]>", " | ", re.sub(r"(?i)<(br|/p|/tr|/li|/h\d|/div)[^>]*>", "\n", s))
        s = re.sub(r"[ \t\xa0]+", " ", html.unescape(re.sub(r"<[^>]+>", "", s)))
        o.append(f"##### {f.name}\n" + re.sub(r"\n\s*\n+", "\n", s))
    (k / "ag.txt").write_text("\n".join(o), encoding="utf-8")


def main(k):
    k.mkdir(parents=True, exist_ok=True)
    subprocess.run([sys.executable, "-m", "pip", "install", "--quiet", "--break-system-packages", "ufal.udpipe", "pyyaml"], check=True)
    # Collatinus: yeni Python'a uyarlama ve uzunluk işaretlerini düşüren iki hata
    if not (k / "pyc").exists():
        subprocess.run([sys.executable, "-m", "pip", "install", "--quiet", "--target", str(k / "pyc"), "pycollatinus==0.1.6"], check=True)
    c = k / "pyc/pycollatinus"
    degistir(c / "util.py", [("from collections import OrderedDict, Callable", "from collections import OrderedDict\nfrom collections.abc import Callable")])
    degistir(c / "ch.py", [(f'"{a}"), "\\1{b}")', f'"{a}"), "\\\\1{b}")') for a, b in (("([^āăō])e", "ē̆"), ("([^āēq])u", "ū̆"), ("([^ā])y", "ȳ̆"))])
    degistir(c / "parser.py", [("            grq = grd\n", '            grq = lg[0].rstrip("0123456789")\n')])
    indir(HAM + "PerseusDL/lexica/master/CTS_XML_TEI/perseus/pdllex/lat/ls/lat.ls.perseus-eng2.xml", k / "ls.xml")
    for a in ("proiel", "perseus", "ittb"):
        indir(HAM + f"jwijffels/udpipe.models.ud.2.5/master/inst/udpipe-ud-2.5-191206/latin-{a}-ud-2.5-191206.udpipe", k / "udm" / f"latin-{a}.udpipe")
    for a in ("PROIEL", "Perseus", "ITTB", "LLCT", "UDante", "CIRCSE"):
        depo(f"UniversalDependencies/UD_Latin-{a}", k / f"UD_Latin-{a}")
    depo("PerseusDL/canonical-latinLit", k / "pl")
    if not (k / "metin.json").exists():
        o = {}
        for f in sorted(glob.glob(str(k / "pl/data/**/*-lat*.xml"), recursive=True)):
            t = Path(f).read_text(encoding="utf-8", errors="replace")
            b = t.find("<body")
            t = t[b:] if b > 0 else t
            t = re.sub(r"<(note|head|bibl|speaker|label|orig|sic|del)\b[^>]*>.*?</\1>", " ", t, flags=re.S)
            t = re.sub(r"<(l|p|div|lb|milestone|said|sp)\b[^>]*>", " ", t)
            o[Path(f).name.replace(".perseus", "").replace(".xml", "")] = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", t)))
        (k / "metin.json").write_text(json.dumps(o, ensure_ascii=False))
        print(f"   metin.json: {len(o)} eser, {sum(len(x.split()) for x in o.values())} kelime")
    gramer(k)
    print(f"hazır. Denetim: KAYNAK={k} python3 arac/dogrula.py")


if __name__ == "__main__":
    main(Path(sys.argv[1]).resolve())
