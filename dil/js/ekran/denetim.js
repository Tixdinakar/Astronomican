// "Bunun doğru olduğunu nereden bileceğim?" Dili bilmeyen biri yanlışı göremez; içeriğin nasıl denetlendiği burada anlatılır.
// Denetimin kendisi arac/dogrula.py. Buradaki her cümle onun gerçekten yaptığını söylemeli.
import { pencere } from "../yardim.js";

export const denetimAnlat = K => pencere(`<h2>${K.ad} nasıl denetleniyor?</h2><p>Yanlışı bulmak senin işin değil. Her kelime ve cümle, sen görmeden önce şunlardan geçer. Tutmayan düzeltilir; düzelmeden ünite çıkmaz.</p>
  <ul class="liste" style="margin-top:8px">
    <li><div class="oge"><span class="g"><b>Kelimeler</b><small>Uzunluk çizgileri iki sözlükle (Lewis & Short, Collatinus), geçiyorsa Familia Romana'nın diziniyle karşılaştırılır. Cinsiyeti ve anlamı da sözlükte aranır.</small></span></div></li>
    <li><div class="oge"><span class="g"><b>Ekler</b><small>Tablolardaki her biçim, ayrı bir çekim programının ürettiğiyle tek tek eşleştirilir.</small></span></div></li>
    <li><div class="oge"><span class="g"><b>Kalıplar</b><small>Hangi fiilin hangi hâli istediğine Caesar, Cicero, Vergilius gibi yazarların elle çözümlenmiş metinlerinden bakılır.</small></span></div></li>
    <li><div class="oge"><span class="g"><b>Çeviriler</b><small>Türkçesi Latincesiyle kelime kelime, ek ek eşlenir; eksik, fazla ya da başka anlama gelen kelime kalmaz.</small></span></div></li>
    <li><div class="oge"><span class="g"><b>Kurallar</b><small>Notlardaki anlatımları Claude, Allen ve Greenough'un Latince grameriyle karşılaştırır; içlerindeki örnekler dersteki cümleler gibi denetlenir.</small></span></div></li>
  </ul>
  <p class="soluk" style="margin-top:12px">Ölçemediği bir şey var: cümlenin kulağa ne kadar doğal geldiği. Türkçesi garip gelirse ya da bir açıklamayı anlamazsan sorudaki bayrağa dokun, gerisine Claude bakar.</p>`, { ad: "Nasıl denetleniyor?" });
