/**
 * Üretilmiş kapak deseni — Kapak.astro ve paylaşım görseli (OG PNG) ortak.
 * Başlıktan türeyen tohum -> dört desenden biri. Deterministik.
 */
export type Sekil = { t: 'c' | 'r' | 'p'; a: Record<string, string | number>; k: 'dolgu' | 'vurgu' | 'cizgi' | 'vurgu-cizgi' };

export function desen(tohum: string, W: number, H: number): Sekil[] {
  let h = 2166136261;
  for (const ch of tohum) { h ^= ch.codePointAt(0)!; h = Math.imul(h, 16777619); }
  let r = h >>> 0;
  const rnd = () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  const tur = (h >>> 0) % 4;
  const out: Sekil[] = [];
  if (tur === 0) {
    const cx = W * (0.55 + rnd() * 0.35), cy = H * (0.3 + rnd() * 0.6);
    for (let i = 9; i > 0; i--) out.push({ t: 'c', a: { cx: +cx.toFixed(0), cy: +cy.toFixed(0), r: +(i * (H / 7)).toFixed(0) }, k: i % 3 === 0 ? 'vurgu' : 'cizgi' });
  } else if (tur === 1) {
    const n = 18 + Math.floor(rnd() * 10), bw = W / n;
    for (let i = 0; i < n; i++) {
      const bh = H * (0.15 + rnd() * 0.75);
      out.push({ t: 'r', a: { x: +(i * bw + 3).toFixed(0), y: +(H - bh).toFixed(0), width: +(bw - 6).toFixed(0), height: +bh.toFixed(0), rx: 4 }, k: rnd() > 0.82 ? 'vurgu' : 'dolgu' });
    }
  } else if (tur === 2) {
    const s = 40;
    for (let x = s / 2; x < W; x += s) for (let y = s / 2; y < H; y += s) {
      const v = rnd();
      if (v > 0.45) out.push({ t: 'c', a: { cx: x, cy: y, r: +(3 + v * 9).toFixed(1) }, k: v > 0.93 ? 'vurgu' : 'dolgu' });
    }
  } else {
    for (let j = 0; j < 7; j++) {
      const y0 = H * (0.15 + j * 0.12), amp = 20 + rnd() * 50, f = 1 + rnd() * 2.5, ph = rnd() * 6;
      const d = Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${(i / 60 * W).toFixed(0)},${(y0 + Math.sin(i / 60 * Math.PI * 2 * f + ph) * amp).toFixed(0)}`).join('');
      out.push({ t: 'p', a: { d }, k: j === 3 ? 'vurgu-cizgi' : 'cizgi' });
    }
  }
  return out;
}

const kac = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

/** Başlığı satırlara böl (kelime sınırında). */
function satirla(metin: string, enFazla: number, satir: number): string[] {
  const out: string[] = []; let cur = '';
  for (const w of metin.split(/\s+/)) {
    if ((cur + ' ' + w).trim().length > enFazla && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  }
  if (cur) out.push(cur);
  if (out.length > satir) { out.length = satir; out[satir - 1] = out[satir - 1].replace(/\s*\S*$/, '') + '…'; }
  return out;
}

/** Paylaşım görseli (1200x630) için tek parça SVG; renkler parametre. */
export function ogSvg(o: { tohum: string; baslik: string; ust: string; alt: string; renk: { zemin: string; vurgu: string; metin: string; soluk: string } }): string {
  const W = 1200, H = 630, { renk } = o;
  const stil: Record<Sekil['k'], string> = {
    dolgu: `fill="${renk.vurgu}" fill-opacity=".14"`,
    vurgu: `fill="${renk.vurgu}" fill-opacity=".55"`,
    cizgi: `fill="none" stroke="${renk.vurgu}" stroke-opacity=".22" stroke-width="2"`,
    'vurgu-cizgi': `fill="none" stroke="${renk.vurgu}" stroke-opacity=".6" stroke-width="4"`,
  };
  const sekil = desen(o.tohum, W, H).map((s) => {
    const a = Object.entries(s.a).map(([k, v]) => `${k}="${v}"`).join(' ');
    return `<${s.t === 'c' ? 'circle' : s.t === 'r' ? 'rect' : 'path'} ${a} ${stil[s.k]}/>`;
  }).join('');
  const satirlar = satirla(o.baslik, 30, 3);
  const y0 = 300 - (satirlar.length - 1) * 34;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="${renk.zemin}"/>${sekil}
<rect x="48" y="48" width="${W - 96}" height="${H - 96}" rx="28" fill="${renk.zemin}" fill-opacity=".82"/>
<text x="96" y="132" font-family="DejaVu Sans, Arial, sans-serif" font-size="30" font-weight="700" fill="${renk.vurgu}">${kac(o.ust)}</text>
${satirlar.map((s, i) => `<text x="96" y="${y0 + i * 68}" font-family="DejaVu Serif, Georgia, serif" font-size="58" fill="${renk.metin}">${kac(s)}</text>`).join('')}
<text x="96" y="${H - 96}" font-family="DejaVu Sans, Arial, sans-serif" font-size="26" fill="${renk.soluk}">${kac(o.alt)}</text>
</svg>`;
}

/** Açık temanın renklerini tokens.css'ten okur — ham hex burada tutulmaz. */
export async function acikRenkler() {
  const { readFile } = await import('node:fs/promises');
  const css = await readFile(new URL('../styles/tokens.css', import.meta.url).pathname.replace('/dist/', '/src/'), 'utf8').catch(() => readFile('src/styles/tokens.css', 'utf8'));
  const al = (ad: string) => css.match(new RegExp(`--c-${ad}:\\s*(#[0-9a-fA-F]{3,8})`))?.[1] ?? '#000';
  return { zemin: al('surface'), vurgu: al('accent'), metin: al('text'), soluk: al('muted') };
}

export async function ogPng(o: { tohum: string; baslik: string; ust: string; alt: string }): Promise<Response> {
  const sharp = (await import('sharp')).default;
  const svg = ogSvg({ ...o, renk: await acikRenkler() });
  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true }).toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'content-type': 'image/png' } });
}
