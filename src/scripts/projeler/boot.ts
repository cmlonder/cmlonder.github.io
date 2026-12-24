/**
 * Proje oyuncaklarını yalnızca sayfada görünür bir örneği varsa indirir.
 * Gizli panelde duran oyuncak (anasayfadaki sekmeler) 'oyuncak:goster'
 * olayı gelince iner.
 */
const YUKLE: Record<string, () => Promise<unknown>> = {
  'c-huhu': () => import('./huhu'),
  'c-rigged': () => import('./rigged'),
  'c-rewind': () => import('./rewind'),
  'c-aifall': () => import('./aifall'),
  'c-okur': () => import('./okur'),
  'c-esma': () => import('./esma'),
  'c-harita': () => import('./harita'),
  'c-quota': () => import('./quotaboard'),
  'c-chunker': () => import('./chunker'),
};
const inen = new Set<string>();

function yukle(kok: ParentNode) {
  for (const [tag, f] of Object.entries(YUKLE)) {
    if (inen.has(tag)) continue;
    const el = [...kok.querySelectorAll<HTMLElement>(tag)].find((e) => !e.closest('[hidden]'));
    if (el) { inen.add(tag); f(); }
  }
}

yukle(document);
document.addEventListener('oyuncak:goster', (e) => yukle((e.target as ParentNode) ?? document));
