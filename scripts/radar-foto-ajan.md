# Radar görsel işi (her gün 10:00, Cemal'in Mac'i, yerel Claude zamanlanmış işi)

Bu dosya Mac'teki yerel Claude Code zamanlanmış işinin talimatı. Zamanlamayı ve
son kontrolü Claude yapar; görsellere bakıp öneri çıkarma işi CLI ile
Antigravity'deki Gemini'ye verilir (ajan-secimi: yazan ile denetleyen farklı
aileden). Antigravity'nin kendi otomasyonu kullanılmaz.

Repo: `/Users/cemalonder/Dev/cmlonder-radar-foto` (yalnızca bu işe ayrılmış temiz kopya;
Cemal'in kendi çalışma klasörüne dokunma). `main` dalında çalış,
PR açma.

## Adımlar

1. `git switch main && git pull --rebase origin main`. Çalışma ağacı kirliyse
   dokunma, dur ve bunu rapor et.
2. `pnpm install --frozen-lockfile`
3. `node scripts/radar-foto.mjs hazirla --eksik`. "0 bülten" yazıyorsa iş
   bitti, "bugün yeni bülten yok" diye rapor et.
4. `node scripts/radar-foto.mjs topla`
5. `node scripts/radar-foto.mjs kontakt`
6. Öneriyi Gemini'ye yaptır. Önce kotaya bak:
   `curl -s --max-time 20 http://127.0.0.1:9998/api/durum`. Gemini havuzunda
   kotası rahat olan Antigravity hesabını seç (önce `agy-hesap2`), modeli o
   hesabın `models` listesindeki en güçlü Gemini olarak al. Komut biçimi
   (prompt `-p=` ile bitişik, `--model` ondan önce):

   ```bash
   agy-hesap2 --model <en güçlü gemini> -p="<aşağıdaki iş>"
   ```

   Gemini'ye verilecek iş: repo klasörü; `.radar-foto/kontakt/` sayfalarını ve
   gerektiğinde `.radar-foto/aday/<seri>/<tarih>/` içindeki asıl dosyaları
   aç; bültenin konusu için `src/content/radar/<seri>/<tarih>.md` başına bak;
   bu dosyanın "Seçim kuralları" bölümünü aynen uygula; sonucu
   `.radar-foto/oneri.json`'a karar.json biçiminde yaz; başka hiçbir dosyaya
   dokunma, commit atma. İki Antigravity hesabında da Gemini kotası yoksa
   aynı işi `codex exec -m <en güçlü model> -i <dosya> ... -- "<iş>" < /dev/null`
   ile ver.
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
11. Kısa rapor: kaç bülten, kaçına görsel kondu, kaçında uygun görsel yok,
   öneriyi hangi hesap ve model yaptı, denetimde kaç görsel elendi.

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
