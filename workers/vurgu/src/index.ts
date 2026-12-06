/**
 * Vurgu yorumları için küçük ara katman (Cloudflare Worker).
 *
 * Statik site GitHub'a doğrudan yazamıyor: Discussions yalnızca GraphQL ile
 * okunuyor, o da token istiyor; OAuth kod takası istemci sırrı istiyor.
 * Bu worker üç işi yapıyor ve başka bir şey saklamıyor:
 *
 *   GET  /v1/vurgular?k=/tr/now/a/&k=...  sayfadaki vurgular (uygulama token'ıyla)
 *   GET  /v1/giris?donus=<url>            GitHub ile giriş (açılır pencere)
 *   GET  /v1/geri                         OAuth dönüşü, token'ı siteye postMessage'la verir
 *   POST /v1/vurgu                        yorum yaz (okurun kendi token'ıyla, okurun adına)
 *
 * Her sayfa (anahtar = kalıcı adresin yolu) bir Discussion. Başlık yolun
 * kendisi ve gövdede giscus'un strict eşleşmesindeki sha1 işareti var; yani
 * aynı tartışmayı ileride sayfa altındaki giscus kutusu da buluyor.
 * Yorum gövdesi GitHub'da da okunur kalıyor: alıntı, yorum, gizli çapa.
 */

export interface Env {
  APP_ID: string;
  APP_PRIVATE_KEY: string;     // secret, GitHub'ın verdiği .pem olduğu gibi
  CLIENT_ID: string;
  CLIENT_SECRET: string;       // secret
  REPO: string;                // sahip/ad
  CATEGORY_ID: string;         // Discussions kategorisi (giscus ile aynı)
  ORIGINS: string;             // virgülle: https://cmlonder.com,http://localhost:4321
  KEY_PREFIX: string;          // yalnızca bu önekle başlayan anahtarlar: /tr/
}

const GQL = 'https://api.github.com/graphql';
const UA = 'cmlonder-vurgu';
const ISARET = /<!--\s*vurgu:(\{[\s\S]*?\})\s*-->/g;

// ── Yardımcılar ────────────────────────────────────────────────────────────

const izinli = (env: Env, origin: string | null) =>
  !!origin && env.ORIGINS.split(',').map((s) => s.trim()).includes(origin);

function cors(env: Env, req: Request, h: Headers = new Headers()) {
  const o = req.headers.get('Origin');
  if (izinli(env, o)) {
    h.set('Access-Control-Allow-Origin', o!);
    h.set('Vary', 'Origin');
    h.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    h.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    h.set('Access-Control-Max-Age', '86400');
  }
  return h;
}

function json(env: Env, req: Request, veri: unknown, durum = 200, ek: Record<string, string> = {}) {
  const h = cors(env, req, new Headers({ 'Content-Type': 'application/json; charset=utf-8', ...ek }));
  return new Response(JSON.stringify(veri), { status: durum, headers: h });
}

const b64url = (b: ArrayBuffer | Uint8Array | string) => {
  const s = typeof b === 'string' ? b : String.fromCharCode(...new Uint8Array(b instanceof Uint8Array ? b : new Uint8Array(b)));
  return btoa(s).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
};

async function sha1(s: string) {
  const d = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

// ── GitHub App kimliği ─────────────────────────────────────────────────────
// GitHub .pem'i PKCS#1 veriyor, WebCrypto PKCS#8 istiyor: DER'i elle sarıyoruz,
// okurdan ya da Cemal'den openssl adımı istemesin.

function derUzunluk(n: number) {
  if (n < 0x80) return [n];
  const b: number[] = [];
  while (n > 0) { b.unshift(n & 0xff); n >>= 8; }
  return [0x80 | b.length, ...b];
}
function pkcs1to8(pkcs1: Uint8Array) {
  const algo = [0x30, 0x0d, 0x06, 0x09, 0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x01, 0x05, 0x00];
  const octet = [0x04, ...derUzunluk(pkcs1.length)];
  const govde = [0x02, 0x01, 0x00, ...algo, ...octet];
  const toplam = govde.length + pkcs1.length;
  const out = new Uint8Array([0x30, ...derUzunluk(toplam), ...govde, ...pkcs1]);
  return out;
}
async function anahtar(pem: string) {
  const pkcs1 = !pem.includes('BEGIN PRIVATE KEY');
  const ham = Uint8Array.from(atob(pem.replace(/-----[^-]+-----|\s+/g, '')), (c) => c.charCodeAt(0));
  return crypto.subtle.importKey('pkcs8', pkcs1 ? pkcs1to8(ham) : ham,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
}

let kurulum: { token: string; bitis: number } | null = null;

async function uygulamaToken(env: Env) {
  if (kurulum && kurulum.bitis - Date.now() > 60_000) return kurulum.token;
  const simdi = Math.floor(Date.now() / 1000);
  const ust = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const yuk = b64url(JSON.stringify({ iat: simdi - 60, exp: simdi + 540, iss: env.APP_ID }));
  const imza = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', await anahtar(env.APP_PRIVATE_KEY), new TextEncoder().encode(`${ust}.${yuk}`));
  const jwt = `${ust}.${yuk}.${b64url(imza)}`;
  const h = { Authorization: `Bearer ${jwt}`, Accept: 'application/vnd.github+json', 'User-Agent': UA };
  const kur = await fetch(`https://api.github.com/repos/${env.REPO}/installation`, { headers: h });
  if (!kur.ok) throw new Error(`kurulum bulunamadı: ${kur.status}`);
  const { id } = await kur.json() as { id: number };
  const t = await fetch(`https://api.github.com/app/installations/${id}/access_tokens`, { method: 'POST', headers: h });
  if (!t.ok) throw new Error(`kurulum token'ı alınamadı: ${t.status}`);
  const v = await t.json() as { token: string; expires_at: string };
  kurulum = { token: v.token, bitis: Date.parse(v.expires_at) };
  return v.token;
}

async function gql<T>(token: string, query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const r = await fetch(GQL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': UA },
    body: JSON.stringify({ query, variables }),
  });
  if (r.status === 401) throw Object.assign(new Error('yetkisiz'), { durum: 401 });
  const v = await r.json() as { data?: T; errors?: { message: string }[] };
  if (v.errors?.length) throw new Error(v.errors.map((e) => e.message).join('; '));
  return v.data as T;
}

// ── Tartışma bulma ─────────────────────────────────────────────────────────
// Arama dizini yeni açılan tartışmayı geç görüyor ve aynı sayfaya ikinci
// tartışma açılmasına yol açıyor; kategoriyi doğrudan listelemek kesin.

type Tartisma = { id: string; title: string };
let liste: { zaman: number; t: Tartisma[] } | null = null;

async function tartismalar(env: Env, taze = false): Promise<Tartisma[]> {
  if (!taze && liste && Date.now() - liste.zaman < 60_000) return liste.t;
  const token = await uygulamaToken(env);
  const [sahip, ad] = env.REPO.split('/');
  const t: Tartisma[] = [];
  let sonra: string | null = null;
  for (let i = 0; i < 10; i++) {
    const v: any = await gql(token, `query($o:String!,$n:String!,$c:ID!,$a:String){repository(owner:$o,name:$n){discussions(first:100,after:$a,categoryId:$c){nodes{id title} pageInfo{hasNextPage endCursor}}}}`,
      { o: sahip, n: ad, c: env.CATEGORY_ID, a: sonra });
    const d = v.repository.discussions;
    t.push(...d.nodes);
    if (!d.pageInfo.hasNextPage) break;
    sonra = d.pageInfo.endCursor;
  }
  liste = { zaman: Date.now(), t };
  return t;
}

async function tartismaBulVeyaAc(env: Env, k: string) {
  let t = (await tartismalar(env, true)).find((x) => x.title === k);
  if (t) return t.id;
  const token = await uygulamaToken(env);
  const repo: any = await gql(token, `query($o:String!,$n:String!){repository(owner:$o,name:$n){id}}`,
    { o: env.REPO.split('/')[0], n: env.REPO.split('/')[1] });
  const sayfa = env.ORIGINS.split(',')[0].trim() + k;
  const govde = `${sayfa}\n\n<!-- sha1: ${await sha1(k)} -->`;
  const v: any = await gql(token, `mutation($r:ID!,$c:ID!,$t:String!,$b:String!){createDiscussion(input:{repositoryId:$r,categoryId:$c,title:$t,body:$b}){discussion{id title}}}`,
    { r: repo.repository.id, c: env.CATEGORY_ID, t: k, b: govde });
  liste = null;
  return v.createDiscussion.discussion.id as string;
}

// ── Yorum biçimi ───────────────────────────────────────────────────────────

type Capa = { q: string; p: string; s: string };

function govdeYaz(c: Capa, metin: string) {
  const alinti = c.q.split('\n').map((l) => `> ${l}`).join('\n');
  // JSON yorum içinde: "-->" kaçışı yorumu erken kapatmasın.
  const isaret = JSON.stringify(c).replace(/-->/g, '--\\u003e');
  return `${alinti}\n\n${metin.trim()}\n\n<!-- vurgu:${isaret} -->`;
}

function govdeOku(body: string): { capa: Capa; metin: string } | null {
  // Gerçek işaret gövdenin sonunda; okurun metnine yazdığı sahte işaret sayılmasın.
  const m = [...body.matchAll(ISARET)].at(-1);
  if (!m || m.index === undefined) return null;
  let capa: Capa;
  try { capa = JSON.parse(m[1]); } catch { return null; }
  if (typeof capa?.q !== 'string') return null;
  // Baştaki alıntı bloğunu at; okurun kendi yazdığı "> ..." satırları kalsın.
  const satir = body.slice(0, m.index).split('\n');
  while (satir.length && (satir[0].startsWith('>') || !satir[0].trim())) satir.shift();
  const metin = satir.join('\n').trim();
  return { capa: { q: capa.q, p: capa.p ?? '', s: capa.s ?? '' }, metin };
}

type Yorum = {
  id: string; url: string; tarih: string; metin: string; capa: Capa;
  yazar: { ad: string; avatar: string; url: string };
};

const YORUM_ALAN = `id url createdAt body isMinimized author{login avatarUrl(size:64) url}`;

function yorumCevir(n: any): Yorum | null {
  if (!n || n.isMinimized) return null;
  const o = govdeOku(n.body ?? '');
  if (!o || !o.metin) return null;
  return {
    id: n.id, url: n.url, tarih: n.createdAt, metin: o.metin, capa: o.capa,
    yazar: { ad: n.author?.login ?? 'ghost', avatar: n.author?.avatarUrl ?? '', url: n.author?.url ?? '' },
  };
}

// ── Uç noktalar ────────────────────────────────────────────────────────────

async function vurgular(env: Env, req: Request, url: URL) {
  const anahtarlar = [...new Set(url.searchParams.getAll('k'))].filter((k) => k.startsWith(env.KEY_PREFIX)).slice(0, 60);
  if (!anahtarlar.length) return json(env, req, {});
  const onbellek = (caches as unknown as { default: Cache }).default;
  const ck = new Request(`https://vurgu.onbellek/${anahtarlar.sort().join('|')}`);
  const eski = await onbellek.match(ck);
  if (eski && !url.searchParams.has('taze')) return json(env, req, await eski.json());

  const hepsi = await tartismalar(env);
  const eslesen = hepsi.filter((t) => anahtarlar.includes(t.title));
  const sonuc: Record<string, Yorum[]> = {};
  if (eslesen.length) {
    const token = await uygulamaToken(env);
    const v: any = await gql(token, `query($ids:[ID!]!){nodes(ids:$ids){... on Discussion{title comments(last:100){nodes{${YORUM_ALAN}}}}}}`,
      { ids: eslesen.map((t) => t.id) });
    for (const d of v.nodes) {
      const y = (d?.comments?.nodes ?? []).map(yorumCevir).filter(Boolean) as Yorum[];
      if (y.length) sonuc[d.title] = y;
    }
  }
  await onbellek.put(ck, new Response(JSON.stringify(sonuc), { headers: { 'Cache-Control': 'max-age=30' } }));
  return json(env, req, sonuc);
}

function giris(env: Env, url: URL) {
  const donus = url.searchParams.get('donus') ?? '';
  let o: string;
  try { o = new URL(donus).origin; } catch { return new Response('geçersiz dönüş', { status: 400 }); }
  if (!izinli(env, o)) return new Response('izinsiz köken', { status: 400 });
  const yon = new URL('https://github.com/login/oauth/authorize');
  yon.searchParams.set('client_id', env.CLIENT_ID);
  yon.searchParams.set('redirect_uri', `${url.origin}/v1/geri`);
  yon.searchParams.set('state', b64url(JSON.stringify({ d: donus, p: url.searchParams.get('pencere') === '1' })));
  return Response.redirect(yon.toString(), 302);
}

async function geri(env: Env, url: URL) {
  let durum: { d: string; p: boolean };
  try { durum = JSON.parse(atob(url.searchParams.get('state')!.replace(/-/g, '+').replace(/_/g, '/'))); }
  catch { return new Response('geçersiz durum', { status: 400 }); }
  const hedef = new URL(durum.d);
  if (!izinli(env, hedef.origin)) return new Response('izinsiz köken', { status: 400 });

  const r = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': UA },
    body: JSON.stringify({ client_id: env.CLIENT_ID, client_secret: env.CLIENT_SECRET, code: url.searchParams.get('code') }),
  });
  const v = await r.json() as { access_token?: string };
  const token = v.access_token ?? '';

  if (!durum.p) {
    hedef.hash = token ? `vurgu-token=${token}` : 'vurgu-hata';
    return Response.redirect(hedef.toString(), 302);
  }
  // Açılır pencere: token'ı yalnızca sitenin kökenine ver, pencereyi kapat.
  const js = (x: string) => JSON.stringify(x).replace(/</g, '\\u003c');
  const html = `<!doctype html><meta charset="utf-8"><title>GitHub</title><script>
    (function(){var o=${js(hedef.origin)},t=${js(token)};
    try{window.opener&&window.opener.postMessage({vurguToken:t},o)}catch(e){}
    window.close();setTimeout(function(){location.href=${js(hedef.toString())}},300)})();
  </script>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Referrer-Policy': 'no-referrer' } });
}

async function yaz(env: Env, req: Request) {
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!token) return json(env, req, { hata: 'giris' }, 401);
  let g: { k?: string; q?: string; p?: string; s?: string; metin?: string };
  try { g = await req.json(); } catch { return json(env, req, { hata: 'bicim' }, 400); }
  const k = String(g.k ?? ''), q = String(g.q ?? '').trim(), metin = String(g.metin ?? '').trim();
  if (!k.startsWith(env.KEY_PREFIX) || k.length > 200) return json(env, req, { hata: 'anahtar' }, 400);
  if (!q || q.length > 600 || !metin || metin.length > 4000) return json(env, req, { hata: 'uzunluk' }, 400);
  const capa: Capa = { q, p: String(g.p ?? '').slice(-48), s: String(g.s ?? '').slice(0, 48) };

  try {
    const tid = await tartismaBulVeyaAc(env, k);
    const v: any = await gql(token, `mutation($d:ID!,$b:String!){addDiscussionComment(input:{discussionId:$d,body:$b}){comment{${YORUM_ALAN}}}}`,
      { d: tid, b: govdeYaz(capa, metin) });
    return json(env, req, yorumCevir(v.addDiscussionComment.comment));
  } catch (e: any) {
    return json(env, req, { hata: e.durum === 401 ? 'giris' : 'github', ayrinti: String(e.message ?? e) }, e.durum === 401 ? 401 : 502);
  }
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(env, req) });
    try {
      if (req.method === 'GET' && url.pathname === '/v1/vurgular') return await vurgular(env, req, url);
      if (req.method === 'GET' && url.pathname === '/v1/giris') return giris(env, url);
      if (req.method === 'GET' && url.pathname === '/v1/geri') return await geri(env, url);
      if (req.method === 'POST' && url.pathname === '/v1/vurgu') {
        if (!izinli(env, req.headers.get('Origin'))) return new Response('izinsiz köken', { status: 403 });
        return await yaz(env, req);
      }
      return new Response('yok', { status: 404 });
    } catch (e: any) {
      return json(env, req, { hata: 'sunucu', ayrinti: String(e?.message ?? e) }, 500);
    }
  },
};
