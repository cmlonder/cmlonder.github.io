# Radar çeviri adımı (Mac'teki günlük Radar işine eklenecek)

Cemal'in kararı (17 Ara 2026, Karar Masası `blog-ingilizce-radar`, A): Türkçe bülten aynı gün
İngilizceye çevrilir, Claude denetler ve düzeltir ama çevirmez. Bu adım Mac'teki günlük Radar
işinin (görsel işi, `scripts/radar-foto-ajan.md`) sonuna eklenir; ayrı bir zamanlanmış iş
açılmaz. Görseller id'ye bağlı olduğu için İngilizce sayfa aynı görselleri kullanır.

Türkçe bülten tek kaynaktır, ona dokunulmaz. Çeviri `src/content/radar-en/<seri>/<tarih>.md`
dosyasına yazılır, `/radar/<seri>/<tarih>` adresinde yayına girer. Çevirisi olmayan bültenin
İngilizce adresi Türkçe sayfaya yönlenir, yani adım bir gün atlanırsa hiçbir şey kırılmaz.

## Adımlar

1. Çevrilecekleri bul (son iki gün; asıl değiştiyse bayat çeviri de listeye girer):

   ```bash
   node scripts/radar-cevir.mjs eksik --gun 2
   ```

   Bir koşuda en fazla 5 çeviri yapılır. Liste 5'ten uzunsa tarihi en eski 5 bülteni al,
   kalanları rapora "sonraki koşuya kaldı" diye adıyla yaz; sonraki koşunun `eksik` listesinde
   yine çıkarlar. Sınırın nedeni 4. adım: 26 Aralık'taki ilk koşu 10 çevirinin yalnız 3'ünü
   Türkçe asılla yan yana okuyabildi.

2. Liste boş değilse çeviriyi kimin yapacağını Santral'den bir kez sor. Model sırası bu
   dosyada yazmaz (model-secimi B12):

   ```bash
   python3 ~/Dev/santral/kural/kural.py sec --proje blog-cemal --is "Radar çevirisi" --veri acik --basla \
     --asgari ~/.claude/scheduled-tasks/radar-gorselleri/asgari-ceviri.json
   ```

   Çıkış kodu 3 ise bugün çeviri yapma, `bekle` içindeki nedeni rapora yaz; bülten Türkçe
   yayında kalır, sonraki koşu yeniden dener. 0 ve 3 dışındaki kodda hatayı rapora yaz ve çeviriyi
   atla. 0 ise `kimlik` değerini sakla ve her id'nin istemini seçilen kaynağa ver:

   ```bash
   node scripts/radar-cevir.mjs istem <id> > /tmp/radar-istem.md
   # secim.kaynak agy-... ise (secim.hesap: agy-co55 gibi)
   <secim.hesap> -p "$(cat /tmp/radar-istem.md)" --model <model> --effort <derinlik> --print-timeout 50m > /tmp/ceviri.md
   # secim.kaynak evren ise
   python3 ~/Dev/santral/evren/evren.py sor /tmp/radar-istem.md --model <model> --derinlik <derinlik> --is blog --cikti /tmp/ceviri.md
   # secim.kaynak codex ise
   ~/.local/bin/codex exec -s read-only -m <model> -c model_reasoning_effort=<derinlik> -o /tmp/ceviri.md - < /tmp/radar-istem.md
   ```

   Model ya da derinlik boş geldiyse o seçeneği yazma. `hesap` boşsa komutun adı `secim.cagri` satırındadır. Kaynak kotaya
   takılırsa sıradakini iste ve kalan bültenlere onunla devam et:

   ```bash
   python3 ~/Dev/santral/kural/kural.py takildi --proje blog-cemal --is "Radar çevirisi" --veri acik \
     --kaynak <takılan kaynak> --kimlik <kimlik> --asgari ~/.claude/scheduled-tasks/radar-gorselleri/asgari-ceviri.json
   ```

   EVREN kota dışı bir nedenle cevap vermezse (istenenden başka model cevapladığında çıkış
   kodu 8 olur, o cevap kullanılmaz) `takildi` çalıştırma, yoksa EVREN bütün projelere dolu
   görünür. Son cevaptaki `yedekler` listesinde sıradaki kaynağa geç ve bunu rapora yaz;
   liste boşsa kalan bültenleri sonraki koşuya bırak.

   Çeviriler bitince bir kez: `python3 ~/Dev/santral/kural/kural.py bitir <kimlik> --sonuc basarili`
   (bir kısmı kaldıysa `yarim`, kota yüzünden hiç çeviri çıkmadıysa `kota`).

3. Kapıdan geçir. `yaz` çıktıyı temizler, `translationOf` alanını yazar, dosyayı yerine koyar
   ve `scripts/check-radar-ceviri.mjs` kapısını çalıştırır. Kapı bağlantıların, dipnotların,
   alıntıların, sayıların ve kimlik alanlarının birebir aynı kaldığına bakar; geçmezse dosyayı
   siler.

   ```bash
   node scripts/radar-cevir.mjs yaz saas/2026-12-25 /tmp/ceviri.md
   ```

   Geçmezse hata satırını çeviren modele geri ver ve bir kez daha dene; ikinci denemede de
   geçmezse Claude çeviriyi kendisi düzeltir.

4. Claude anlamı denetler: Türkçe asılla İngilizceyi yan yana okur. Bakılacaklar: iddia
   değişmiş mi, olumsuz cümle olumluya dönmüş mü, kim neyi söylemiş karışmış mı, uydurma
   ya da düşmüş bir cümle var mı. Düzeltmeyi dosyada yapar ve `node scripts/check-radar-ceviri.mjs
   <id>` ile kapıyı yeniden çalıştırır. Bu adım her çeviri için yapılır, hiçbiri atlanmaz.

   Okuma kaydı frontmatter'dadır: Claude bir dosyayı baştan sona okuyup bitirince o dosyaya
   `reviewedBy: <denetleyen model>` yazar (örnek `reviewedBy: Claude Sonnet 5.5`). Alan yalnız
   gerçekten okunan dosyaya yazılır; okunmadan yazılan alan kaydı anlamsız kılar. Çeviren
   model `translatedBy` alanına yazılabilir. Commit'ten önce bu koşunun çevirilerinde
   `grep -L '^reviewedBy:'` ile alanı boş kalan dosyalara bak; varsa her birini raporda adıyla
   "okunmadı" diye yaz ki sonraki koşu ya da Radar thread'i okusun. Kapı bu alana bakmaz, çünkü
   `yaz` kapıdan geçemeyen dosyayı siler ve okuma kapıdan sonra gelir.

5. Görsel adımıyla birlikte `pnpm build`, sonra commit ve `main`'e push. Commit mesajı:
   `Radar: İngilizce çeviri (<id>, ...)`.

## Kapının bilinen davranışları

- Türkçe "1 bin 760" ile İngilizce "1,760" aynı sayıdır; saat "23.00" ile "23:00" aynıdır.
- "Q1 2026" gibi yan yana iki sayı ayrı sayılır.
- Çevirmenin eklediği "3D", "Q3" gibi fazladan sayılar yalnız uyarıdır.
- Türkçe harfli sözcük uyarısı özel adlarda (Yıldırım, Doğan) olağandır.
- Kimlik alanları (category, game_genre, topics...) Türkçe olsa bile çevrilmez.
