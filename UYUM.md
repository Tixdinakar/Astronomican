# Ortak kurallar: MedLock, 3D atlas, çalışma yardımcısı

Üçü tek proje gibi yürür, üç ayrı depoda durur. Birine dokunmadan önce bunu oku; bir kural değişirse önce burada değişir, sonra kodda.
Buğra 23 Ara 2026'da üçünü tek elden yürütmemi istedi. O gün üçü yerelde aynı adreste birlikte çalıştırılıp denendi (aşağıda "Bulunan çakışmalar").

## Kim neye sahip

| | Depo | Nerede çalışır | Sahibi olduğu şey |
|---|---|---|---|
| **MedLock** | `Tixdinakar/MedLock` | tixdinakar.github.io/MedLock | slayt, soru, kart, not, profil, senkron, tekrar, geri tuşu, çalışma süresi |
| **3D atlas** | `Tixdinakar/Astronomican` | tixdinakar.github.io/Astronomican (GitHub Pages açılınca) ve özel artifact | model, yapı ve nokta adları, konu görünümleri, model üstünde soru |
| **Yardımcı** | `Tixdinakar/Astronomican-` | MedLock'un içinde; deneme sayfası özel artifact | hazır anlatımlar (şifreli), anlatımı kuran çekirdek, ileride konuşan model |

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

**Atlas ↔ MedLock.** Atlas çerçevede açılınca `parent.MLAtlas(window)` çağırır (`kopru.js`). MedLock şunları verir: `oku`/`yaz` (yarım test, sonuçlar), `sonuc(yer, doğru mu, sahne)`, `tekrar()`, `cevap()` (günlük sayı), `yigin(n)` (açık pencere sayısı: geri tuşu), `secim(bağlam)`, `hazir(AN, bulundu mu)`. MedLock da `window.AN`'ı kullanır: `adres(q)`, `bul(ad)`, `geri()`, `baglam()`, `indir()`.
- Açık atlasta yer değiştirmek için adresin sonu (`#`) değiştirilmez, `AN.adres()` çağrılır: `#` değişikliği tarayıcı geçmişine kayıt ekler ve geri tuşunu bozar.
- Çerçeve açılmazsa (internet yok, site kapalı) MedLock bunu söyler, donmaz.

**Yardımcı ↔ MedLock.** `cekirdek.js` (`YRD`) ekran ve kayıt bilmez; MedLock'a `tools/yardimci.py cekirdek` ile kopyalanır. Soruda "Bana açıkla", slaytta "Olay ne?". Slayt bağlantısı MedLock'un yan panelini, atlas bağlantısı atlası açar.
- Anlatım metninde slayt `[s. 43]`, atlas `[atlas: Fossa infraspinata]` diye yazılır; şık harfi ya da sırası yazılmaz.
- Her anlatım, yazıldığı metnin **imzasını** taşır. Soru ya da slayt sonradan değişirse anlatım kendiliğinden gizlenir; `hazir.py denetle` listeler, gözden geçirilip `imzala` ile yenilenir. MedLock'ta soru ya da slayt değiştirince bunu çalıştır.

**Yardımcı ↔ atlas.** İleride konuşan model atlasta nereye bakıldığını `AN.baglam()` ile öğrenir (`{adres, kip, yapi, nokta, katman}`), göstermek istediği yeri `[atlas: …]` ile yazar. Birbirlerinin koduna dokunmazlar.

## Kayıtlar

Hepsi MedLock profilinde, senkronda kayıt bazında en yeni kazanır:

| Alan | Ne |
|---|---|
| `an` | atlas: `y\|yapı\|nokta` tekrar kaydı (aralıklar soruyla aynı: 1, 3, 7, 14, 30), `t1` yarım test, `g\|zaman` sonuçlar |
| `yr` | yardımcı: `q\|soru` ve `s\|deste\|sayfa` → kaç kez açıldı, oturdu mu |
| `rep` | "oturmadı" notları hata bildirimleriyle aynı listede (`k: "yr"`), aynı Kopyala düğmesiyle gelir |
| `qh[].hh` | son 6 deneme: `[gün, doğru mu, süre sn, seçilen yanlış şık]` (son ikisi yeni) |

Yalnız cihazda kalanlar: atlasın görünümü ve test ayarı (`an3d.v1`, `an3d.ta1`). Atlas tek başına açılınca bütün kayıtları cihazda (`an3d.*`). Aynı adresteki siteler tarayıcı deposunu (yaklaşık 5 MB) paylaşır: yeni kayıt eklerken küçük tut.

## Önbellek

Bir adresteki siteler önbelleği de paylaşır. MedLock yalnız `ml-`, atlas yalnız `atlas-` ile başlayanlara dokunur; kimse "hepsini sil" demez. Atlasın kabuk dosyaları `?s=<özet>`, paketleri `?h=<özet>` ile çağrılır (`kaynak/uyum.py damga` yazar); `?v=` MedLock'undur. Atlas dosyası MedLock sayfasından `fetch` ile alınmaz.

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

1. Buğra: `Tixdinakar/Astronomican` › Settings › Pages › Branch `main` › Save. Sonra tixdinakar.github.io/Astronomican açılıyor mu bak.
2. MedLock'ta `git apply --3way <atlas>/medlock/uyum.patch` (gerekirse çakışan satırları elle birleştir; `d/` yamada yok). Yama MedLock 2.6.5 (`ccc4dae`) üstüne kurulu. MedLock başka sohbetlerde de değişiyor (23 Ara'da bir günde beş kez): yayından önce `git log ccc4dae..origin/main`'e bak, yeni sürümün panel, tam ekran ve geri tuşu değişikliklerinde yandaki atlası da düşün (`#spane .atp iframe`, `fsDocs`).
3. `python3 tools/medlock.py index`, `python3 tools/medlock.py atlas on`; VERSION ve CHANGES notu; `stamp`.
4. `bash tools/check_site.sh` ve `bash tools/uyum.sh <atlas klasörü> [ekran görüntüsü klasörü]`; `check`, commit, push.
5. Yardımcı ayrı onay ister: `python3 tools/yardimci.py ekle <yardımcı klasörü>`. Bu yapılmadan düğmeleri görünmez.
6. Kurul 3 anatomi desteleri gelince: `medlock.py atlas <deste-id> <konu-id>` (ders sayfasında "3D" düğmesi).

Atlasın kendisi değişince: `kaynak/uyum.py damga`, commit, push; artifact da istenirse `kaynak/uyum.py artifact <klasör>` çıktısı yayımlanır.

## Tek takvim

| Ne zaman | Ne |
|---|---|
| 25 Aralık'a kadar | MedLock'ta değişiklik yok (Kurul 2 sınavı) |
| Sınavdan sonra, Buğra "aç" deyince | MedLock tarafı yayına alınır: önbellek ve depo düzeltmeleri, sözlük, soru başına süre ve yanlış şık kaydı; Pages açıksa atlas |
| 28 Ara – 15 Mar, Kurul 3 | **Kemikler bu kurulun konusu, atlas bu yüzden önce.** Anatomi destesi geldikçe ad ve nokta denetimi (slayt esas), destenin "3D" düğmesi |
| 1–10 Ocak | Kurul 1 gözden geçirmesi; modüllerden önce gelir |
| 11–31 Ocak | Yardımcı: Kurul 3'ün ilk destelerine hazır anlatım, Buğra onaylarsa MedLock'ta tek derste. Hesap açılırsa model denemesi (20 soru, 10 slayt) |
| Şubat | Yardımcı öteki derslere; koç (Aralık'tan beri biriken süre ve yanlış şıklarla); Claude'a rapor |
| 1–15 Mart | Yeni özellik yok |
| 16 Mar – 14 May, Kurul 4 | Atlasın kas, eklem, sinir ve damar konuları slaytlarla eşlenir |
| 15–31 Mayıs | Final; yeni özellik yok |

## Buğra'nın vereceği kararlar

Sınavdan önce sorulmaz. 1) MedLock tarafı yayına girsin mi, 2) `Astronomican` için Pages'i açmak, 3) yardımcının konuşan modeli için hesap ve slayt metninin oraya gitmesi, 4) yardımcıyı Efe de kullanacak mı, 5) tabletin modeli ve belleği.
