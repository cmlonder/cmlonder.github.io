# Radar çeviri adımı (Mac'teki günlük Radar işine eklenecek)

Cemal'in kararı (17 Ara 2026, Karar Masası `blog-ingilizce-radar`, A): Türkçe bülten aynı gün
İngilizceye çevrilir, Gemini CLI çevirir, Claude denetler. Bu adım Mac'teki günlük Radar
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

2. Her id için istemi Gemini'ye ver ve çıktıyı geçici dosyaya al. Hesap sırası
   model-secimi skill'indeki gibi (önce `agy-co55`, kota doluysa `agy-co1`, sonra `agy-turkcell`;
   üçü de doluysa çeviriyi Claude kendisi yapar):

   ```bash
   node scripts/radar-cevir.mjs istem saas/2026-12-25 | agy-co55 -p > /tmp/ceviri.md
   ```

3. Kapıdan geçir. `yaz` çıktıyı temizler, `translationOf` alanını yazar, dosyayı yerine koyar
   ve `scripts/check-radar-ceviri.mjs` kapısını çalıştırır. Kapı bağlantıların, dipnotların,
   alıntıların, sayıların ve kimlik alanlarının birebir aynı kaldığına bakar; geçmezse dosyayı
   siler.

   ```bash
   node scripts/radar-cevir.mjs yaz saas/2026-12-25 /tmp/ceviri.md
   ```

   Geçmezse hata satırını Gemini'ye geri ver ve bir kez daha dene; ikinci denemede de
   geçmezse Claude çeviriyi kendisi düzeltir.

4. Claude anlamı denetler: Türkçe asılla İngilizceyi yan yana okur. Bakılacaklar: iddia
   değişmiş mi, olumsuz cümle olumluya dönmüş mü, kim neyi söylemiş karışmış mı, uydurma
   ya da düşmüş bir cümle var mı. Düzeltmeyi dosyada yapar ve `node scripts/check-radar-ceviri.mjs
   <id>` ile kapıyı yeniden çalıştırır. Denetleyen model frontmatter'a `reviewedBy` olarak
   yazılabilir (isteğe bağlı), çeviren `translatedBy`.

5. Görsel adımıyla birlikte `pnpm build`, sonra commit ve `main`'e push. Commit mesajı:
   `Radar: İngilizce çeviri (<id>, ...)`.

## Kapının bilinen davranışları

- Türkçe "1 bin 760" ile İngilizce "1,760" aynı sayıdır; saat "23.00" ile "23:00" aynıdır.
- "Q1 2026" gibi yan yana iki sayı ayrı sayılır.
- Çevirmenin eklediği "3D", "Q3" gibi fazladan sayılar yalnız uyarıdır.
- Türkçe harfli sözcük uyarısı özel adlarda (Yıldırım, Doğan) olağandır.
- Kimlik alanları (category, game_genre, topics...) Türkçe olsa bile çevrilmez.
