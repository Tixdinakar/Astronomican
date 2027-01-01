# Ortak kurallar: MedLock, 3D atlas, çalışma yardımcısı

Üçü tek proje gibi yürür, üç ayrı depoda durur. Birine dokunmadan önce bunu oku; bir kural değişirse önce burada değişir, sonra kodda.
Buğra 23 Ara 2026'da üçünü tek elden yürütmemi istedi. O gün üçü yerelde aynı adreste birlikte çalıştırılıp denendi (aşağıda "Bulunan çakışmalar").

## Kim neye sahip

| | Depo | Nerede çalışır | Sahibi olduğu şey |
|---|---|---|---|
| **MedLock** | `Tixdinakar/MedLock` | tixdinakar.github.io/MedLock | slayt, soru, kart, not, profil, senkron, tekrar, geri tuşu, çalışma süresi |
| **3D atlas** | `Tixdinakar/Astronomican` | tixdinakar.github.io/Astronomican (GitHub Pages açılınca) ve özel artifact | model, yapı ve nokta adları, konu görünümleri, model üstünde soru |
| **Yardımcı** | `Tixdinakar/Astronomican-` | MedLock'un içinde; deneme sayfası özel artifact | hazır anlatımlar (şifreli), anlatımı kuran çekirdek (`cekirdek.js`), konuşan katman (`konus.js`) |

- **Dil uygulaması (Ordo Lingua):** kendi deposunda, `Tixdinakar/Ordo-Lingua` (24–25 Ara'da bir gün burada `dil/` klasöründe misafirdi; eski geçmişi bu depoda). Üçünden bağımsızdır; tek ortak şey adres (önbellek ve tarayıcı deposu, aşağıda).
- MedLock evdir. Kayıt, takip ve karar MedLock'ta; atlas ve yardımcı ona parça verir. İkisi de MedLock olmadan kendi başına açılabilir.
- **Lisans:** atlasın modeli CC BY-SA 4.0. Şifrelenemez, MedLock'un şifreli deposuna konmaz; ayrı ve açık durur. Ders içeriği (slayt, soru, anlatım) tersine hiçbir açık depoya şifresiz girmez.
- Yardımcı soru üretmez, cevap anahtarına, slayta ve nota dokunmaz. Sınav ve zamana karşı modunda test bitene kadar görünmez.
- **Yayın:** MedLock'a Buğra onaylamadan hiçbir şey girmez. MedLock tarafı hazır bir yama olarak bekler (`medlock/uyum.patch`).

## Kimlikler ve adresler

Kayıtlar ve bağlantılar bunlara dayanır; **değiştirilmez**, yalnız eklenir.

- Yapı: `veri/dizin.json` › `x[].id` (`scapula`, `gluteus-maximus-muscle`). Bütün yapı (parçaları ayrı model olan): `b[].id`, `b-` ile başlar (`b-musculus-deltoideus`).
- Nokta: üstünde durduğu yapının içindeki Latince adıyla (`Fossa infraspinata`). Ad değişirse eskisi `dizin.json` › `es`'e yazılır, eski kayıtlar çalışmayı sürdürür.
- Konu: `sahne.js` › `KONU` › `id` (`ust-kemik`, `fossa-poplitea`). Sıra ve ad değişebilir, id değişmez.
- **Atlas adresi:** `y=<yapı>[&n=<nokta>]` · `k=<konu>` · `b=<bölge>` · `t=y` (yanlışlarını sor). Atlasta `#y=…`, MedLock'ta `#/atlas?y=…`. `y` Latince ad da olabilir.
- `veri/adlar.json`: Latince ad → adres. MedLock bunu sözlüğüne kopyalar; slaytta geçen terimden atlasa bununla gidilir. Ad sadeleştirme kuralı iki tarafta birebir aynıdır (`kaynak/uyum.py duz` = `app.js latNorm`); kural listeyle birlikte MedLock'a kopyalanır (`tools/atlas_adlar.py`), yardımcının denetimi de onu kullanır.
- Soru ve slayt: MedLock'un kendi kimliği (`bk2cx-025`; deste id + sayfa). Şıklar **yazıldığı sırayla 0–4** anılır; harf yalnız ekranda konur, çünkü Tekrar şıkları karıştırır.

## Adlar

Aynı yapının adı her yerde aynı başlar. Sıra: hocanın slaytı → MedLock sözlüğü (`tools/anatomi.py`) → atlas. Atlas parantez içinde ek bilgi verebilir. Slayttaki yazım Latince için de esastır (`Os sphenoidale`, `ossis ilii`).
Yeni anatomi slaytı gelince: sözlüğü slayta uydur → `python3 kaynak/uyum.py adlar <medlock>` → `… medlock <medlock>` → `… damga`; MedLock'ta `index`.

## Köprü

**Atlas ↔ MedLock.** Atlas çerçevede açılınca `parent.MLAtlas(window)` çağırır (`kopru.js`). MedLock şunları verir: `oku`/`yaz` (yarım test, sonuçlar), `sonuc(yer, doğru mu, sahne)`, `tekrar()`, `cevap()` (günlük sayı), `yigin(n)` (açık pencere sayısı: geri tuşu), `secim(bağlam)`, `hazir(AN, bulundu mu)`. MedLock da `window.AN`'ı kullanır: `adres(q)`, `bul(ad)`, `geri()`, `baglam()`, `indir()`, `yanda(açık mı)` (telefonda yardımcı açılınca atlas kendi panelini gizler, alan modele kalır).
- Model zaten açıksa ikinci çerçeve kurulmaz, `AN.adres()` ile oraya gidilir; ders açıksa ders bırakılmaz, panelde "Derse dön" çıkar.
- Açık atlasta yer değiştirmek için adresin sonu (`#`) değiştirilmez, `AN.adres()` çağrılır: `#` değişikliği tarayıcı geçmişine kayıt ekler ve geri tuşunu bozar.
- Çerçeve açılmazsa (internet yok, site kapalı) MedLock bunu söyler, donmaz.

**Yardımcı ↔ MedLock.** `cekirdek.js` (`YRD`) ekran ve kayıt bilmez; MedLock'a `tools/yardimci.py cekirdek` ile kopyalanır. Soruda "Bana açıkla", slaytta "Olay ne?". Slayt bağlantısı MedLock'un yan panelini, atlas bağlantısı atlası açar.
- Anlatım metninde slayt `[s. 43]`, atlas `[atlas: Fossa infraspinata]` diye yazılır; şık harfi ya da sırası yazılmaz.
- Her anlatım, yazıldığı metnin **imzasını** taşır. Soru ya da slayt sonradan değişirse anlatım kendiliğinden gizlenir; `hazir.py denetle` listeler, gözden geçirilip `imzala` ile yenilenir. MedLock'ta soru ya da slayt değiştirince bunu çalıştır.

**Yardımcı ↔ atlas.** Konuşan yardımcı atlasta nereye bakıldığını `AN.baglam()` ile öğrenir (`{adres, kip, yapi, nokta, katman, bilgi, tutunma}`), hocanın anatomi slaytında aynı ad geçiyorsa o sayfaları da okur, göstermek istediği yeri `[atlas: …]` ile yazar. Birbirlerinin koduna dokunmazlar.

**Konuşan model (3.0).** `konus.js` (`YRK`): talimatlar, hangi sayfaların gönderileceği, Google (Gemini) ve Groq bağlantısı. Herkes kendi ücretsiz anahtarını kendi cihazına girer (`ml.ai`); sunucu yok, Claude hakkı kullanılmaz. **Anahtar hiçbir depoya, kataloğa ve senkrona yazılmaz.** Google'a giden: sorulan sayfaların metni (gerekirse görseli), sorunun şıkları ve kişinin işaretleri; ücretsiz katmanda Google bunları ürünlerini geliştirmede kullanabilir, kurulum ekranı bunu söyler.

## Kayıtlar

Hepsi MedLock profilinde, senkronda kayıt bazında en yeni kazanır:

| Alan | Ne |
|---|---|
| `an` | atlas: `y\|yapı\|nokta` tekrar kaydı (aralıklar soruyla aynı: 1, 3, 7, 14, 30), `t1` yarım test, `d1` gezilen ders bölümleri, `g\|zaman` sonuçlar |
| `yr` | yardımcı: `q\|soru` ve `s\|deste\|sayfa` → kaç kez açıldı, oturdu mu |
| `rep` | "oturmadı" notları hata bildirimleriyle aynı listede (`k: "yr"`), aynı Kopyala düğmesiyle gelir |
| `qh[].hh` | son 6 deneme: `[gün, doğru mu, süre sn, seçilen yanlış şık]` (son ikisi yeni) |

Yalnız cihazda kalanlar: atlasın görünümü ve test ayarı (`an3d.v1`, `an3d.ta1`); yardımcının anahtarı ve son konuşmaları (`ml.ai`, `ml.sor`); günün Çalış adımları (`ml.ak`). Atlas tek başına açılınca bütün kayıtları cihazda (`an3d.*`). Aynı adresteki siteler tarayıcı deposunu (yaklaşık 5 MB) paylaşır: yeni kayıt eklerken küçük tut.

## Önbellek

Bir adresteki siteler önbelleği de paylaşır. MedLock yalnız `ml-`, atlas yalnız `atlas-`, dil uygulaması yalnız `dil-` ile başlayanlara dokunur (dilin kaydı IndexedDB `dil` ve `dil.` anahtarlarında); kimse "hepsini sil" demez. Atlasın kabuk dosyaları `?s=<özet>`, paketleri `?h=<özet>` ile çağrılır (`kaynak/uyum.py damga` yazar); `?v=` MedLock'undur. Atlas dosyası MedLock sayfasından `fetch` ile alınmaz.

## Görünüm

MedLock içinde atlas MedLock'un yazısını ve renklerini kullanır (`html.ml`), açık/koyu temaya cihazın ayarıyla uyar; model alanı hep koyudur. Yardımcının biçimi `make_engine.py` › `YRD_CSS`, `app.css`'te aynısı durur.

## Bulunan çakışmalar (23 Ara 2026)

Hepsi önce yerelde görüldü, sonra çözülüp yeniden denendi.

| Çakışma | Çözüm |
|---|---|
| MedLock yeniden kurulunca atlasın indirilmiş dosyaları siliniyordu | `sw.js` ve çıkış yalnız `ml-` önbelleklerini siler |
| Atlas verisi MedLock'un kabuk önbelleğine girip hiç yenilenmiyordu | MedLock'un işçisi kendi klasörü dışına karışmaz; atlasın kendi işçisi var |
| Atlasta yapı açmak geçmişe kayıt ekliyor, geri tuşu MedLock yerine atlasın içinde geziyordu | açma `AN.adres()` ile; açık pencereler `yigin` ile bildirilir |
| Atlasta geçen süre ve cevaplar MedLock'a sayılmıyordu; yanlışlar cihazda kalıyordu | köprü: süre, günlük sayı, tekrar listesi, senkron |
| Yanlış kayıtları konunun sıra numarasına bağlıydı; sıra değişse hepsi kayardı | kalıcı konu id'leri; eski kayıtlar çevrilir |
| Aynı yapının Türkçesi üç yerde farklıydı (28 ad); sözlükteki fovea, crista, tuber… slayttan farklıydı | tek ad kuralı; ikisi de slayta uyduruldu |
| Slayttaki kas adı (M. deltoideus) atlasta yoktu, yalnız parçaları vardı | 43 bütün yapı |
| Three.js dışarıdan geliyordu, atlas internetsiz açılmıyordu | yerelde; atlas cihaza indirilebilir |
| Yardımcı anlatımları şıkları harfle anıyordu, Tekrar'da yanlış şıkkı gösterirdi | asıl sıra + ekran harfi; metinde harf yasak |
| Yardımcı öncüllü ve şekilli soruları atlıyor, adımlı çözümü tanımıyordu | çekirdek hepsini tanır |
| Soru ya da slayt değişince eski anlatım gösterilirdi | imza |
| MedLock 2.6.3'ün gri şerit düzeltmesi yalnız ana çerçeveyi arıyordu, yandaki atlasa ulaşmıyordu | `fsDocs` bütün çerçeveleri verir |
| Yardımcının denetimi kısaltmalı adları (M. deltoideus) atlasta yok sanıyordu | ad kuralı tek işlev, üç yerde aynı |
| Yardımcının hesap anlatımları paragraf içindeydi; MedLock'ta adımlı çözüme geçilmişti | satır satır; kural yardımcının `CLAUDE.md`sinde |
| Takvim: atlas Şubat'taydı ama kemikler Kurul 3'ün konusu | atlas öne alındı (aşağıda) |

## Yayına alma (Buğra onaylayınca)

**Yardımcının aklı (24 Ara, Buğra onayladı, yamada):** yardımcı artık yalnız konuşmuyor; bütün kayıtları görür, araçla iş yapar, test bitince/takılınca kendiliğinden yazar, Claude'a şifreli rapor bırakır. Sınırlar: slayt ve test sormadan, plan ve tekrar sorarak, soru/cevap/not hiç; sınav modunda susar. Yeni profil alanları `yz` (hatırladıkları) ve `cn` (Claude'a notlar), senkronda kayıt bazında en yeni kazanır. Ayrıntı: MedLock `CLAUDE.md` › "Yardımcının aklı".

MedLock tarafı 3.0'dır: atlas ve yardımcı bağları, canlı slaytlar, hazırlık haritası, Çalış, konuşma. Kod `medlock/uyum.patch`'te; slayt katmanları yamada **yok**: kelime yerleri ve elle yazılmış kapatma listeleri (`d/<x>/k`, `d/<x>/e`; MedLock'un anahtarıyla şifreli) `medlock/katman.tar`'da, gerisi (`o`) yayın sırasında kurulur.

**Hesap soruları (30 Ara, Buğra istedi, yamada):** sayıları değişen hesap soruları (100 soru), ipucu, üçüncü yanlıştan sonra benzer soru. Şablonlar soru içeriğidir: yamada yok, şifreli `d/sb` dosyası `medlock/katman.tar`'da. Ayrıntı: MedLock `CLAUDE.md` › "Tekrar ve hesap geliştirmeleri". Yardımcı çeşidin metnini alır (`MLBridge.yrd(…, v)`); hazır anlatım imzası tutmadığı için yeni sayılı soruda açılmaz.

**Önizleme (2 Oca 2027, Buğra "3.0 ve atlası da at" dedi):** yayına çıkmamış 3.0, atlasla birlikte, Buğra'nın özel artifact'inde denenir (`tools/onizle.py`, adresi ve adımları MedLock `CLAUDE.md` › "Önizleme"). Yayın değildir. Atlas değişince onun içindeki kopya da yenilenir.

1. Buğra: `Tixdinakar/Astronomican` › Settings › Pages › Branch `main` › Save. Sonra tixdinakar.github.io/Astronomican açılıyor mu bak. (Açmazsa 3.0 yine yayımlanabilir: 5. adımda `atlas on` yazılmaz, atlas düğmeleri görünmez.)
2. MedLock'ta temiz bir çalışma kopyasında `git fetch`, sonra `git apply --3way <atlas>/medlock/uyum.patch`. Yamanın üstüne kurulduğu commit yamanın ilk satırlarında yazar. MedLock başka sohbetlerde de değişiyor (23 Ara'da bir günde sekiz kez): araya giren sürümlerde sürüm satırı, `CHANGES`, `APPV` ve `CLAUDE.md` sürüm listesi hep çakışır, ikisini birleştir; panel, tam ekran, geri tuşu ve klavye değişikliklerinde yandaki atlası (`#spane .atp iframe`, `fsDocs`) ve konuşma panelini (`#sorp`) de düşün.
3. Katmanlar: MedLock'un kökünde `tar -xf <atlas>/medlock/katman.tar` (264 belge, elle yazılmış 43 kapatma listesi, hesap sorusu şablonları). Bu arada yenilenen ya da eklenen desteleri 4. adımdaki `index` kendisi çıkarır (tesseract `tur`+`eng`, sayfa başına ~0,5 sn); not ve özetler için istenirse `python3 tools/katman.py yeni <id …>`. Geliştirme ortamında `/home/claude/katman-k/yenile.sh` bütün adımları tek başına yapar (göndermez).
4. `python3 tools/sablon.py yaz` (hesap sorularının çeşitleri testlere yazılır), `python3 tools/medlock.py yildiz tara` (elle yıldızlı slaytlar), `python3 tools/yardimci.py ekle <yardımcı klasörü>` (hazır anlatımlar; önce `hazir.py ac`), `python3 tools/medlock.py index`.
5. `python3 tools/medlock.py atlas on`; `CHANGES`'teki 3.0 notunun tarihi; `stamp`.
6. `bash tools/check_site.sh` (içinde `yeni3.js`: canlı slayt, Çalış, konuşma) ve `bash tools/uyum.sh <atlas klasörü> [ekran görüntüsü klasörü]`; `check`, commit, push.
7. Kurul 3 anatomi desteleri gelince: `medlock.py atlas <deste-id> <konu-id>` (ders sayfasında "3D" düğmesi); ders metinlerini (`kaynak/bilgi.py`) hocanın slaytıyla karşılaştır.

Atlasın kendisi değişince: `kaynak/uyum.py damga`, commit, push; artifact da istenirse `kaynak/uyum.py artifact <klasör>` çıktısı yayımlanır.

## Tek takvim

| Ne zaman | Ne |
|---|---|
| 25 Aralık'a kadar | MedLock'ta değişiklik yok (Kurul 2 sınavı) |
| Sınavdan sonra, Buğra "aç" deyince | MedLock 3.0 yayına alınır: canlı slaytlar, hazırlık haritası, Çalış, konuşma (kendi anahtarıyla), önbellek ve depo düzeltmeleri, soru başına süre ve yanlış şık kaydı; Pages açıksa atlas |
| 28 Ara – 15 Mar, Kurul 3 | **Kemikler bu kurulun konusu, atlas bu yüzden önce.** Dersler ("Adım adım") hazır. Anatomi destesi geldikçe ad, nokta ve ders metni denetimi (slayt esas), destenin "3D" düğmesi |
| 1–10 Ocak | Kurul 1 gözden geçirmesi; modüllerden önce gelir |
| 11–31 Ocak | Yardımcı: Buğra'nın gerçek anahtarla kullanımına ve "oturmadı" notlarına göre talimat düzeltmesi; Kurul 3'ün ilk destelerine hazır anlatım |
| Şubat | Koç: Aralık'tan beri biriken süre ve yanlış şıklarla; Claude'a rapor |
| 1–15 Mart | Yeni özellik yok |
| 16 Mar – 14 May, Kurul 4 | Atlasın kas, eklem, sinir ve damar konuları slaytlarla eşlenir. En önemli iş (GPT de aynı görüşte, 26 Ara): sinir ve damarın seyri; hangi kasın arasından geçiyor, hangi damarla yan yana, hangi aralıktan çıkıyor. Yeni bölüm açılmaz: ders duraklarına ve açıklamalara yazılır, "Komşusu hangisi?" sorusu bunlara da genişler |
| 15–31 Mayıs | Final; yeni özellik yok |

## Buğra'nın vereceği kararlar

Sınavdan önce sorulmaz. 1) MedLock 3.0 yayına girsin mi, 2) `Astronomican` için Pages'i açmak, 3) konuşan yardımcı için kendi ücretsiz Google anahtarını almak (sorulan slaytın metni Google'a gider), 4) yardımcıyı Efe de kullanacak mı (kullanırsa kendi anahtarıyla), 5) tabletin modeli ve belleği.
