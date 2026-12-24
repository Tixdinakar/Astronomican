# Dil: bakım notları (Claude için)

Buğra'nın dil öğrenme uygulaması (24 Ara 2026, "MedLock/Duolingo vari bir sistem"). İlk dil Latince; sonra Rusça (2027 yazı) ve İtalyanca (2028 yazı). İngilizce için şimdilik ders planı yok. Uzun vadeli plan Claude belgesinde: "Dil Planı 2026–2029".
Ad geçici ("Dil"); Buğra seçince `index.html`, `manifest.webmanifest`, `js/ana.js` › `.marka` değişir. Kayıt yerlerinin adı (`dil`) değişmez.

Cihazlar: Android telefon ve tablet, PC (Chrome tabanlı). Arayüz dili Türkçe, sen diliyle, kısa.

## Kesin kurallar
- Depo herkese açık. Anahtar, şifre, kişisel kayıt, başkasının metni **girmez**. Senkron anahtarı yalnız kullanıcının cihazında durur.
- **Latincenin doğruluğu Claude'un işidir, Buğra'nın değil** (24 Ara, Buğra: "ben dili bilmeden yanlışı nasıl bilicem"). Her kelime ve cümle `dogrula.py`den temiz çıkmadan yayımlanmaz; ondan Latince hatası bulması istenmez, uygulama da istemez ("Benimki de doğru" yalnız Türkçe çeviride çıkar). Ayrıntı: "Doğruluk denetimi".
- **İçerik özgündür.** Perek'in grameri ve Çevik'in videoları yalnız **konu sırası** için örnek alınır; cümle, örnek, açıklama ve tablo onlardan (Familia Romana, Duolingo vb. dahil) kopyalanmaz. Antik metinler serbest, modern baskıların notları ve çevirileri değil.
- **Kimlikler kalıcıdır**, ilerleme onlara bağlı: ders `la02-3` (ünite no + dersin `id`'si), kelime (`slug` ya da `id:`), gramer noktası (`f1-praes`), metin `la05-m`. Araya ders girerse `id: 2b` gibi yeni kimlik; var olan yeniden numaralanmaz. Silinen kimlik başka şeye verilmez.
- Aynı adreste (tixdinakar.github.io) MedLock ve atlas da var: yalnız `dil-` önbelleklerine, IndexedDB `dil`'e ve `dil.` anahtarlarına yazılır. (Tek okuma: Ayarlar'da anahtar kutusu boş bırakılıp "Senkronu aç"a basılırsa MedLock'un senkron anahtarı `ml.st` okunur.) MedLock'a ve atlasa dokunma; ortak kurallar bir üst klasörde `UYUM.md`.
- Her değişiklikten sonra denetimler (aşağıda), sonra commit.

## Yapı
```
icerik/            elle yazılan kaynak (YAML)
  diller.yaml        diller: acik | plan | bekler
  la/kurs.yaml       iskelet: bölümler, üniteler, duraklar; dosyası olmayan ünite yolda "Sırada bekleyenler"de görünür
  la/NN-ad.yaml      ünite: kaynak, noktalar, not, kelimeler, dersler, metin
veri/              derlenmiş JSON (elle düzenlenmez)
denetim/           doğruluk denetimi: la.json (temiz çıkanlar, betik yazar), la-elle.yaml (gerekçeli istisnalar),
                   anlam.tsv (Türkçe anlam = sözlükteki İngilizcesi), familia-romana.tsv (kitabın dizinindeki yazım ve yer)
arac/              kur.py (derleyici), latince.py (çekim), turkce.py (Türkçe karşılıkların çekimi),
                   dogrula.py (doğruluk denetimi), kaynak.py (onun kaynaklarını indirir),
                   birim.mjs, dene.mjs (denemeler), simge.mjs (uygulama simgeleri)
js/cekirdek/       saf işlevler (ekran, ağ, kayıt bilmez; node'da denenir): tekrar (FSRS-6), metin (cevap denetimi),
                   latince (hece, vurgu, okunuş), alistirma (soru üreteci), oturum (ders, tekrar, sınav kurucu),
                   profil (birleştirme), puan (seri, puan), turkce (ekler), diller (dile özel ayarlar)
js/                ana (açılış, sekmeler), yon (gezinme, geri tuşu), depo (kayıt), senkron, ses, kurs (içerik yükleme),
                   durum (yoldaki adımlar), aciklama ("neden" metinleri), tas (yol döşemesi), yardim (arayüz araçları)
js/ekran/          yol, ders (soru ekranı + sonuç), not, okuma, tekrar, sozluk, ben (ilerleme + ayarlar), dil (dil seçimi),
                   denetim ("nasıl denetleniyor?" penceresi; dogrula.py değişirse oradaki sözler de)
```
Çatı ya da paket yok; ES modülleri olduğu gibi çalışır.

## Komutlar
```
python3 arac/kur.py            # içerik + kabuk damgası (sw.js › SURUM ve dosya listesi). Hata varsa hiçbir şey yazmaz
python3 arac/kaynak.py /home/claude/kaynak                        # denetimin kaynakları (oturum başına bir kez, ~1 dk)
KAYNAK=/home/claude/kaynak python3 arac/dogrula.py [-v]           # doğruluk denetimi (~20 sn); içerik değişince kur.py'den sonra
KAYNAK=/home/claude/kaynak python3 arac/dogrula.py sina           # denetimi dener: bilerek hata koyup kaçını yakaladığını sayar
python3 arac/kur.py denetle    # yalnız içerik denetimi
python3 arac/kur.py damga      # yalnız js/css/html değiştiyse
python3 arac/kur.py sayfa <boş klasör>     # claude.ai kopyasının dosyaları (denetlenmemiş içerik varsa hazırlamaz)
node arac/birim.mjs            # ~15 deneme; npm i ts-fsrs varsa (TSFSRS=<yol>) zamanlayıcıyı onunla karşılaştırır
PW=<playwright/index.js> CHROME=/usr/bin/google-chrome node arac/dene.mjs [foto klasörü] [senaryo]
```
`dene.mjs` uygulamayı gerçek tarayıcıda baştan sona kullanır (~5 dk): bütün dersler ve sınavlar, yanlış cevaplar, okuma, tekrar, geri tuşu, internetsiz, iki cihaz senkronu (taklit gist ve taklit claude.ai), ses, beş ekran boyutu, koyu tema. Sonda "sorun yok" yazmalı. Yeni soru türü eklersen `cevapla()`ya da ekle.

## Ünite yazmak
Bir ünite = bir gramer konusu; Perek'in sırası, `kurs.yaml`'da. Önce o konuda ne öğretileceğini, sonra kelimeleri, sonra cümleleri yaz. Örnek kalıp: `icerik/la/05-birinci-cekim-isimler.yaml`.

```yaml
no: 6
kaynak: {perek: "konu adı", cevik: [{no: 6, ad: ..., url: ...}], familia: "15. bölüm (şahıs ekleri)"}
noktalar:                         # tekrar listesinde kelimelerden ayrı izlenen gramer konuları
  - {id: f2-praes, ad: "İkinci çekim, praesens", tur: fiil, sinif: "2", zaman: praes}
  - {id: i2-nom, ad: "...", tur: isim, sinif: "2", cins: mf, hal: [nom]}      # cins isteğe bağlı: m, f, n harfleri
not: |                            # ünite notu, küçük markdown: ## başlık · - liste · | tablo | · > LA = TR · ! uyarı
  *latince [vurgulu ek]* · **kalın** · {{fiil moneō praes}} · {{isim dominus}} · {{zamir ego tū}}
kelimeler:
  - {k: "moneō, monēre, monuī, monitum", a: [uyarmak], iz: "tanıdık kelime"}
  - {k: "dominus, dominī", c: m, a: [efendi]}     # c: m|f|n; ty: çekilecek Türkçe taban; ozel: true (öğretilmeyen özel ad)
  - {k: in, t: e, a: [...], y: abl}               # t: z zarf, b bağlaç, e edat (y: istediği hâl), s sıfat
  - {k: "timeō, ...", a: [korkmak], yh: abl}      # yh: Latincedeki -i hâli Türkçede hangisi (abl: ormandan korkuyor, dat: kızlara ders veriyor)
  - {k: hīc, t: z, y: yer, a: [burada]}           # y: yer "burada·yım" gibi ek alabilen zarf (mēcum da) · y: sonra önceki kelimeden ayrılmaz (quoque)
  - {k: ego, t: i, a: [ben]}                      # zamirler latince.ZAMIR tablosundan; yalnız çoğulu olan: "arma, armōrum"
dersler:
  - id: 1
    ad: "Kısa ad"
    alt: "tek satır açıklama"
    yeni: [moneo, ...]            # en çok 4 kelime
    noktalar: [f2-praes]
    sahis: [1s, 2s, 3s]           # isteğe bağlı: çekim soruları bu kişilerden
    cumleler:                     # 6–8 cümle, kolaydan zora
      - "Rēgīna puellam monet. = Kraliçe kızı uyarıyor. | Kraliçe kızı uyarır."
      - "Puellae cantant. = Kızlar şarkı söylüyor. {puellae=nom.p}"     # aynı yazılan biçim belirsizse etiketi yaz
metin: {ad, alt, giris, cumleler, sorular: [{s, d, y: [4 yanlış]}], son}
```
Hazır soru (okunuş gibi, cümleden üretilemeyen): `sorular: [{n: nokta, s: soru, d: doğru, y: [4 yanlış], a: neden}]`; vurgu dersi: `vurgular: [{k: puella, a: kız}]`.

Seslenme virgülle ayrılır (*Amīce, semper rogās*); cevapta yeri serbesttir. sum ve habeō'nun imperfectum'u ile perfectum'u Türkçede aynı yazılıyorsa (“şehirdeydim”) öbür biçim de kendiliğinden doğru sayılır (`ya`); “bulundum” diye çevrilmişse sayılmaz. Bir kelimenin cümledeki karşılığı tablodakinden ayrılıyorsa (silvam timet: ormandan) derleyici beşinci göze yazar.

Derleyicinin tuttukları: sözlükte olmayan ya da o derste henüz öğretilmemiş kelime, yanlış uzunluk işareti, belirsiz biçim, iki kez yazılmış cümle, hiçbir derste öğretilmeyen kelime, 5 şık olmaması. Uyarı: ikiden az cümlede geçen kelime, öbürlerinden belirgin uzun doğru şık.

Yazarken:
- Çekim tabloları, boşluk doldurma, şıklar ve Türkçe karşılıklar kendiliğinden üretilir; ünitede yalnız kelime ve cümle yazılır. Yeni kelimeyle birlikte `denetim/anlam.tsv`ye Türkçe = İngilizce anlamı, kitabın dizininde varsa `familia-romana.tsv`ye yazımı eklenir. `latince.py` dört çekimi, -iō'luları, sum'u, edilgeni, beş isim çekimini ve sıfatları üretir; kip ve sıfat-fiil yok (Perek'in II. bölümü).
- Türkçesi doğal olsun; geçerli öteki çevirileri `|` ile ekle (geniş zaman, "hep/her zaman", -ler'li yüklem). İlki ekranda gösterilen.
- Ekranda gösterilen (ilk) çeviriden Latinceye tek yolla dönülebilsin: Latincedeki çoğul Türkçede de çoğul (*cultrōs* bıçaklar).
- Cümle bir şey söylesin; saçma örnek yok. Konular Roma'dan, mitolojiden, günlük hayattan. Yeni kelime sonraki derslerde de geçsin.
- Not ne yüzeysel ne boğucu: kural, tek tablo, Türkçeyle karşılaştırma, bir uyarı. Birkaç ekranı geçmesin. Tıpta geçen kelimelerde `iz` ile tıp bağlantısı ver (Buğra tıp öğrencisi).
- Şıklarda doğru cevap uzunluğuyla ya da ayrıntısıyla belli olmasın.
- Durak bilgisi (`bilgi`) sınav geçilince okunur: tek cümle, kaynağı belli olsun (Horatius, Sermōnēs 1.5; Cicero, mektuplar). Miller Itinerarium Antonini 107–108.

## Doğruluk denetimi
Amaç: Latincede hiçbir şey yalnız benim bildiğimle kalmasın. `dogrula.py` derlenmiş veriyi okur, temiz çıkanı parmak iziyle `denetim/la.json`a yazar; `kur.py` parmak izi tutmayanı (kelime, cümle, ünitenin not ve soruları, duraklar) "DENETLENMEDİ" diye bildirir ve `sayfa`yı hazırlamaz. Sıra: `kur.py` → `dogrula.py` → denemeler → commit.

| Ne | Neyle |
|---|---|
| Uzunluk çizgisi | Collatinus, Lewis & Short, Familia Romana'nın dizini (en az ikisi) |
| Çekim tabloları | Collatinus'un kendi çekim motoru, biçim biçim |
| Cins, çekim numarası, anlam | Lewis & Short (`anlam.tsv` köprüsüyle) |
| Fiil + hâl kalıbı | altı elle çözümlenmiş metin (UD: Caesar, Cicero, Vergilius, Seneca, Tacitus…; en az 3 örnek) |
| Özne–yüklem, edat, seslenme, iki özne/nesne | `uyum()` kuralları |
| Türkçe çeviri | `turkce_denet()`: her Latince kelimenin karşılığı var mı, fazladan kelime var mı, ek doğru mu |
| Notlar, sorular, durak adları | içlerindeki her Latince kelime (Latince şıklar dahil) |
| Notlardaki `> Latince = Türkçe` örnekleri | ders cümleleriyle aynı denetim |
| Kural anlatımı | **elle**: Allen & Greenough (1903; kaynak klasöründe `ag.txt`, § numarasıyla ara). Yeni not yazınca her kural cümlesi tek tek |
| Özgünlük | Familia Romana'da aynı cümle geçmiyor (fr.txt varsa) |

- Tutmayan nokta önce **içerik hatası** sayılır. Denetim yanılıyorsa denetim düzeltilir; kaynaklar birbirini tutmuyorsa `la-elle.yaml`a gerekçe kaynağıyla yazılır. Gerekçesiz istisna yok.
- `sina`: 24 Ara'da bilerek konan 2395 hatadan 2384'ü yakalandı; kaçanların çoğu işlev kelimelerinin anlamı (et, in, ad), gerisi iki türlü de okunabilen cümleler. Yeni bir kural ya da kelime türü eklenince yeniden çalıştır.
- `-v` üç çözümleyicinin tanımadığı biçimleri ve antik metinlerde yan yana hiç geçmeyen fiil–tümleçleri de yazar; ikisi hata değil, gözle bakılacak yerdir.
- Ölçemediği: cümlenin doğallığı, kural anlatımı, hikâyelerin olguları. Kuralı gramerden, olguyu antik metinden (kaynak klasöründe `metin.json`), kelimenin kullanımını sözlükten elle doğrula (ör. necāre silahsız öldürmektir, “gladiō necāre” yazma).
- 24 Ara'da bulunanlar: herī (heri yazılmıştı), seyrediyor (seyretiyor üretiliyordu), Familia Romana'yla aynı çıkan bir cümle. Gramerle karşılaştırınca fazla kestirme çıkan kurallar: ünsüz I yalnız kelime başında (*fīlia*'da ünlü), her ünlü çifti çift sesli değil, *in* accusativus da alır, vocativus yalnız tekilde ayrılır, evet–hayır sorusunda asıl yol -ne. Kural yazarken "her zaman, bütün, hep" dediğin yere bir daha bak.
- Buğra'nın Familia Romana PDF'i (Ørberg) telifli: yalnız karşılaştırma için; metni, cümlesi ve sayfası depoya, uygulamaya girmez.

## Yeni dil
1. `icerik/diller.yaml`: `durum: acik`. 2. `js/cekirdek/diller.js`: hâller, zamanlar, tuş satırı, ses, söz dizimi serbest mi (`serbest`). 3. `icerik/<kod>/kurs.yaml` ve üniteler; yolun kendi hikâyesi olsun (Latince Via Appia; ör. Rusça Trans-Sibirya). 4. `arac/<dil>.py` çekim üreteci; `kur.py` şu an yalnız `latince.py` çağırır (`L.`), dile göre seçtir; `KEL` ve `kisalt` Kiril'e uymalı. 5. `kurallar()` Latinceye göredir (edat+isim, nōn, et, tamlayan), dile göre ayır. 6. Doğruluk denetimi o dil için de kurulmadan içerik yayımlanmaz (`dogrula.py` Latinceye göre). 7. Okunuş satırı `aciklama.js` › `okunusSatir`. Yazı yüzleri Kiril'i içeriyor. Kayıtta her dil ayrıdır (`P.dil[kod]`), başka bir şey gerekmez.

## Öğrenme mantığı
- **Öğe** = kelime (`w:amo`) ya da gramer noktası (`g:i1-acc`). Her soru hangi öğeleri ölçtüğünü taşır (`og`). Not: 3 doğru, 2 zorlandı (küçük yazım, ipucuna bakma), 1 yanlış. Cümlede yalnız yanlış kelimenin notu düşer; kelimenin başka biçimi yazıldıysa kelime değil **ek** (nokta) yanlış sayılır.
- Zamanlama FSRS-6, varsayılan ağırlıklar, hedef hatırlama 0,90. Gün içinde kaç kez sorulursa sorulsun kayıt güne girerkenki hâlden hesaplanır ve günün en düşük notu geçer.
- Ders: tanıtım → seçme → eşleştirme → tablo → cümleler (diz, boşluk, yaz) iç içe; ikinci çözüşte daha çok yazma. Yanlış soru dersin sonunda yeniden gelir. Tekrar: unutmaya en yakın olandan başlar, bir cümlede birkaç öğeyi birden sorar. Sınav: ipucu ve anında sonuç yok, yüzde 80; geçince ünite tamamlanır (dersler çözülmemişse de).
- Cevap denetimi: uzunluk işareti, büyük harf, noktalama, u/v, i/j sayılmaz. Latincede sıra serbest (yan yana kalması gerekenler `c` ve `k` alanlarında). Ek hatası her zaman hatadır; bir harflik yazım kayması yalnız uzun kelimenin gövdesinde bağışlanır. Kelimeler doğru, sıra yanlışsa ceza yok.
- Seri: günde en az 10 puan; haftada bir gün ara serbest; **sınav modu**nda (Ayarlar) günler ne sayılır ne bozar. Gün gece 04.00'te döner. Bildirim, can, elmas, lig yok; eklemeden önce Buğra'ya sor.

## Kayıt ve senkron
Profil: `{v, ayar: {ad: {v, at}}, gun: {günNo: {cihaz: {x puan, s sn, d, y, o}}}, rap: {id: bildirim}, dil: {la: {og, ders: {id: {n, b en iyi %, at}}, sifir}}}`. IndexedDB `dil` › `kv` › `p`; yoksa localStorage, o da yoksa bellek. `birlestir(a, b)` sırası önemsiz ve tekrarı zararsızdır; yeni alan eklerken bunu koru (`birim.mjs` dener). İki sekme birbirini ezmez (`pz` damgası); kapanışta yetişmeyen yazı `dil.son`'dan alınır. Yalnız cihazda duranlar: `yarim` (yarım ders), `cihaz` (kimlik), `senkron` (gist anahtarı).
Senkron (`senkron.js`): claude.ai'de sayfanın kendi veritabanı (`data/users/<kişi>/…`, yalnız sahibi görür), GitHub Pages'te kullanıcının gizli gist'i ("Dil senkron", `<ad>~<parça>.json`). Parçalar: `genel`, `la`, `la-0…3`. İki yer birbirini görmez; geçiş Ayarlar › Yedek ile (geri yükleme birleştirir).

## Arayüz
- Geri tuşu MedLock'taki gibi en hassas yer: ekranlar `yon.js`'teki yığında, tarayıcı geçmişi aynı derinlikte. Yeni ekran `git()`, yerine geçme `degistir()`, pencere `pencere()` (geri tuşu önce onu kapatır); `history`'ye doğrudan dokunma. Yarım derste geri tuşu onay istemez: ders ve sınav her cevaptan sonra cihazda saklanır (`YARIM`), yolda "Devam et, N soru kaldı" çıkar, uygulama kapansa da sürer (üç gün; ünitenin içeriği değişirse baştan).
- Biçim: Türkçe metin Commissioner, öğrenilen dil Piazzolla (`.yb`, `lang` etiketi). Renkler `stil.css` başında (porfir, giallo antico, bazalt, mermer); koyu tema iki yerde birden (`prefers-color-scheme` ve `data-theme`). En küçük yazı 13 px. Büyük harfli etiket, gölgeli kart, gradyan yok.
- Yol: Via Appia döşemesi (`tas.js`, güç diyagramı). Biten adım taşlarını oturtur, sınav mil taşıdır. Geçilen üniteler tek satırda toplanır, sıradaki ünite üstte kalır.
- Metinler Buğra'ya konuşur; kod terimi ve övgü şişirme yok.

## Bildirimler
Soruda bayrak → "Nesine bakılsın?" (cevabım neden yanlış, açıklamayı anlamadım, Türkçesi garip, ses yanlış); yanlış sayılan **Türkçe** çeviride "Benimki de doğru". İkisi Ayarlar › Bildirimlerin'de birikir, Buğra kopyalayıp yapıştırır ("Dil uygulaması bildirimleri"). Satırda cümle, kimliği ve onun cevabı yazar. Çevirisi gerçekten doğruysa o cümleye `|` ile ekle; değilse nedenini kısaca söyle. "Cevabım neden yanlış" gelirse önce Latince cevabının gerçekten yanlış olup olmadığını denetle: doğruysa kural (`kurallar`, `degisik`) eksiktir. Sonra `kur.py`, denemeler, yayın; "Temizle"ye basabileceğini söyle.

## Yayın
- **claude.ai kopyası** (özel): `kur.py sayfa` çıktısı Artifact'in çoklu dosya yayımıyla gider; yetenekler `db`, `user`, `downloads`, `tts`, `ui`. Sayfanın kimliği (slug) en altta. İlerleme orada durur: **yeni sayfa açma, aynısını güncelle.**
- **GitHub Pages**: `Astronomican` için açılınca adres tixdinakar.github.io/Astronomican/dil/ olur; telefona "Ana ekrana ekle" ile kurulur, internetsiz çalışır (`sw.js`: kabuk sürüm sürüm topluca, içerik özetli). Yeni sürüm arka planda iner, sekme ekranında haber verilir.

## Kendi deposuna taşıma (Buğra depoyu açınca)
1. Bu klasörün içindekiler yeni deponun köküne; `python3 arac/kur.py`, denemeler. Adresler görelidir, kodda değişiklik gerekmez. 2. Yeni depoda Pages'i açtır. Adres aynı (tixdinakar.github.io) kaldığı için cihazdaki ilerleme durur. 3. Burada `dil/` silinir, yerine yeni adrese yönlendiren tek `index.html` ile `sw.js`'in kendini kaldıran hâli kalır. 4. Bir üst klasörde `sw.js`'teki `dil/` istisnası, `UYUM.md` ve `README.md` satırları güncellenir.

## Yol haritası
- [x] 24 Ara 2026: altyapı; Latince I–V
- [x] 24 Ara 2026: doğruluk denetimi; I–V düzeltildi; VI–IX (ikinci çekim fiil ve isim, sum, zamirler) her biri bir okumayla: Laestrygon'lar, Marius, Horatius ile Vergilius, Spartacus. I. bölüm bitti: 106 kelime, 260 cümle, 5 metin
- [ ] Çevik'in VI. videodan sonraki bağlantıları (`kaynak.cevik.url`; oynatma listesi `kurs.yaml` › `liste`)
- [ ] II. bölüm (X–XX, Brundisium'a kadar)
- [ ] Buğra kullandıkça: bildirimlere göre çeviri seçenekleri, ders uzunluğu, günlük hedef
- [ ] 2027 yazı: Rusça (önce Kiril alfabesi, `arac/rusca.py`)

## Sayfa kimliği
claude.ai kopyası (özel, 24 Ara 2026): slug `dc744bdd-022a-49b0-924d-f5998cee8965`, claude.ai/artifact/UDuwhF6MV56xYbyEqYRUWQ.
Güncelleme: `kur.py sayfa /home/claude/dil-sayfa` (yayım aracı /tmp altını kabul etmez) → `list_files` → değişen dosyaları `publish_files` ile aynı slug'a, `base_version` canlı sürüm; silinen dosya `remove` ile. Yetenek bildirimi değişmezse dokunma. Kullanıcı kaydı `data/users/<kişi>` altında durur, yayım onu silmez.
