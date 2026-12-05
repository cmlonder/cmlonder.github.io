/**
 * RIGGED oyuncağının fiziği. Bilerek küçük ve saf: sabit 1/60 sn adım,
 * rastgelelik yok, Date.now yok. Aynı düzenek her cihazda aynı sonucu
 * veriyor; RIGGED'in asıl derdi de buydu.
 */
export type Seg = { a: [number, number]; b: [number, number] };
export type Tampon = { x: number; y: number; r: number };
export type Duzenek = {
  ad: string;
  top: { x: number; y: number; vx: number };
  rampalar: Seg[];
  tamponlar: Tampon[];
  hedef: { x: number; y: number; w: number; h: number };
};
export type Durum = { x: number; y: number; vx: number; vy: number; t: number; bitti: false | 'girdi' | 'kacti' };

export const DUNYA = { w: 600, h: 360 };
export const ADIM = 1 / 60;
const G = 900, R = 9, SEKME = 0.32, SURTUNME = 0.995;

export const baslat = (d: Duzenek): Durum => ({ x: d.top.x, y: d.top.y, vx: d.top.vx, vy: 0, t: 0, bitti: false });

/** Hedef kabın duvarları da birer rampa. */
export const kapDuvarlari = (h: Duzenek['hedef']): Seg[] => [
  { a: [h.x, h.y], b: [h.x, h.y + h.h] },
  { a: [h.x, h.y + h.h], b: [h.x + h.w, h.y + h.h] },
  { a: [h.x + h.w, h.y + h.h], b: [h.x + h.w, h.y] },
];

function carp(s: Durum, nx: number, ny: number, derin: number) {
  s.x += nx * derin; s.y += ny * derin;
  const vn = s.vx * nx + s.vy * ny;
  if (vn < 0) {
    s.vx -= (1 + SEKME) * vn * nx; s.vy -= (1 + SEKME) * vn * ny;
    s.vx *= SURTUNME; s.vy *= SURTUNME;
  }
}

export function adim(d: Duzenek, s: Durum): Durum {
  if (s.bitti) return s;
  const n = { ...s };
  n.vy += G * ADIM;
  n.x += n.vx * ADIM; n.y += n.vy * ADIM;
  for (const seg of [...d.rampalar, ...kapDuvarlari(d.hedef)]) {
    const [ax, ay] = seg.a, [bx, by] = seg.b;
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    const u = Math.max(0, Math.min(1, ((n.x - ax) * dx + (n.y - ay) * dy) / L2));
    const px = ax + u * dx, py = ay + u * dy;
    const ex = n.x - px, ey = n.y - py, m = Math.hypot(ex, ey);
    if (m < R && m > 1e-6) carp(n, ex / m, ey / m, R - m);
  }
  for (const t of d.tamponlar) {
    const ex = n.x - t.x, ey = n.y - t.y, m = Math.hypot(ex, ey);
    if (m < R + t.r && m > 1e-6) { carp(n, ex / m, ey / m, R + t.r - m); n.vx *= 1.25; n.vy *= 1.25; }
  }
  n.t = s.t + ADIM;
  const h = d.hedef;
  if (n.x > h.x && n.x < h.x + h.w && n.y > h.y + 4 && n.y < h.y + h.h && Math.hypot(n.vx, n.vy) < 60) n.bitti = 'girdi';
  else if (n.y > DUNYA.h + 40 || n.x < -40 || n.x > DUNYA.w + 40 || n.t > 9) n.bitti = 'kacti';
  return n;
}

export function sonuc(d: Duzenek): Durum['bitti'] {
  let s = baslat(d);
  while (!s.bitti) s = adim(d, s);
  return s.bitti;
}

export const TOP_YARICAP = R;

export const DUZENEKLER: Duzenek[] = [
  {
    ad: 'Merdiven',
    top: { x: 50, y: 30, vx: 40 },
    rampalar: [
      { a: [20, 70], b: [230, 130] },
      { a: [250, 170], b: [430, 215] },
      { a: [300, 300], b: [450, 330] },
    ],
    tamponlar: [],
    hedef: { x: 470, y: 270, w: 70, h: 60 },
  },
  {
    ad: 'Tampon',
    top: { x: 40, y: 30, vx: 60 },
    rampalar: [
      { a: [10, 80], b: [250, 170] },
      { a: [440, 150], b: [560, 120] },
    ],
    tamponlar: [{ x: 330, y: 240, r: 20 }],
    hedef: { x: 440, y: 270, w: 70, h: 60 },
  },
  {
    ad: 'Atlama',
    top: { x: 40, y: 30, vx: 30 },
    rampalar: [
      { a: [10, 60], b: [260, 220] },
      { a: [260, 220], b: [320, 205] },
    ],
    tamponlar: [],
    hedef: { x: 450, y: 270, w: 70, h: 60 },
  },
  {
    ad: 'Huni',
    top: { x: 300, y: 20, vx: -5 },
    rampalar: [
      { a: [150, 110], b: [280, 170] },
      { a: [450, 110], b: [320, 170] },
      { a: [120, 230], b: [260, 280] },
    ],
    tamponlar: [{ x: 300, y: 215, r: 14 }],
    hedef: { x: 265, y: 285, w: 70, h: 50 },
  },
];
