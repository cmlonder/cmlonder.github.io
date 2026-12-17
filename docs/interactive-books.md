# NotebookLM’den interaktif kitap hazırlama

Her NotebookLM kaynağı bir kitap bölümü olur. Okuyucu üstte sunumu, altında seçilen slaytla eşleşen rapor metnini gösterir. Bölüm sonunda aynı kaynağın quiz ve çevrilebilir bilgi kartları açılır. Okur bunları bölüm adıyla birlikte tarayıcısındaki çalışma listesine kaydedebilir. Quizler NotebookLM’nin yanıt anahtarını kullanır. Açık uçlu sorularda okur kendi yanıtını örnek yanıtla karşılaştırır.

## İlk kurulum

Blog deposunda `pnpm install` çalıştır. Ardından depo dışında bir Python ortamı oluştur. Bu aktarım NotebookLM’nin resmî olmayan Python istemcisinin 0.8.6 sürümüyle denenmiştir.

```sh
mkdir -p "$HOME/NotebookLM-Kitaplar"
python3 -m venv "$HOME/NotebookLM-Kitaplar/.venv"
source "$HOME/NotebookLM-Kitaplar/.venv/bin/activate"
python -m pip install 'notebooklm-py[browser]==0.8.6' PyMuPDF Pillow 'pylatexenc==2.10'
python -m playwright install chromium
notebooklm login
```

İlk oturum açma tarayıcıda yapılır. Aktarım mevcut oturumu kullanır. CLI ve Python farklı ortamlardaysa `NOTEBOOKLM_PYTHON` ile istemcinin, `BOOK_RENDER_PYTHON` ile dönüştürme paketlerinin bulunduğu Python yolunu belirt. macOS’te `swiftc` bulunduğunda gömülü metni olmayan PDF sayfalarına OCR uygulanır. Diğer sistemlerde PDF’nin metin katmanı kullanılır. Siteyi derlemek için deponun Node ve pnpm sürümlerini kullan.

## Yeni kitap

1. NotebookLM’de her bölüm için bir kaynak ve kaynak başına en az bir tamamlanmış Studio raporu hazırla. Aynı kaynaktan üretilen hazır sunum, quiz ve kartlar otomatik bağlanır. `C001`, `C002` biçiminde başlayan kaynakların tamamı numaralıysa bölüm sırası bu numaralardan alınır. Diğer kitaplar NotebookLM’nin kaynak sırasını izler.
2. Aşağıdaki örneği depo dışında `$HOME/NotebookLM-Kitaplar/kitap.json` olarak kaydet. Örnek kimliği NotebookLM adresindeki `/notebook/` sonrasındaki kimlikle değiştir. `slug` kitap adresi ve okurun çalışma listesi için kalıcı kimliktir.
3. Blog deposundan aktarımı çalıştır. İlk aktarım için boş bir çalışma klasörü seç.

```json
{
  "notebook": "00000000-0000-0000-0000-000000000000",
  "slug": "ornek-kitap",
  "title": "Örnek Kitap",
  "subtitle": "Kitabın alt başlığı",
  "description": "Kitaplıkta gösterilecek tanıtım."
}
```

```sh
pnpm books:import --config "$HOME/NotebookLM-Kitaplar/kitap.json" \
  --workspace "$HOME/NotebookLM-Kitaplar/ornek-kitap"
```

Komut kaynak eşlemesini yeniler, Studio dosyalarını indirir, PDF’leri WebP’ye dönüştürür ve özel bir site kopyasında taslağı derler. Kesintiden sonra veya yeni sunumlar tamamlandığında aynı komutu aynı çalışma klasörüyle yeniden çalıştır. Uzak sürümü değişmemiş ve yerel doğrulaması geçen indirmeler yeniden kullanılır. Sürüm bilgisi bulunmayan bir çıktının değiştiğini biliyorsan `--refresh` ekle. Önceden hazırlanmış bir yerel arşiv için `--from-archive /ozel/arsiv` kullan.

Hazır sunumu olmayan bölüm rapor, quiz ve kartlarla açılır. Eksik indirme, raporsuz kaynak veya ilişkilendirilemeyen çıktı varsa komut varsayılan olarak taslak üretimini durdurur. Sorunlu öğeleri incelerken `--partial` ile mevcut bölümleri içeren bir taslak oluşturabilirsin. Kaynak eşlemesinde hata alırsan [NotebookLM pilot adımları](./interactive-books-pilot.md) ile ayrıntıyı incele.

## Önizleme ve editoryal düzeltmeler

```sh
pnpm --dir "$HOME/NotebookLM-Kitaplar/ornek-kitap/preview" preview
```

Yerel adreste **Kitaplar → İnteraktif Kitaplar** sekmesini veya `/tr/library/interactive/ornek-kitap/` yolunu aç. `archive/compile-report.json` dosyasında eksikleri, desteklenmeyen soru biçimlerini ve zayıf slayt–metin eşleşmelerini bölüm bölüm incele. Zayıf eşleşmeler yaklaşık sonuçlardır. `--from-archive` kullandıysan rapor o arşive yazılır.

Kitap ayarında üç isteğe bağlı dosya belirtilebilir. Göreli yollar ayar dosyasına göre çözülür.

| Alan | İçerik |
| --- | --- |
| `coverFile` | Kitaplıkta gösterilecek WebP kapak. Dosya vermeden de taslak oluşturulabilir. |
| `chapterTitlesFile` | Bölüm kimliğiyle anahtarlanan `{"source":"Kaynak başlığı","title":"Yayımlanacak başlık"}` kararları. Numaralı bölümlerde `source` başlığın numarasız kısmıdır. |
| `slideReviewFile` | Önce bölüm kimliği, sonra `<özet>/<sayfa>.webp` anahtarıyla saklanan `{"section":"konu-2","title":"Rapor alt başlığı","label":"Slayt başlığı"}` kararları. `section` için `null` tüm raporu gösterir. Karar, rapor başlığı değişirse yeniden incelemeye alınır. |

Ayarları değiştirince aynı aktarım komutunu çalıştır. Mevcut havacılık kitabının [başlık kararları](../scripts/data/airline-titles-tr.json) ve [slayt eşleşmeleri](../scripts/data/airline-slide-review.json) bu dosya biçimlerine örnektir.

## Yayıma hazırlama

Önizlemede içeriği açıp metni, cevapları, slayt eşleşmelerini ve yayımlama haklarını doğruladıktan sonra:

```sh
pnpm books:stage --config "$HOME/NotebookLM-Kitaplar/kitap.json" \
  --workspace "$HOME/NotebookLM-Kitaplar/ornek-kitap"
pnpm verify
git status --short
```

Komut kitap paketini `src/data/interactive-books/` klasörüne, kullandığı WebP dosyalarını `public/decks/<slug>/` ve varsa `public/book-covers/` klasörlerine kopyalar. Mevcut bir kitabı güncellemek için `--replace` ekle. Havacılık kitabını yeniden aktardıysan ardından `node scripts/kitap-metin-duzelt.mjs` çalıştır; elle düzeltilmiş metinler ([liste](../scripts/data/airline-metin-duzeltmeleri.json)) ancak böyle korunur. Dosyaları gözden geçirip normal GitHub Pages yayın akışıyla gönder. Önizleme klasörünü, özel ayar dosyasını, ham arşivi, NotebookLM oturumunu veya kaynak haritasını depoya ekleme.
