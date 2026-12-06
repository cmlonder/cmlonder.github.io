# vurgu: vurgu yorumlarının ara katmanı

Okur metinde bir yeri seçip yorum bıraktığında yorum repodaki GitHub
Discussions'a, okurun kendi GitHub hesabıyla yazılıyor. Statik site bunu tek
başına yapamıyor (GraphQL token istiyor, OAuth kod takası istemci sırrı
istiyor); bu worker o iki işi yapıyor, kendisi hiçbir şey saklamıyor.

Sayfa başına bir tartışma açılıyor, başlığı sayfanın yolu (`/tr/now/<slug>`).
Kategori giscus'unkiyle aynı (Announcements); orada tartışmayı yalnızca
uygulama açabiliyor, okur sadece yorum yazabiliyor. İstenmeyen yorumu
GitHub'da gizlemek (Hide) yeterli, worker gizlenen yorumu göstermiyor.

## Kurulum (bir kere)

1. Worker'ı yayına al, adresini öğren:

   ```bash
   cd workers/vurgu
   npx wrangler login
   npx wrangler deploy        # çıktıdaki https://vurgu.<hesap>.workers.dev adresi
   ```

2. Kısa yol: `node kur.mjs https://vurgu.<hesap>.workers.dev`. Tarayıcıda hazır
   doldurulmuş GitHub App formu açılıyor, "Create" ve ardından depoyu seçip
   "Install" demek yetiyor; dört değer doğrudan worker'a secret olarak gidiyor.
   Bu yolla açılan uygulamada okur token'ı 8 saatte doluyor, worker 401 dönünce
   istemci okuru yeniden giriş penceresine gönderiyor. 3. ve 4. adımlar elle
   yapmak isteyen için.

   Elle: GitHub App aç: https://github.com/settings/apps/new
   - GitHub App name: boşta olan herhangi bir ad (giriş ekranında okur bunu görüyor)
   - Homepage URL: `https://cmlonder.com`
   - Callback URL: `https://vurgu.<hesap>.workers.dev/v1/geri`
   - "Expire user authorization tokens" işaretini kaldır
   - Webhook altında "Active" işaretini kaldır
   - Permissions → Repository permissions → Discussions: Read and write
   - Where can this GitHub App be installed: Only on this account

3. Uygulama sayfasında:
   - "App ID" ve "Client ID" değerlerini not et
   - "Generate a new client secret" ile sırrı al
   - En altta "Generate a private key" ile `.pem` dosyasını indir
   - Soldan "Install App" → yalnızca `cmlonder.github.io` deposu

4. Değerleri worker'a ver ve yeniden yayınla:

   ```bash
   npx wrangler secret put APP_ID
   npx wrangler secret put CLIENT_ID
   npx wrangler secret put CLIENT_SECRET
   npx wrangler secret put APP_PRIVATE_KEY < ~/Downloads/<uygulama>.private-key.pem
   npx wrangler deploy
   ```

5. `src/config.ts` → `VURGU.api` alanına worker adresini yaz. Boşken sitede
   hiçbir şey görünmüyor.

## Uç noktalar

| Yol | Ne |
|---|---|
| `GET /v1/vurgular?k=<yol>&k=...` | sayfadaki vurgular, 30 sn önbellek |
| `GET /v1/giris?donus=<url>` | GitHub girişi (açılır pencere ya da yönlendirme) |
| `GET /v1/geri` | OAuth dönüşü |
| `POST /v1/vurgu` | yorum yaz, `Authorization: Bearer <okurun token'ı>` |

Yorum gövdesi GitHub'da da okunuyor: alıntı, yorum, sonda gizli çapa
`<!-- vurgu:{"q":..,"p":..,"s":..} -->` (alıntı, önündeki ve arkasındaki
32 karakter).
