# Radar görsel işi (her gün 10:00, Cemal'in Mac'i, Multica)

Bu dosya Multica'daki zamanlanmış ajanın talimatı. Ajan Claude; seçimi API
anahtarıyla değil, görselleri kendi gözüyle açarak yapıyor.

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
5. `node scripts/radar-foto.mjs kontakt` ve `.radar-foto/kontakt/` altındaki
   her sayfayı aç. Emin olmadığın her kareyi
   `.radar-foto/aday/<seri>/<tarih>/` içindeki asıl dosyadan büyük aç.
   Bültenin konusunu anlamak için `src/content/radar/<seri>/<tarih>.md`
   dosyasının başına bak.
6. Seçimini `.radar-foto/karar.json`'a yaz:

   ```json
   { "<seri>/<tarih>": { "sec": [3, 1], "red": [2, 4, 5], "alt": ["kapak alt metni", "ikinci görselin alt metni"] } }
   ```

   `sec` 1 ile 3 arası numara, ilki kapak. `alt` Türkçe, görselde ne
   olduğunu söyleyen tek cümle. Uygun görsel yoksa `"sec": []` yaz; o bülten
   bir daha denenmez.
7. `node scripts/radar-foto.mjs yerlestir`
8. `pnpm build`. Patlarsa commit atma, hatayı rapor et.
9. Değişiklik varsa:
   `git add public/radar/foto src/data/radar-foto.json scripts/data/radar-foto-red.json`,
   Türkçe commit mesajı ("Radar görselleri: N bülten"), `git push origin main`.
   Push reddedilirse `git pull --rebase origin main` ve tekrar dene. Deploy
   push'la kendiliğinden başlıyor.
10. Kısa rapor: kaç bülten, kaçına görsel kondu, kaçında uygun görsel yok.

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
