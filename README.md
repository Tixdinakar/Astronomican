# 3D Anatomi Atlası

Tarayıcıda çalışan, çevrilebilen 3D anatomi modeli: kemik, kas, bağ, sinir ve damar katmanları, kemik üzerindeki noktalar, kas yapışma yerleri, alıştırma (adını seç, modelde bul) test bölümü (çoktan seçmeli, modelde bulma, eşleştirme, hangi kemikte, sağ mı sol mu; çalışma, sınav ve süreli mod) ve Kurul 3 kemikleri için adım adım dersler. Kurul 3 ve Kurul 4 anatomi konularına göre hazır görünümler var. Kendi başına çalışır; MedLock'un içinde de açılır (kurallar: `UYUM.md`).

- `index.html`, `stil.css`, `uygulama.js`: sayfa. `sahne.js`: bölgeler ve konular (konu `id`leri kalıcıdır).
- `kopru.js`: kayıt yeri (tek başına cihazda, MedLock içinde MedLock profilinde), MedLock köprüsü, çevrimdışı indirme. `sw.js`: çevrimdışı çalışma.
- `ders.js`: dersler ("Adım adım"): konunun yerlerini sırayla gezdirir, ne işe yaradığını söyler, adları kapatıp sordurur, sonunda o yerlerden test açar. Yazılar `veri/bilgi.json`'dan (elle düzenlenmez, `kaynak/bilgi.py` yazar): 341 kısa bilgi, 43 bölüm, 296 durak, 14 kemik için sağ–sol ipucu. İlerleme `d1`.
- Komşu kemikler (26 Ara): `kaynak/bilgi.py` › `KOM` (160 çift, eklem ya da dikiş adıyla; hepsi modelde ~5 mm içinde temas ediyor), `KOMX` tartışmalı çiftler (yazılmaz, yanlış şık da olmaz), `KOMK` küçük temaslar (listede yazar, sorulmaz). Kemik panelinde liste, derste satır, testte "Komşusu hangisi?". Genel anatomi bilgisi; hocanın slaytı gelince karşılaştır.
- Ders sonu testi (`dTest`): gezilen her yer (adını seç / modelde bul), dersin yerlerinden bir eşleştirme (4 yer aynı yönden görünüyorsa), bir komşu kemik, yön bilgisi olan kemikte bir sağ–sol. Eşleştirmede yön `tEsle`: dördü de görünen, en ayrık açı.
- Soru ekranı (26 Ara): nokta soruları derste seçilen açıdan (`YON`) ve komşu kemiklerle birlikte görünür (`soruKadraj`); açısı olmayan nokta hesapla bulunur. Telefonda panel içeriğine göre boylanır (`sigdir`), şıklar kaydırmadan sığar; MedLock içinde test sırasında atlasın üst satırı gizlenir, geri tuşu test başına döner. Yanlışta seçilen yer ya da kemik kırmızı. Parmak, tarak, omur, kaburga adları (`sinif`) 20 soruda türünden en çok bir. Sonuçta "yeniden sor". Yeni açı ekleyince noktanın gerçekten göründüğünü ekranda gör.
- `test.js`: test bölümü. Cihazdaki kayıtlar: yarım test `an3d.t1`, yanlışlar `an3d.y1`, sonuçlar `an3d.g1`, görünüm `an3d.v1`, test ayarı `an3d.ta1`.
- Dışarıdan açma: `#y=scapula`, `#y=scapula&n=Fossa infraspinata`, `#y=M. deltoideus`, `#k=ust-kemik` (konu), `#b=omuz` (bölge). Sayfada: `AN.adres("y=scapula")`.
- `veri/dizin.json`: adlar, noktalar, bütün yapılar (`b`), değişen adlar (`es`). `veri/adlar.json`: Latince ad → adres. `veri/*.json`: bölge ve katmana göre model parçaları, gerektikçe iner.
- Taraf (29 Ara, Buğra "sadece sağ tarafına bakabiliyorum"): kol ve bacak görünümlerinde sağda "Sağ / Sol / İkisi" düğmesi (`TARAF`, `tarafSec`; seçim cihazda `v1.ta`). Model sağ taraftır. Sol = görüntünün aynası (`ters`: tuval CSS ile döner; dokunma, sürükleme, etiket ve Sağ/Sol bakış düğmeleri de çevrilir, model koordinatları değişmez). İkisi yalnız İncele'de; soldakine dokununca (`solda`) noktalar ve yaklaşma o tarafa geçer. Derste ve testte İkisi yerine sağ taraf; "Sağ mı, sol mu?" sorusunda düğme gizli. Kafa, omurga, toraks, pelviste (`iki:1`) zaten iki taraf var.
- `kaynak/uyum.py`: adları MedLock sözlüğüyle eşler, sürüm damgalarını yazar (her değişiklikten sonra `python3 kaynak/uyum.py damga`). `kaynak/` içindeki ötekiler model dosyalarını üreten betikler (Blender `bpy`; yollar `/tmp/a3` altındadır). `veri.py` yeniden çalışırsa ardından `uyum.py adlar` ve `damga` gerekir.
- `kaynak/bilgi.py`: ders metinleri ve bakış açıları (`B` metinler, `YAN` sağ–sol ipuçları, `YON` açılar, `YER` yeri düzeltilen noktalar, `DERS` sıralama). Genel anatomi bilgisidir, ders kaynağı değildir; hocanın slaytı gelince onunla karşılaştırılıp düzeltilir. Değişince `python3 kaynak/bilgi.py`, sonra `kaynak/uyum.py damga`.
- `medlock/uyum.patch`: MedLock tarafının onay bekleyen hâli.

Yerelde açmak için: `python3 -m http.server` ve tarayıcıda `localhost:8000`.

## Kaynak ve lisans
- [Z-Anatomy](https://www.z-anatomy.com), CC BY-SA 4.0
- BodyParts3D, © The Database Center for Life Science, CC BY-SA 2.1 Japan
- `veri/` bunlardan türetilmiştir, CC BY-SA 4.0. Değişiklikler: kemiklerin çoğunda BodyParts3D yüzeyi Z-Anatomy iskeletine oturtuldu, girinti ve çıkıntılar biraz belirginleştirildi, bazı kas başlangıç/yapışma etiketleri düzeltildi, kafatasındaki bazı noktalar elle yerleştirildi, adlar Latince ve Türkçe düzenlendi.
- `three.min.js`: [three.js](https://threejs.org) r128, MIT.

Ders kaynağı değildir. Kaynak modelde olmayan yapılar burada da yoktur.
