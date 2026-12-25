# Radar görsel işi (her gün 11:00, Cemal'in Mac'i, yerel Claude zamanlanmış işi)

Bu dosya Mac'teki yerel Claude Code zamanlanmış işinin talimatı. Zamanlamayı ve
son kontrolü Claude yapar; görsellere bakıp öneri çıkarma işi CLI ile
`santral`'ın önerdiği Claude dışı bir modele verilir (ajan-secimi: yazan ile denetleyen farklı
aileden). Antigravity'nin kendi otomasyonu kullanılmaz.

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
6. Öneriyi Claude dışı bir modele yaptır. Kaynağı sabit yazma, Mac'teki
   `santral`'a sor (bulamazsan `~/.local/bin/santral`):

   ```bash
   santral oner gorsel-inceleme   # iş adı yoksa: santral isler; görsel okuyabilen, Claude olmayan ilk uygun kaynak
   santral kaynak <ad>            # o kaynağın çağırma satırı ve sınırları
   ```

   Listedeki ilk uygun kaynağı, `santral`'ın verdiği çağırma satırıyla kullan
   (Antigravity hesapları, Codex ya da başkası). Kaynak iş ortasında kotaya
   takılırsa beklemeden `santral oner` ile yeniden sor ve sıradakine geç;
   Gemini kotası biten bir Google hesabından öbürüne geçişte `santral`'ın
   gösterdiği 2 saatlik beklemeye uy (model-secimi). Claude ailesinden bir
   kaynak seçme: denetimi 7. adımda Claude yapıyor, yazan ile denetleyen
   farklı aileden olmalı. Hiçbir Claude dışı kaynak uygun değilse öneriyi
   de kendin yap ve raporda söyle.

   Modele verilecek iş: repo klasörü; `.radar-foto/kontakt/` sayfalarını ve
   gerektiğinde `.radar-foto/aday/<seri>/<tarih>/` içindeki asıl dosyaları
   aç; bültenin konusu için `src/content/radar/<seri>/<tarih>.md` başına bak;
   bu dosyanın "Seçim kuralları" bölümünü aynen uygula; sonucu
   `.radar-foto/oneri.json`'a karar.json biçiminde yaz; başka hiçbir dosyaya
   dokunma, commit atma.
7. Denetim senin işin (Claude). `oneri.json`'daki her seçilen numaranın asıl
   dosyasını kendin büyük aç ve "Seçim kuralları"na göre bak. Kurala uymayanı
   `sec`'ten çıkar, `red`'e ekle; emin değilsen çıkar. Kalanların sırasını ve
   alt metnini düzelt (alt metin Türkçe, görselde ne olduğunu söyleyen tek
   cümle). Sonucu `.radar-foto/karar.json`'a yaz:

   ```json
   { "<seri>/<tarih>": { "sec": [3, 1], "red": [2, 4, 5], "alt": ["kapak alt metni", "ikinci görselin alt metni"] } }
   ```

   `sec` 1 ile 3 arası numara, ilki kapak. Gemini'nin önermediği bir adayı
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
   bülten çıkmasa da bu adım çalışır. Çeviri modeli de `santral oner` ile
   seçilir, denetim yine Claude'da.
12. Kısa rapor: kaç bülten, kaçına görsel kondu, kaçında uygun görsel yok,
   öneriyi hangi kaynak ve model yaptı, denetimde kaç görsel elendi, kaç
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
