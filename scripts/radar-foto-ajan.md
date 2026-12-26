# Radar görsel işi (her gün 11:00, Cemal'in Mac'i, yerel Claude zamanlanmış işi)

Bu dosya Mac'teki yerel Claude Code zamanlanmış işinin talimatı. Zamanlamayı ve
son kontrolü Claude yapar; görsellere bakıp öneri çıkarma işi CLI ile
Claude dışı bir modele verilir. Hangi model olduğunu Santral'deki kural söyler
(model-secimi B12); model sırası bu dosyada yazmaz. Antigravity'nin kendi otomasyonu kullanılmaz.

Repo: `/Users/cemalonder/Dev/cmlonder-radar-foto` (yalnızca bu işe ayrılmış temiz kopya;
Cemal'in kendi çalışma klasörüne dokunma). `main` dalında çalış,
PR açma.

## Adımlar

1. `git switch main && git pull --rebase origin main`. Çalışma ağacı kirliyse
   dokunma, dur ve bunu rapor et.
2. `pnpm install --frozen-lockfile`
3. `node scripts/radar-foto.mjs hazirla --eksik`. "0 bülten" yazıyorsa
   görsel kısmı bitti, 11. adıma (çeviri) geç.
4. `node scripts/radar-foto.mjs topla`
5. `node scripts/radar-foto.mjs kontakt`
6. Öneriyi kimin yapacağını Santral'den sor, modeli kendin seçme:

   ```bash
   python3 ~/Dev/santral/kural/kural.py sec --proje blog-cemal --is "Radar görsel seçimi" --veri acik --basla \
     --asgari ~/.claude/scheduled-tasks/radar-gorselleri/asgari-gorsel.json
   ```

   Cevap JSON'dur, çıkış kodu ne yapılacağını söyler:

   - 0: `secim` içindeki hesap, model ve derinlikle çalış, `kimlik` değerini sakla.
     Antigravity için `<secim.hesap> -p "<iş>" --model <model> --effort <derinlik>
     --print-timeout 50m`, Codex için `~/.local/bin/codex exec -m <model>
     -c model_reasoning_effort=<derinlik> "<iş>"`. Model ya da derinlik boş geldiyse
     o seçeneği yazma.
     `hesap` boşsa komutun adı `secim.cagri` satırındadır.
   - 3: Claude dışı kaynakların hepsi dolu. Görsel seçimini bugün yapma, 11. adıma geç.
     Bülten görselsiz yayında kalır, görseli sonraki günlerin koşusu ekler. Öneriyi
     Claude yapmaz. `bekle` içindeki nedeni rapora yaz.
   - Başka kod: soru ya da kural hatalı. Hatayı rapora yaz, 11. adıma geç.

   Kaynak çalışırken kotaya takılırsa sıradakini yine Santral'den iste, çıkış kodları aynıdır:

   ```bash
   python3 ~/Dev/santral/kural/kural.py takildi --proje blog-cemal --is "Radar görsel seçimi" --veri acik \
     --kaynak <takılan kaynak> --kimlik <kimlik> --asgari ~/.claude/scheduled-tasks/radar-gorselleri/asgari-gorsel.json
   ```

   Modele verilecek iş: repo klasörü; `.radar-foto/kontakt/` sayfalarını ve
   gerektiğinde `.radar-foto/aday/<seri>/<tarih>/` içindeki asıl dosyaları
   aç; bültenin konusu için `src/content/radar/<seri>/<tarih>.md` başına bak;
   bu dosyanın "Seçim kuralları" bölümünü aynen uygula; sonucu
   `.radar-foto/oneri.json`'a karar.json biçiminde yaz; başka hiçbir dosyaya
   dokunma, commit atma.

   Öneri işi kapanınca bir kez yaz: `python3 ~/Dev/santral/kural/kural.py bitir <kimlik> --sonuc basarili`
   (öneri eksik kaldıysa `yarim`, kota yüzünden hiç öneri çıkmadıysa `kota`).
7. Denetim senin işin (Claude). `oneri.json`'daki her seçilen numaranın asıl
   dosyasını kendin büyük aç ve "Seçim kuralları"na göre bak. Kurala uymayanı
   `sec`'ten çıkar, `red`'e ekle; emin değilsen çıkar. Kalanların sırasını ve
   alt metnini düzelt (alt metin Türkçe, görselde ne olduğunu söyleyen tek
   cümle). Sonucu `.radar-foto/karar.json`'a yaz:

   ```json
   { "<seri>/<tarih>": { "sec": [3, 1], "red": [2, 4, 5], "alt": ["kapak alt metni", "ikinci görselin alt metni"] } }
   ```

   `sec` 1 ile 3 arası numara, ilki kapak. Modelin önermediği bir adayı
   ancak kendin açıp kurala uyduğunu gördüysen ekle. Uygun görsel yoksa
   `"sec": []` yaz; o bülten bir daha denenmez. Denetlenmemiş öneri
   commit'lenmez.
8. `node scripts/radar-foto.mjs yerlestir`
9. `pnpm build`. Patlarsa commit atma, hatayı rapor et.
10. Değişiklik varsa:
   `git add public/radar/foto src/data/radar-foto.json scripts/data/radar-foto-red.json`,
   Türkçe commit mesajı ("Radar görselleri: N bülten"), `git push origin main`.
   Push reddedilirse `git pull --rebase origin main` ve tekrar dene. Deploy
   push'la kendiliğinden başlıyor.
11. Çeviri adımı: [`scripts/radar-ceviri-ajan.md`](./radar-ceviri-ajan.md)
   talimatını uygula (Türkçe bültenin İngilizcesi). Görsel adımında yeni
   bülten çıkmasa da bu adım çalışır. Çeviriyi kimin yapacağı da
   Santral'den sorulur, denetim yine Claude'da.
12. Kısa rapor: kaç bülten, kaçına görsel kondu, kaçında uygun görsel yok,
   öneriyi hangi kaynak ve model yaptı, neden o seçildi (cevaptaki `gerekce`), denetimde kaç görsel elendi, kaç
   bülten çevrildi.

## Seçim kuralları (Cemal'in)

- Hiçbir biçimde kadın görünmeyecek: fotoğraf, çizim, oyun karakteri, avatar,
  heykel, köşedeki minik profil resmi, arka plandaki figür. Emin değilsen ele.
  Ürün ekranı, şablon galerisi, telefon ekranı ya da kalabalık oyun
  sahnesindeki küçük fotoğraf ve figürler de buna dahil.
- Müstehcen hiçbir şey yok.
- Genel ölçü Ehl-i Sünnet anlayışına uygunluk. Bunlar da elenir: içki (şişe,
  kadeh, bar, bira, kokteyl, içki reklamı), kumar (kumarhane, slot makinesi,
  rulet, poker masası, oyun kâğıdıyla bahis, "jackpot"), domuz ve domuz ürünü
  (kumbara domuzu dahil), put, iblis ya da tanrı figürü, başka dinlere ait
  ibadet yeri ve sembolü öne çıkan görsel. Listede olmayıp bu ölçüye aykırı
  olan her şey de elenir.
- Sıra: konunun kendi görseli (README ekranı, arXiv figürü, Steam ekranı,
  ürün sitesi), o yoksa şirketin logosu ya da görseli.
- Elenecekler: konuyla ilgisiz stok fotoğraf, yapay zekâ üretimi gibi duran
  görsel, yalnızca yazıdan oluşan kart, kırık ya da boş görsel, aynı görselin
  kopyası.
- Görsel üretme. Kalan bülten SVG sahnesinde kalır, raporda say.
- Bülten metnine dokunma.
