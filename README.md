# 3D Anatomi Atlası

Tarayıcıda çalışan, çevrilebilen 3D anatomi modeli: kemik, kas, bağ, sinir ve damar katmanları, kemik üzerindeki noktalar, kas yapışma yerleri ve alıştırma (adını seç, modelde bul) ve test bölümü (çoktan seçmeli, modelde bulma, eşleştirme, hangi kemikte; çalışma, sınav ve süreli mod). Kurul 3 ve Kurul 4 anatomi konularına göre hazır görünümler var.

- `index.html`, `stil.css`, `uygulama.js`: sayfa. `sahne.js`: bölgeler ve konular.
- `test.js`: test bölümü. Yarım test `an3d.t1`, yanlışlar `an3d.y1`, sonuçlar `an3d.g1` olarak yalnız cihazda durur.
- Dışarıdan açma: `#y=scapula`, `#y=scapula&n=Fossa infraspinata`, `#k=0,1` (kurul ve konu sırası).
- `veri/dizin.json`: adlar ve noktalar. `veri/*.json`: bölge ve katmana göre model parçaları, gerektikçe iner.
- `kaynak/`: model dosyalarını üreten betikler (Blender `bpy`; yollar `/tmp/a3` altındadır).

Yerelde açmak için: `python3 -m http.server` ve tarayıcıda `localhost:8000`.

## Kaynak ve lisans
- [Z-Anatomy](https://www.z-anatomy.com), CC BY-SA 4.0
- BodyParts3D, © The Database Center for Life Science, CC BY-SA 2.1 Japan
- `veri/` bunlardan türetilmiştir, CC BY-SA 4.0. Değişiklikler: kemiklerin çoğunda BodyParts3D yüzeyi Z-Anatomy iskeletine oturtuldu, girinti ve çıkıntılar biraz belirginleştirildi, bazı kas başlangıç/yapışma etiketleri düzeltildi, kafatasındaki bazı noktalar elle yerleştirildi, adlar Latince ve Türkçe düzenlendi.

Ders kaynağı değildir. Kaynak modelde olmayan yapılar burada da yoktur.
