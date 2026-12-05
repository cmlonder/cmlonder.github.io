# İnteraktif Kitaplar · NotebookLM pilotu

Yeni kitaplar için [tek komutlu aktarım rehberini](./interactive-books.md) kullan. Buradaki komutlar kaynak eşlemesini ve indirme sorunlarını incelemek içindir.

Yerel aktarım, NotebookLM CLI 0.8.6 ile çalışır. Kaynak haritasını üretmek için aynı sürümün Python paketini içeren yorumlayıcıyı kullan. Gerekiyorsa yorumlayıcı yolunu `NOTEBOOKLM_PYTHON` ile belirt.

```sh
pnpm books:pilot --notebook NOTEBOOK_UUID --out /ozel/calisma/kitap --source-map
pnpm books:pilot --notebook NOTEBOOK_UUID --out /ozel/calisma/kitap --sample
pnpm books:pilot --notebook NOTEBOOK_UUID --out /ozel/calisma/kitap --source SOURCE_UUID
```

Çıktı dizininin üst dizini mevcut olmalı. Envanter, kaynak haritası ve ham dosyalar blog deposunun dışında kalır. `--sample` her çıktı türünden bir örnek, `--source` seçilen kaynağın mevcut çıktılarını indirir. Belirli çıktılar `--artifact UUID` ile seçilebilir. Dosya adı çıktı kimliği ve SHA-256 içerir. Aynı içerik yeniden indirildiğinde aynı yerel dosya kullanılır. Tam kitap komutu uzak sürümü ve yerel dosyayı kontrol ederek kaldığı yerden devam eder.

Kaynak haritası, NotebookLM'nin ham envanterindeki kaynak kimliklerini okur. Doğrulaması güncel defterde yapılmıştır. Betik bu alan için kararlı bir Google API sözleşmesi varsaymaz. Yeni sürümde biçim değişirse önce pilotu tekrar çalıştır. Bir çıktının birden fazla kaynakla ilişkisi olabilir. Envanterde bulunmayan veya eksik kaynak bağları inceleme için raporlanır.

`slides: pending` bir kaynağın hazır sunumu olmadığını belirtir. Derleyici bu kaynak için metin, quiz ve kartları işleyebilmeli. Sonraki taramada slayt çıkarsa mevcut kaynak kimliğine bağlanmalı. Kullanıcının 472–512 sıra numaraları ile defterdeki C001–C256 adlarını eşdeğer kabul etme.

Yerel pilotta 256 kaynak, 997 hedef türde çıktı ve 4 video listelendi. 997 hedef çıktı kaynak kimlikleriyle bağlandı. Hazır slaytı olmayan 41 kaynağın tamamında rapor, quiz ve kart var. Bir rapor Markdown, bir sunum PDF, bir quiz ve bir kart seti JSON olarak indirildi.

## Havacılık kitabının yayın paketi

Kitaplık kapağı `public/book-covers/airline-offers-orders.webp` yolundadır. Özgün görsel, krem kâğıt üzerinde lacivert yolcu uçağı ve bakır rota çizgileriyle, yazısız 2:3 editoryal kapak olarak üretildi. Kitap adı sayfada metin olarak eklenir.

Yayında sadece okuyucunun kullandığı metin, sorular, kartlar ve WebP slaytlar bulunur. PDF arşivi, oturum bilgileri ve NotebookLM bağlantıları yayın paketine alınmaz. Önceki örnek bölüm adresleri tam kitaba yönlendirilir.

İncelenen slaytlar `scripts/data/airline-slide-review.json` dosyasında, bölüm ve slayt görselinin özetiyle saklanır. Karar eşleşirse sonraki derlemede yeniden uygulanır. Slaytın raporda ayrı bir karşılığı yoksa rapor kaynak sırasıyla doğrudan görünür. Matematik biçimi derleme sırasında okunabilir metne dönüşür, para işareti korunur.
