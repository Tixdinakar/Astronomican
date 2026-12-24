"""Türkçe çekim: Latince biçimlerin karşılığını kurar ('cantābāmus' -> 'şarkı söylüyorduk', 'puellam' -> 'kızı').

Bütün diller Türkçeden öğrenildiği için dilden bağımsızdır; Rusça ve İtalyancada da aynısı kullanılır.
"""

INCE, KALIN = "eiöü", "aıou"
UNLU = INCE + KALIN
SERT = "fstkçşhp"
SAHIS = ["1s", "2s", "3s", "1p", "2p", "3p"]
ZAMIR = {"1s": "ben", "2s": "sen", "3s": "o", "1p": "biz", "2p": "siz", "3p": "onlar"}
# t'si yumuşayan fiiller. "etmek"le birleşenler tek tek yazılır: seyrediyor, ama öğretiyor, iletiyor, üretiyor (-t eki yumuşamaz)
YUMUSAR_FIIL = {"et", "git", "tat", "güt", "dit", "seyret", "affet", "hisset", "kaybet", "reddet", "zannet", "hallet", "emret", "sabret",
                "keşfet", "bahset", "kastet", "zikret", "küfret", "devret", "terk et", "fethet", "mahvet", "farzet", "hükmet", "kahret", "vadet", "naklet"}
# İki heceli ama son ünsüzü yumuşamayan ya da hece düşen isimler: {kök: ünlüyle başlayan ekten önceki gövde}
GOVDE = {"su": "suy", "oğul": "oğl", "şehir": "şehr", "burun": "burn", "ağız": "ağz", "boyun": "boyn", "beyin": "beyn",
         "nehir": "nehr", "şiir": "şiir", "zafer": "zafer", "millet": "millet", "devlet": "devlet", "hayat": "hayat",
         "cumhuriyet": "cumhuriyet", "adalet": "adalet", "hak": "hakk", "at": "at", "ok": "ok", "et": "et", "ot": "ot",
         "yurt": "yurd", "dert": "derd", "kurt": "kurd", "gök": "göğ", "çok": "çoğ", "renk": "reng"}


# Latince edat -> Türkçede hangi ek: in silvā ormanda, cum fīliā kızıyla, ad oppidum şehre, ex oppidō şehirden
HAL_EDAT = {"in": "loc", "cum": "ile", "ad": "dat", "ex": "den", "sine": "siz"}


def son_unlu(s):
    for c in reversed(s.lower()):
        if c in UNLU:
            return c
    return "e"


def iki(s, ince="e", kalin="a"):
    return ince if son_unlu(s) in INCE else kalin


def dort(s):
    return {"a": "ı", "ı": "ı", "e": "i", "i": "i", "o": "u", "u": "u", "ö": "ü", "ü": "ü"}[son_unlu(s)]


def bol(mastar):
    """'şarkı söylemek' -> ('şarkı ', 'söyle')"""
    on, _, son = mastar.rpartition(" ")
    if not son.endswith(("mek", "mak")):
        raise ValueError(f"mastar değil: {mastar}")
    return (on + " " if on else ""), son[:-3]


def _yor(g, olumsuz):
    if olumsuz:
        return g + "m" + dort(g) + "yor"
    if g in ("de", "ye"):
        return g[0] + "iyor"
    if g[-1] in "ae":
        k = g[:-1]
        return k + dort(k) + "yor" if any(c in UNLU for c in k) else k + "iyor"
    if g[-1] in UNLU:
        return g + "yor"
    if g in YUMUSAR_FIIL:
        g = g[:-1] + "d"
    return g + dort(g) + "yor"


def fiil(mastar, zaman, sahis, olumsuz=False, duz=False):
    if mastar == "sahip olmak" and not duz:
        return sahip(zaman, sahis, olumsuz)
    on, g = bol(mastar)
    i = SAHIS.index(sahis)
    if zaman == "praes":
        b = _yor(g, olumsuz) + ["um", "sun", "", "uz", "sunuz", "lar"][i]
    elif zaman == "impf":
        b = _yor(g, olumsuz)
        b = b + "lardı" if i == 5 else b + "du" + ["m", "n", "", "k", "nuz"][i]
    elif zaman == "fut":
        if olumsuz:
            h = g + "m" + iki(g) + "y"
        elif g in ("de", "ye"):
            h = g[0] + "iy"
        elif g[-1] in UNLU:
            h = g + "y"
        else:
            h = (g[:-1] + "d") if g in YUMUSAR_FIIL else g
        a = iki(h)
        y = {"e": "i", "a": "ı"}[a]
        b = h + a + "c" + a + [f"ğ{y}m", f"ks{y}n", "k", f"ğ{y}z", f"ks{y}n{y}z", f"kl{a}r"][i]
    elif zaman == "perf":
        h = g + ("m" + iki(g) if olumsuz else "")
        u = dort(h)
        b = h + ("t" if h[-1] in SERT else "d") + u + ["m", "n", "", "k", f"n{u}z", "l" + iki(h) + "r"][i]
    elif zaman == "plup":
        h = g + ("m" + iki(g) if olumsuz else "")
        u = dort(h)
        m = h + "m" + u + "ş"
        b = m + "l" + iki(m) + "rd" + dort("a" if iki(m) == "a" else "e") if i == 5 else m + "t" + u + ["m", "n", "", "k", f"n{u}z"][i]
    elif zaman == "futp":
        h = g + ("m" + iki(g) if olumsuz else "")
        b = h + "m" + dort(h) + "ş " + ["olacağım", "olacaksın", "olacak", "olacağız", "olacaksınız", "olacaklar"][i]
    else:
        raise ValueError(zaman)
    return on + b


# sum, esse: şimdiki zamanda Türkçesi yalnız ektir. fuī "bulundum"dur, "oldum" (değişip olmak) değil.
def siz(ad):
    """kılıç -> kılıçsız, sen -> sensiz, su -> susuz"""
    return ad + "s" + dort(ad) + "z"


def olmak(zaman, sahis):
    i = SAHIS.index(sahis)
    if zaman == "praes":
        return ["-im", "-sin", "-dir", "-iz", "-siniz", "-dirler"][i]
    if zaman == "impf":
        return ["idim", "idin", "idi", "idik", "idiniz", "idiler"][i]
    return fiil("olmak" if zaman == "fut" else "bulunmak", zaman, sahis)


def sahip(zaman, sahis, olumsuz=False):
    """habeō: 'sahibim, sahiptim, sahip olacağım'. Cümlede çoğu zaman 'var' diye çevrilir."""
    i = SAHIS.index(sahis)
    if zaman == "praes":
        return "sahip değil" + ["im", "sin", "", "iz", "siniz", "ler"][i] if olumsuz else ["sahibim", "sahipsin", "sahip", "sahibiz", "sahipsiniz", "sahipler"][i]
    if zaman == "impf":
        return ("sahip değildi" if olumsuz else "sahipti") + ["m", "n", "", "k", "niz", "ler"][i]
    return fiil("sahip olmak", zaman, sahis, olumsuz, True)


# şahıs zamirleri: nom gen dat acc, ile, -den
ZAMIRLER = {
    # genetivus ayraç içinde: meī sahiplik bildirmez, “benim atım” için meus denir
    "ego": ["ben", "(benim)", "bana", "beni", "benimle", "benden"], "tū": ["sen", "(senin)", "sana", "seni", "seninle", "senden"],
    "nōs": ["biz", "(bizim)", "bize", "bizi", "bizimle", "bizden"], "vōs": ["siz", "(sizin)", "size", "sizi", "sizinle", "sizden"],
    "sē": [None, "(kendinin)", "kendine", "kendini", "kendiyle", "kendinden"],
}


def zamir(l):
    z = ZAMIRLER[l]
    return [*z[:4], f"{z[4]} / {z[5]}"]


def isim(ad, hal, sayi="s", govde=None):
    """hal: nom gen dat acc abl voc. Latince ablativus 'kızla / kızdan' diye çift gösterilir."""
    if ad.split()[-1] != ad:                       # 'demir mızrak' gibi: yalnız son kelime çekilir
        on, _, son = ad.rpartition(" ")
        return on + " " + isim(son, hal, sayi, govde)
    k = ad + "l" + iki(ad) + "r" if sayi == "p" else ad
    if sayi == "p" or k[-1] in UNLU and k not in GOVDE:
        g = k
    elif govde or k.lower() in GOVDE:
        g = govde or GOVDE[k.lower()]
    elif k[-1] in "pçtk" and sum(c in UNLU for c in k) > 1:
        g = k[:-1] + {"p": "b", "ç": "c", "t": "d", "k": "ğ"}[k[-1]]
    else:
        g = k
    unlu = g[-1] in UNLU
    d, a = dort(k), iki(k)
    if hal == "nom":
        return k
    if hal == "voc":
        return "ey " + k
    if hal == "acc":
        return g + ("y" if unlu else "") + d
    if hal == "gen":
        return g + ("n" if unlu else "") + d + "n"
    if hal == "dat":
        return g + ("y" if unlu else "") + a
    if hal == "abl":
        ile = k + ("y" if k[-1] in UNLU else "") + "l" + a
        return ile + " / " + k + ("t" if k[-1] in SERT else "d") + a + "n"
    raise ValueError(hal)


def _sina():
    F = lambda m, z: [fiil(m, z, s) for s in SAHIS]
    assert F("şarkı söylemek", "praes") == ["şarkı söylüyorum", "şarkı söylüyorsun", "şarkı söylüyor", "şarkı söylüyoruz", "şarkı söylüyorsunuz", "şarkı söylüyorlar"]
    assert F("dans etmek", "praes")[3] == "dans ediyoruz" and F("dans etmek", "perf")[0] == "dans ettim" and F("dans etmek", "fut")[0] == "dans edeceğim"
    assert F("çağırmak", "impf") == ["çağırıyordum", "çağırıyordun", "çağırıyordu", "çağırıyorduk", "çağırıyordunuz", "çağırıyorlardı"]
    assert F("övmek", "fut") == ["öveceğim", "öveceksin", "övecek", "öveceğiz", "öveceksiniz", "övecekler"]
    assert F("sormak", "perf") == ["sordum", "sordun", "sordu", "sorduk", "sordunuz", "sordular"]
    assert F("yaralamak", "praes")[2] == "yaralıyor" and F("yaralamak", "fut")[5] == "yaralayacaklar" and F("yaralamak", "perf")[4] == "yaraladınız"
    assert F("uçmak", "perf")[2] == "uçtu" and F("uçmak", "plup") == ["uçmuştum", "uçmuştun", "uçmuştu", "uçmuştuk", "uçmuştunuz", "uçmuşlardı"]
    assert F("söylemek", "plup")[5] == "söylemişlerdi" and F("savaşmak", "futp")[3] == "savaşmış olacağız"
    assert fiil("söylemek", "praes", "1s", True) == "söylemiyorum" and fiil("sormak", "praes", "3s", True) == "sormuyor"
    assert fiil("savaşmak", "fut", "1p", True) == "savaşmayacağız" and fiil("övmek", "perf", "3p", True) == "övmediler"
    assert fiil("demek", "praes", "3s") == "diyor" and fiil("yemek", "fut", "3s") == "yiyecek"
    assert fiil("okumak", "praes", "1s") == "okuyorum" and fiil("beklemek", "praes", "1s") == "bekliyorum" and fiil("yürümek", "perf", "3s") == "yürüdü"
    assert F("seyretmek", "praes")[2] == "seyrediyor" and F("seyretmek", "fut")[0] == "seyredeceğim" and F("seyretmek", "perf")[0] == "seyrettim"
    assert F("öğretmek", "praes")[2] == "öğretiyor" and F("öğretmek", "fut")[0] == "öğreteceğim"
    assert F("sahip olmak", "praes") == ["sahibim", "sahipsin", "sahip", "sahibiz", "sahipsiniz", "sahipler"] and F("sahip olmak", "impf")[3] == "sahiptik"
    assert F("sahip olmak", "fut")[0] == "sahip olacağım" and F("sahip olmak", "perf")[2] == "sahip oldu" and fiil("sahip olmak", "praes", "1p", True) == "sahip değiliz"
    assert [olmak(z, "1p") for z in ("praes", "impf", "fut", "perf", "plup", "futp")] == ["-iz", "idik", "olacağız", "bulunduk", "bulunmuştuk", "bulunmuş olacağız"]
    assert F("gülmek", "perf")[2] == "güldü" and F("susmak", "impf")[0] == "susuyordum" and F("korkmak", "perf")[2] == "korktu" and F("cevap vermek", "fut")[0] == "cevap vereceğim"
    I = lambda a, s="s": [isim(a, h, s) for h in ("nom", "gen", "dat", "acc", "abl")]
    assert I("kız") == ["kız", "kızın", "kıza", "kızı", "kızla / kızdan"]
    assert I("kraliçe") == ["kraliçe", "kraliçenin", "kraliçeye", "kraliçeyi", "kraliçeyle / kraliçeden"]
    assert I("mızrak") == ["mızrak", "mızrağın", "mızrağa", "mızrağı", "mızrakla / mızraktan"]
    assert I("ok") == ["ok", "okun", "oka", "oku", "okla / oktan"] and I("mektup")[3] == "mektubu"
    assert I("su") == ["su", "suyun", "suya", "suyu", "suyla / sudan"]
    assert I("şehir") == ["şehir", "şehrin", "şehre", "şehri", "şehirle / şehirden"] and I("şehir", "p")[3] == "şehirleri"
    assert I("oğul")[:4] == ["oğul", "oğlun", "oğla", "oğlu"] and I("oğul", "p")[2] == "oğullara" and I("kılıç")[3] == "kılıcı" and I("at")[1] == "atın" and I("bıçak")[2] == "bıçağa"
    assert I("orman", "p") == ["ormanlar", "ormanların", "ormanlara", "ormanları", "ormanlarla / ormanlardan"]


if __name__ == "__main__":
    _sina()
    print("turkce.py: ekler doğru")
