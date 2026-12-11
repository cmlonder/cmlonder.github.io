#!/usr/bin/env node
/**
 * Radar bültenlerine gerçek fotoğraf bulma hattı.
 *
 * Dört adım, her biri ayrı çalışıyor çünkü ağ, göz ve repo ayrı yerlerde:
 *
 *   hazirla  (repo, ağ yok)   Her bülten için konu bilgisini çıkarır:
 *                             repo, arXiv no, Steam uygulaması, ürün adları,
 *                             gövdedeki bütün kaynak bağlantıları.
 *                             -> .radar-foto/girdi.json
 *
 *   topla    (ağ, bağımlılık yok, Node 18+)
 *                             girdi.json'daki her bülten için aday görselleri
 *                             indirir. Bulut sandbox'ı görsel sunucularına
 *                             çıkamadığı için bu adım Cemal'in Mac'inde
 *                             koşuyor; o yüzden yalnızca Node'un kendisi
 *                             yetiyor. macOS'ta `sips` varsa büyük
 *                             dosyaları 1600 px'e indirir.
 *                             -> .radar-foto/aday/<seri>/<tarih>/NN.<uzantı>
 *                             -> .radar-foto/aday/<seri>/<tarih>/aday.json
 *
 *   kontakt  (repo, sharp)    Adayları numaralı kontak sayfalarına dizer.
 *                             Her aday gözle kontrol edilmeden yayına
 *                             girmiyor: müstehcen hiçbir şey, kadın görünen
 *                             hiçbir kare, içki, kumar, domuz, put yok, stok ya da yapay görünen görsel
 *                             yok. Kontrolü yapan (insan ya da ajan)
 *                             .radar-foto/karar.json'a seçimini yazar:
 *                               { "<seri>/<tarih>": ["03", "01", "05"] }
 *                             ilk numara kapak, kalanlar gövdeye.
 *                             Reddedilen adaylar scripts/data/radar-foto-red.json'a
 *                             kaynak adresiyle gider; bir daha önerilmez.
 *
 *   yerlestir (repo, sharp)   Seçilenleri WebP'ye çevirip
 *                             public/radar/foto/<seri>/<tarih>/ altına
 *                             yazar, src/data/radar-foto.json'u günceller.
 *
 * Görsel sırası: (1) konunun kendi fotoğrafı ya da ekran görüntüsü
 * (README görseli, makale figürü, Steam ekranı, ürün sitesinin paylaşım
 * görseli), (2) şirketin ya da projenin logosu, (3) ikisi de yoksa
 * üretilmiş görsel (bu script üretmiyor; eksik listesini basıyor).
 *
 * Zamanlanmış iş için: `hazirla --eksik` yalnızca radar-foto.json'da
 * kaydı olmayan bültenleri alır, gerisi aynı.
 *
 * Kullanım:
 *   node scripts/radar-foto.mjs hazirla [--eksik]
 *   node scripts/radar-foto.mjs topla [girdi.json] [hedef-klasör]
 *   node scripts/radar-foto.mjs kontakt [aday-klasörü]
 *   node scripts/radar-foto.mjs sec [aday-klasörü] [karar.json]   (ANTHROPIC_API_KEY ister)
 *   node scripts/radar-foto.mjs yerlestir [aday-klasörü] [karar.json]
 *   node scripts/radar-foto.mjs eksik
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync, unlinkSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';

const KOK = '.radar-foto';
const MANIFEST = 'src/data/radar-foto.json';
const RED = 'scripts/data/radar-foto-red.json';
const PUBLIC = 'public/radar/foto';
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36';

const json = (p, varsayilan) => (existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : varsayilan);
const yaz = (p, v) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, JSON.stringify(v, null, 2) + '\n'); };

// ————————————————————————————————————————————————————————— hazirla

async function hazirla(argv) {
  const { parse } = await import('yaml');
  const sadeceEksik = argv.includes('--eksik');
  const manifest = json(MANIFEST, {});
  const dizin = 'src/content/radar';
  const girdi = [];
  for (const seri of readdirSync(dizin)) {
    if (!statSync(join(dizin, seri)).isDirectory()) continue;
    for (const f of readdirSync(join(dizin, seri)).filter((x) => /^\d{4}-\d{2}-\d{2}\.md$/.test(x))) {
      const id = `${seri}/${f.replace(/\.md$/, '')}`;
      if (sadeceEksik && manifest[id]) continue;
      const ham = readFileSync(join(dizin, seri, f), 'utf8');
      const m = ham.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
      if (!m) continue;
      const fm = parse(m[1]);
      const govde = m[2];
      const linkler = [...new Set([
        ...[...govde.matchAll(/href="(https?:[^"]+)"/g)].map((x) => x[1]),
        ...[...govde.matchAll(/\]\((https?:[^)\s]+)\)/g)].map((x) => x[1]),
      ])].map((u) => u.replace(/&amp;/g, '&'));
      const steam = [...new Set(linkler.map((u) => u.match(/store\.steampowered\.com\/app\/(\d+)/)?.[1]).filter(Boolean))];
      const repolar = [...new Set([
        fm.repo,
        ...linkler.map((u) => u.match(/^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)/)?.[1]),
      ].filter(Boolean).map((r) => r.replace(/\.git$/, '')))];
      // Solo bültenlerinde ürün adı başlıkta: "## Yapay zeka öncesi: Ad Soyad — Ürün"
      const urunler = [...govde.matchAll(/^##\s+[^\n:]+:\s*[^\n]*?—\s*([^\n]+)$/gm)].map((x) => x[1].trim());
      girdi.push({
        id, seri, tarih: f.slice(0, 10),
        baslik: fm.title, ozet: fm.summary,
        repo: fm.repo ?? null, repolar: repolar.slice(0, 4),
        arxiv: fm.arxiv ? String(fm.arxiv) : null,
        oyun: fm.game ?? null, steam,
        konular: [...(fm.subjects ?? []), ...urunler],
        linkler,
      });
    }
  }
  yaz(join(KOK, 'girdi.json'), girdi);
  console.log(`hazirla: ${girdi.length} bülten -> ${KOK}/girdi.json`);
}

// ————————————————————————————————————————————————————————— topla

async function al(url, tur = 'text', ms = 20000) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), ms);
  try {
    const r = await fetch(url, { headers: { 'user-agent': UA, accept: tur === 'text' ? 'text/html,application/json,*/*' : 'image/*,*/*' }, redirect: 'follow', signal: ac.signal });
    if (!r.ok) return null;
    if (tur === 'text') return { url: r.url, metin: await r.text(), tip: r.headers.get('content-type') ?? '' };
    const tip = r.headers.get('content-type') ?? '';
    const buf = Buffer.from(await r.arrayBuffer());
    return { url: r.url, buf, tip };
  } catch { return null; } finally { clearTimeout(t); }
}

const ROZET = /shields\.io|badge|badgen|travis-ci|codecov|coveralls|circleci|github\.com\/[^/]+\/[^/]+\/(actions|workflows)|deepwiki|discord|twitter\.com|x\.com\/intent|star-history|api\.star|contrib\.rocks|opencollective|buymeacoffee|ko-fi|sponsor|readme-typing|visitor|hits\.|komarev|wakatime|gitpod|colab\.research|deploy|vercel\.com\/button|herokucdn|producthunt\.com\/widgets|trendshift|repobeats|ossinsight|fossa|snyk|sonarcloud|bestpractices|scorecard|goreportcard|pkg\.go\.dev|godoc|npmjs|pypi|crates\.io|docs\.rs|emoji|gravatar/i;

function htmlGorselleri(metin, taban) {
  const cik = [];
  const ekle = (u, tur, not) => {
    if (!u) return;
    try { cik.push({ url: new URL(u.replace(/&amp;/g, '&'), taban).href, tur, not }); } catch {}
  };
  for (const m of metin.matchAll(/<meta[^>]+(?:property|name)=["'](og:image(?::secure_url)?|twitter:image(?::src)?)["'][^>]*>/gi)) {
    ekle(m[0].match(/content=["']([^"']+)["']/i)?.[1], 'paylasim', m[1]);
  }
  for (const m of metin.matchAll(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](og:image|twitter:image)["']/gi)) {
    ekle(m[1], 'paylasim', m[2]);
  }
  for (const m of metin.matchAll(/<link[^>]+rel=["'](apple-touch-icon[^"']*)["'][^>]*>/gi)) {
    ekle(m[0].match(/href=["']([^"']+)["']/i)?.[1], 'logo', m[1]);
  }
  return cik;
}

function readmeGorselleri(md, taban) {
  const cik = [];
  const ham = [
    ...[...md.matchAll(/!\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)].map((x) => x[1]),
    ...[...md.matchAll(/<img[^>]+src=["']([^"']+)["']/gi)].map((x) => x[1]),
    ...[...md.matchAll(/<source[^>]+srcset=["']([^"'\s]+)/gi)].map((x) => x[1]),
  ];
  for (const u of ham) {
    if (ROZET.test(u)) continue;
    let tam;
    try { tam = new URL(u, taban).href; } catch { continue; }
    tam = tam.replace(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/blob\//, 'https://raw.githubusercontent.com/$1/');
    tam = tam.replace(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/raw\//, 'https://raw.githubusercontent.com/$1/');
    cik.push({ url: tam, tur: 'readme', not: 'README görseli' });
  }
  return cik;
}

async function readme(repo) {
  for (const ad of ['README.md', 'readme.md', 'Readme.md', 'README.MD', 'docs/README.md']) {
    const taban = `https://raw.githubusercontent.com/${repo}/HEAD/${ad}`;
    const r = await al(taban);
    if (r?.metin) return { metin: r.metin, taban };
  }
  return null;
}

async function arxivFigurleri(no) {
  const r = await al(`https://arxiv.org/html/${no}`);
  if (!r?.metin || !/<figure|ltx_figure/.test(r.metin)) return [];
  const taban = r.url.endsWith('/') ? r.url : r.url + '/';
  const cik = [];
  for (const m of r.metin.matchAll(/<img[^>]+src=["']([^"']+\.(?:png|jpe?g|gif|webp))["'][^>]*>/gi)) {
    if (/ltx_centering|ltx_graphics|x\d+\.png|figure/i.test(m[0]) || /x\d+\.png/.test(m[1])) {
      // Yeni sürüm sayfalarında src "2312.07104v2/x.png" biçiminde ve /html/ köküne göre.
      const kok = /^\d{4}\.\d{4,5}v\d+\//.test(m[1]) ? 'https://arxiv.org/html/' : taban;
      try { cik.push({ url: new URL(m[1], kok).href, tur: 'figur', not: 'makale figürü' }); } catch {}
    }
  }
  return cik;
}

async function steamGorselleri(appid) {
  const r = await al(`https://store.steampowered.com/api/appdetails?appids=${appid}&l=english`);
  try {
    const d = JSON.parse(r.metin)[appid]?.data;
    if (!d) return [];
    const cik = [];
    for (const s of (d.screenshots ?? []).slice(0, 5)) cik.push({ url: s.path_full, tur: 'ekran', not: `Steam ekran görüntüsü (${d.name})` });
    if (d.header_image) cik.push({ url: d.header_image, tur: 'kapak', not: `Steam kapsülü (${d.name})` });
    return cik;
  } catch { return []; }
}

const sadelestir = (s) => String(s).toLowerCase()
  .normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/[^a-z0-9]/g, '');

/** Ürünün kendi sitesi: alan adı ürün adını taşıyan kaynak bağlantısı. */
function urunSiteleri(b) {
  const siteler = new Set();
  const adlar = b.konular.map(sadelestir).filter((x) => x.length >= 3);
  for (const u of b.linkler) {
    let h;
    try { h = new URL(u).hostname.replace(/^www\./, ''); } catch { continue; }
    const alan = sadelestir(h.split('.').slice(0, -1).join(''));
    if (/github\.com|reddit|youtube|twitter|x\.com|linkedin|medium|substack|indiehackers|steam|wikipedia|news\.ycombinator/.test(h)) continue;
    if (adlar.some((a) => alan.includes(a) || a.includes(alan))) siteler.add(new URL(u).origin + '/');
  }
  return [...siteler];
}

// Kaynak makalenin og:image'i çoğu zaman yayıncının logosu ya da varsayılan kartı.
const YAYINCI_LOGO = /logo|favicon|cropped-|site-icon|\/default[._-]|placeholder/i;

async function adaylar(b) {
  const liste = [];
  const ekle = (xs, oncelik) => xs.forEach((x) => liste.push({ ...x, oncelik }));

  if (b.seri === 'indie-postmortem') {
    for (const id of b.steam.slice(0, 2)) ekle(await steamGorselleri(id), 1);
  }
  if (b.arxiv) ekle(await arxivFigurleri(b.arxiv), 1);
  for (const repo of (b.seri === 'github-radar' ? b.repolar.slice(0, 1) : b.repolar.slice(0, 2))) {
    const rd = await readme(repo);
    if (rd) ekle(readmeGorselleri(rd.metin, rd.taban), b.seri === 'github-radar' ? 1 : 2);
  }
  for (const site of urunSiteleri(b).slice(0, 4)) {
    const r = await al(site);
    if (r?.metin) ekle(htmlGorselleri(r.metin, r.url), 1);
  }
  // Kaynak makalelerin paylaşım görselleri: çoğu zaman konunun kendi fotoğrafı
  // (kurucu, ekran, ofis). Gözden geçirilmeden yayına girmiyor.
  for (const u of b.linkler.filter((x) => !/arxiv\.org|github\.com|steampowered|steamdb|reddit\.com/.test(x)).slice(0, 8)) {
    const r = await al(u, 'text', 12000);
    if (r?.metin && /html/.test(r.tip)) ekle(htmlGorselleri(r.metin, r.url).filter((x) => x.tur === 'paylasim' && !YAYINCI_LOGO.test(x.url)).slice(0, 1).map((x) => ({ ...x, kaynakSayfa: u })), 2);
  }
  // Logo: sahibin GitHub avatarı.
  for (const repo of b.repolar.slice(0, 1)) {
    ekle([{ url: `https://github.com/${repo.split('/')[0]}.png?size=460`, tur: 'logo', not: 'GitHub avatarı' }], 3);
  }
  const gorulen = new Set();
  return liste
    .filter((x) => /^https?:/.test(x.url) && !gorulen.has(x.url) && gorulen.add(x.url))
    .sort((a, c) => a.oncelik - c.oncelik);
}

const UZANTI = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp', 'image/gif': '.gif', 'image/svg+xml': '.svg', 'image/avif': '.avif' };

function sipsIleKucult(dosya) {
  try {
    const jpg = dosya.replace(/\.\w+$/, '.jpg');
    execFileSync('sips', ['-Z', '1600', '-s', 'format', 'jpeg', '-s', 'formatOptions', '82', dosya, '--out', jpg], { stdio: 'ignore' });
    // Küçültülmüş kopya yazıldıysa aslını sil: aynı numarada iki dosya kalmasın.
    if (jpg !== dosya && existsSync(jpg)) unlinkSync(dosya);
    return jpg;
  } catch { return dosya; }
}

async function topla([girdiYolu = join(KOK, 'girdi.json'), hedef = join(KOK, 'aday')] = []) {
  const red = new Set(json(RED, []).map((x) => x.url ?? x));
  const girdi = json(girdiYolu, []);
  const sips = (() => { try { execFileSync('which', ['sips'], { stdio: 'ignore' }); return true; } catch { return false; } })();
  let say = 0;
  // Aynı anda dört bülten: siteleri boğmadan makul hız.
  const kuyruk = [...girdi];
  async function isci() {
    for (let b = kuyruk.shift(); b; b = kuyruk.shift()) {
      const klasor = join(hedef, b.seri, b.tarih);
      if (existsSync(join(klasor, 'aday.json'))) continue;
      mkdirSync(klasor, { recursive: true });
      const cik = [];
      for (const a of (await adaylar(b)).filter((x) => !red.has(x.url))) {
        if (cik.length >= 8) break;
        const r = await al(a.url, 'bin');
        if (!r?.buf || r.buf.length < 3000) continue;
        const tip = r.tip.split(';')[0].trim();
        const uz = UZANTI[tip] ?? (extname(new URL(r.url).pathname).toLowerCase() || '.bin');
        if (!/\.(png|jpe?g|webp|gif|svg|avif)$/.test(uz)) continue;
        const no = String(cik.length + 1).padStart(2, '0');
        let dosya = join(klasor, no + uz);
        writeFileSync(dosya, r.buf);
        if (sips && r.buf.length > 600_000 && uz !== '.svg' && uz !== '.gif') dosya = sipsIleKucult(dosya);
        cik.push({ no, dosya: dosya.split('/').pop(), url: a.url, tur: a.tur, not: a.not, kaynakSayfa: a.kaynakSayfa ?? null, oncelik: a.oncelik });
      }
      yaz(join(klasor, 'aday.json'), { id: b.id, adaylar: cik });
      console.log(`${++say}/${girdi.length} ${b.id}: ${cik.length} aday`);
    }
  }
  await Promise.all([isci(), isci(), isci(), isci()]);
}

// ————————————————————————————————————————————————————————— kontakt

/** Aday dosyası: taşıma sırasında uzantısı değişmiş olabilir (png -> jpg). */
function dosyaBul(klasor, x) {
  if (existsSync(join(klasor, x.dosya))) return join(klasor, x.dosya);
  const f = readdirSync(klasor).find((d) => d.startsWith(x.no + '.') && !d.endsWith('.json'));
  return f ? join(klasor, f) : null;
}

async function kontakt([hedef = join(KOK, 'aday')] = []) {
  const sharp = (await import('sharp')).default;
  const cikis = join(KOK, 'kontakt');
  mkdirSync(cikis, { recursive: true });
  const H = 230, W = 300, SUTUN = 6;
  for (const seri of readdirSync(hedef).sort()) {
    const bultenler = readdirSync(join(hedef, seri)).sort();
    for (let i = 0; i < bultenler.length; i += 4) {
      const parca = bultenler.slice(i, i + 4);
      const kareler = [];
      let satir = 0;
      for (const t of parca) {
        const a = json(join(hedef, seri, t, 'aday.json'), { adaylar: [] }).adaylar;
        for (let k = 0; k < Math.max(1, a.length); k++) {
          const x = a[k];
          const sx = (k % SUTUN) * W, sy = (satir + Math.floor(k / SUTUN)) * (H + 24);
          let img;
          if (x) {
            try {
              img = await sharp(dosyaBul(join(hedef, seri, t), x), { density: 96, animated: false })
                .resize(W - 8, H - 8, { fit: 'contain', background: '#ddd' }).png().toBuffer();
            } catch { img = null; }
          }
          const etiket = Buffer.from(`<svg width="${W}" height="24"><rect width="100%" height="100%" fill="#111"/><text x="4" y="17" font-size="15" font-family="Helvetica" fill="#fff">${t} #${x?.no ?? '--'} ${x?.tur ?? 'aday yok'}</text></svg>`);
          kareler.push({ input: etiket, left: sx, top: sy });
          if (img) kareler.push({ input: img, left: sx + 4, top: sy + 28 });
        }
        satir += Math.ceil(Math.max(1, a.length) / SUTUN);
      }
      await sharp({ create: { width: W * SUTUN, height: satir * (H + 24), channels: 3, background: '#fff' } })
        .composite(kareler).jpeg({ quality: 70 }).toFile(join(cikis, `${seri}-${String(i / 4 + 1).padStart(2, '0')}.jpg`));
    }
  }
  console.log(`kontakt: ${cikis}/`);
}

// ————————————————————————————————————————————————————————— yerlestir

async function yerlestir([hedef = join(KOK, 'aday'), kararYolu = join(KOK, 'karar.json')] = []) {
  const sharp = (await import('sharp')).default;
  const karar = json(kararYolu, {});
  const manifest = json(MANIFEST, {});
  const red = json(RED, []);
  const redUrl = new Set(red.map((x) => x.url));
  let yeni = 0;
  for (const [id, secim] of Object.entries(karar)) {
    const [seri, tarih] = id.split('/');
    const a = json(join(hedef, seri, tarih, 'aday.json'), null);
    if (!a) { console.warn(`yerlestir: ${id} aday.json yok`); continue; }
    const secilen = (secim.sec ?? secim).map((n) => a.adaylar.find((x) => x.no === n)).filter(Boolean);
    for (const x of a.adaylar) {
      if (!secilen.includes(x) && (secim.red ?? []).includes(x.no) && !redUrl.has(x.url)) {
        red.push({ url: x.url, id, neden: 'kontrolde elendi' }); redUrl.add(x.url);
      }
    }
    const out = join(PUBLIC, seri, tarih);
    mkdirSync(out, { recursive: true });
    const kayit = [];
    for (const [i, x] of secilen.entries()) {
      const ad = String(i + 1).padStart(2, '0');
      const kaynak = sharp(dosyaBul(join(hedef, seri, tarih), x), { density: 144, animated: false }).flatten({ background: '#ffffff' });
      const meta = await kaynak.clone().metadata();
      const genis = Math.min(1200, meta.width ?? 1200);
      const buyuk = await kaynak.clone().resize({ width: genis, withoutEnlargement: true }).webp({ quality: 74 }).toBuffer({ resolveWithObject: true });
      writeFileSync(join(out, `${ad}.webp`), buyuk.data);
      await kaynak.clone().resize({ width: Math.min(560, genis), withoutEnlargement: true }).webp({ quality: 70 }).toFile(join(out, `${ad}@560.webp`));
      kayit.push({
        src: `/radar/foto/${seri}/${tarih}/${ad}.webp`,
        w: buyuk.info.width, h: buyuk.info.height,
        tur: x.tur,
        alt: (secim.alt ?? [])[i] ?? x.not ?? '',
        kaynak: x.kaynakSayfa ?? x.url,
        uretildi: x.tur === 'uretilmis' || undefined,
      });
    }
    if (kayit.length) { manifest[id] = kayit; yeni++; }
    // Boş seçim = denendi, uygun görsel yok; ertesi gün yeniden denenmez.
    else if (!manifest[id]) manifest[id] = [];
  }
  const sirali = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
  yaz(MANIFEST, sirali);
  yaz(RED, red);
  console.log(`yerlestir: ${yeni} bülten güncellendi, toplam ${Object.keys(sirali).length}`);
}

function eksik() {
  const manifest = json(MANIFEST, {});
  const dizin = 'src/content/radar';
  const yok = [];
  for (const seri of readdirSync(dizin)) {
    if (!statSync(join(dizin, seri)).isDirectory()) continue;
    for (const f of readdirSync(join(dizin, seri)).filter((x) => x.endsWith('.md'))) {
      const id = `${seri}/${f.replace(/\.md$/, '')}`;
      if (!manifest[id]?.length) yok.push(id);
    }
  }
  console.log(yok.join('\n') || 'eksik yok');
  console.log(`${yok.length} bültenin fotoğrafı yok`);
}

// ————————————————————————————————————————————————————————— sec (Claude ile kontrol)
//
// Zamanlanmış iş için elle bakmanın yerini tutar: her bültenin adaylarını
// Claude'a görsel olarak gösterir, kurallara göre seçip eler, karar.json yazar.
// ANTHROPIC_API_KEY yoksa hiçbir şey seçmez (kontrolsüz görsel konmaz).
// Hiç uygun görsel çıkmayan bülten manifest'e boş liste olarak yazılır, ertesi
// gün yeniden denenmez (hazirla --eksik onu atlar).

const KURAL = `Kişisel bir blogun Radar bölümündeki bir bülten için görsel seçiyorsun.
Sana bültenin konusu ve numaralı aday görseller veriliyor. Görevin:

1. Konuyla gerçekten ilgili 1 ile 3 arası görsel seç. İlki kapak olacak, en iyisini başa koy.
2. Şunları KESİNLİKLE ele (red listesine yaz):
   - Kadın ya da kız çocuğu görünen her görsel: fotoğraf, çizim, oyun karakteri, avatar,
     heykel, küçücük bir profil resmi, arka planda bir figür bile olsa. Emin değilsen ele.
     Ürün ekranı, şablon galerisi, telefon ekranı ya da kalabalık oyun sahnesindeki küçük
     fotoğraf ve figürler de dahil.
   - Müstehcen, çıplaklık içeren ya da imalı her şey.
   - Ehl-i Sünnet ölçüsüne aykırı her şey: içki (şişe, kadeh, bar, bira, kokteyl), kumar
     (kumarhane, slot makinesi, rulet, poker, bahis, "jackpot"), domuz (kumbara domuzu dahil),
     put, iblis ya da tanrı figürü, başka dinlere ait ibadet yeri ve sembolü.
   - Konuyla ilgisiz stok fotoğraf, yapay zekâ üretimi gibi duran parlak illüstrasyonlar,
     yalnızca metin olan kartlar (daha iyisi varsa), bozuk ya da boş görseller,
     aynı görselin kopyası.
3. Tercih sırası: konunun kendi görseli (ürün ekranı, README görseli, makale figürü,
   oyun ekranı ya da kapak), sonra şirketin ya da projenin logosu.
4. Her seçilen görsel için kısa, doğal Türkçe bir alt metni yaz: görselde ne var.

Uygun görsel yoksa sec boş kalsın. Kural dışı bir görseli seçmektense hiç seçmemek iyidir.`;

const SEMA = {
  type: 'object',
  properties: {
    sec: { type: 'array', items: { type: 'string' }, description: 'Seçilen aday numaraları, ilki kapak' },
    alt: { type: 'array', items: { type: 'string' }, description: 'sec ile aynı sırada Türkçe alt metinleri' },
    red: { type: 'array', items: { type: 'string' }, description: 'Kurala uymadığı için elenen aday numaraları' },
    not: { type: 'string', description: 'Kısa gerekçe' },
  },
  required: ['sec', 'alt', 'red', 'not'],
  additionalProperties: false,
};

async function sec([hedef = join(KOK, 'aday'), kararYolu = join(KOK, 'karar.json')] = []) {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn('sec: ANTHROPIC_API_KEY yok, görsel seçilmedi');
    return;
  }
  const sharp = (await import('sharp')).default;
  const Anthropic = (await import('@anthropic-ai/sdk')).default;
  const client = new Anthropic();
  const girdi = json(join(KOK, 'girdi.json'), []);
  const manifest = json(MANIFEST, {});
  const karar = {};
  let bos = 0;
  for (const g of girdi) {
    const klasor = join(hedef, g.seri, g.tarih);
    const a = json(join(klasor, 'aday.json'), null);
    if (!a) { console.warn(`sec: ${g.id} toplanmamış, atlandı`); continue; }
    const adaylar = a.adaylar.filter((x) => dosyaBul(klasor, x));
    if (!adaylar.length) { manifest[g.id] = []; bos++; console.log(`sec: ${g.id} aday yok`); continue; }
    const icerik = [{
      type: 'text',
      text: `Bülten: ${g.baslik}\nÖzet: ${g.ozet ?? ''}\nKonular: ${(g.konular ?? []).join(', ')}${g.repo ? `\nRepo: ${g.repo}` : ''}`,
    }];
    for (const x of adaylar.slice(0, 10)) {
      let buf;
      try {
        buf = await sharp(dosyaBul(klasor, x), { density: 96, animated: false })
          .flatten({ background: '#ffffff' }).resize({ width: 900, height: 900, fit: 'inside', withoutEnlargement: true })
          .jpeg({ quality: 78 }).toBuffer();
      } catch { continue; }
      icerik.push({ type: 'text', text: `Aday ${x.no} (${x.tur}, kaynak: ${new URL(x.kaynakSayfa ?? x.url).hostname})` });
      icerik.push({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: buf.toString('base64') } });
    }
    let cevap;
    try {
      const r = await client.beta.messages.create({
        model: 'claude-opus-5-5',
        max_tokens: 16000,
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        output_config: { effort: 'medium', format: { type: 'json_schema', schema: SEMA } },
        system: KURAL,
        messages: [{ role: 'user', content: icerik }],
      });
      if (r.stop_reason === 'refusal') { console.warn(`sec: ${g.id} reddedildi`); continue; }
      const metin = r.content.find((b) => b.type === 'text')?.text;
      cevap = JSON.parse(metin);
    } catch (e) {
      console.warn(`sec: ${g.id} hata: ${e.message}`);
      continue; // ertesi gün yeniden denenir
    }
    const gecerli = new Set(adaylar.map((x) => x.no));
    const secilen = cevap.sec.filter((n) => gecerli.has(n)).slice(0, 3);
    if (!secilen.length) { manifest[g.id] = []; bos++; console.log(`sec: ${g.id} uygun görsel yok (${cevap.not})`); continue; }
    karar[g.id] = { sec: secilen, red: cevap.red.filter((n) => gecerli.has(n)), alt: cevap.alt };
    console.log(`sec: ${g.id} -> ${secilen.join(' ')} | red: ${karar[g.id].red.join(' ')}`);
  }
  yaz(kararYolu, karar);
  yaz(MANIFEST, Object.fromEntries(Object.entries(manifest).sort(([x], [y]) => x.localeCompare(y))));
  console.log(`sec: ${Object.keys(karar).length} bülten seçildi, ${bos} bültende uygun görsel yok`);
}

const [komut, ...arg] = process.argv.slice(2);
const KOMUT = { hazirla, topla, kontakt, sec, yerlestir, eksik };
if (!KOMUT[komut]) {
  console.error('kullanım: node scripts/radar-foto.mjs hazirla|topla|kontakt|sec|yerlestir|eksik');
  process.exit(1);
}
await KOMUT[komut](arg);
