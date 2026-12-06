#!/usr/bin/env node
/**
 * GitHub App'i tek tıkla açıp dört değeri worker'a secret olarak verir.
 *
 *   node kur.mjs https://vurgu.<hesap>.workers.dev
 *
 * GitHub'ın "manifest" akışı: tarayıcıda hazır doldurulmuş bir form açılıyor,
 * "Create GitHub App" deniyor, GitHub yerel sunucuya bir kod döndürüyor, kod
 * App ID / Client ID / client secret / private key ile değiştiriliyor ve
 * hepsi doğrudan `wrangler secret put`'a gidiyor. Hiçbiri ekrana basılmıyor,
 * diske yazılmıyor. Sonda uygulamayı depoya kurma sayfası açılıyor.
 */
import http from 'node:http';
import { spawn, execFile } from 'node:child_process';
import { randomBytes } from 'node:crypto';

const worker = (process.argv[2] ?? '').replace(/\/$/, '');
if (!/^https:\/\/[\w.-]+$/.test(worker)) {
  console.error('Kullanım: node kur.mjs https://vurgu.<hesap>.workers.dev');
  process.exit(1);
}
const PORT = 3999;
const durum = randomBytes(12).toString('hex');
const ad = process.argv[3] ?? 'cmlonder-yorum';

const manifest = {
  name: ad,
  url: 'https://cmlonder.com',
  description: 'cmlonder.com üzerindeki vurgu yorumları',
  callback_urls: [`${worker}/v1/geri`],
  redirect_url: `http://localhost:${PORT}/donus`,
  public: false,
  request_oauth_on_install: false,
  hook_attributes: { url: `${worker}/kanca`, active: false },
  default_permissions: { discussions: 'write', metadata: 'read' },
  default_events: [],
};

const ac = (u) => execFile(process.platform === 'darwin' ? 'open' : 'xdg-open', [u]);
const kacis = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function secret(adi, deger) {
  return new Promise((tamam, hata) => {
    const p = spawn('npx', ['wrangler', 'secret', 'put', adi], { stdio: ['pipe', 'inherit', 'inherit'] });
    p.stdin.end(deger);
    p.on('exit', (k) => (k === 0 ? tamam() : hata(new Error(`${adi} yazılamadı (${k})`))));
  });
}

const sunucu = http.createServer(async (req, res) => {
  const u = new URL(req.url, `http://localhost:${PORT}`);
  if (u.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`<!doctype html><meta charset="utf-8"><title>GitHub App</title>
      <form id="f" method="post" action="https://github.com/settings/apps/new?state=${durum}">
        <input type="hidden" name="manifest" value="${kacis(JSON.stringify(manifest))}">
        <button>GitHub'a git</button>
      </form><script>document.getElementById('f').submit()</script>`);
    return;
  }
  if (u.pathname === '/donus') {
    if (u.searchParams.get('state') !== durum || !u.searchParams.get('code')) {
      res.writeHead(400); res.end('Beklenmeyen dönüş.'); return;
    }
    try {
      const r = await fetch(`https://api.github.com/app-manifests/${u.searchParams.get('code')}/conversions`, {
        method: 'POST', headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'cmlonder-vurgu-kur' },
      });
      if (!r.ok) throw new Error(`GitHub ${r.status}`);
      const app = await r.json();
      await secret('APP_ID', String(app.id));
      await secret('CLIENT_ID', app.client_id);
      await secret('CLIENT_SECRET', app.client_secret);
      await secret('APP_PRIVATE_KEY', app.pem);
      const kur = `${app.html_url}/installations/new`;
      res.writeHead(302, { Location: kur }); res.end();
      console.log(`\nUygulama açıldı: ${app.html_url}\nSecret'lar worker'a yazıldı.\nAçılan sayfada yalnızca cmlonder.github.io deposunu seçip Install de.`);
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end(String(e));
      console.error(e);
      process.exitCode = 1;
    }
    setTimeout(() => sunucu.close(), 500);
  }
});

sunucu.listen(PORT, () => {
  console.log(`Tarayıcı açılıyor. GitHub'da "Create GitHub App for ${ad}" düğmesine bas.`);
  ac(`http://localhost:${PORT}/`);
});
