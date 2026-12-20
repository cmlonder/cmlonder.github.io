/**
 * <c-chunker>: NotebookLM Chunker'ın parça boyu ayarı. Uzun bir PDF'in
 * başlık yapısı bir şerit; en az ve en çok sayfa sınırını değiştirince
 * parçalar yeniden kesiliyor. Kesim başlık sınırında, aralıkta bir bölüm
 * başı varsa alt başlığa tercih ediliyor; hiçbir başlık sığmazsa sayfa
 * sınırında kesiliyor. Uygulamadaki kuralın sadeleştirilmiş hali. Belge
 * örnek: 417 sayfalık, 14 bölümlük uydurma bir ders kitabı iskeleti.
 */
type Baslik = { sayfa: number; ad: string; bolum: boolean };

const SAYFA = 417;
import { EN } from './dil';

const BOLUMLER = EN
  ? ['Introduction', 'Demand', 'Pricing', 'Capacity', 'Revenue management', 'Distribution', 'Reservations',
    'Ticketing', 'Offer', 'Order', 'Payment', 'Changes', 'Refunds', 'Further reading']
  : ['Giriş', 'Talep', 'Fiyatlama', 'Kapasite', 'Gelir yönetimi', 'Dağıtım', 'Rezervasyon',
    'Bilet', 'Teklif', 'Sipariş', 'Ödeme', 'Değişiklik', 'İade', 'Ek okumalar'];

// Bölüm başları ve aralarında 2-7 sayfa arayla alt başlıklar; tohumlu, her açılışta aynı.
const BASLIKLAR: Baslik[] = (() => {
  let t = 7;
  const r = () => ((t = (t * 9301 + 49297) % 233280) / 233280);
  const out: Baslik[] = [];
  let s = 13;
  BOLUMLER.forEach((ad, b) => {
    out.push({ sayfa: s, ad, bolum: true });
    const son = 13 + Math.round(((b + 1) * (SAYFA - 13)) / BOLUMLER.length);
    let n = 1;
    for (let p = s + 2 + Math.floor(r() * 5); p < son - 1; p += 2 + Math.floor(r() * 6)) {
      out.push({ sayfa: p, ad: `${b + 1}.${n++}`, bolum: false });
    }
    s = son;
  });
  return out;
})();

function parcala(enAz: number, enCok: number, atla: boolean) {
  const bas = atla ? 13 : 1, son = atla ? SAYFA - 18 : SAYFA;
  const parcalar: { bas: number; son: number; ad: string; zorla: boolean }[] = [];
  let i = bas;
  while (i <= son) {
    const aday = BASLIKLAR.filter((h) => h.sayfa > i + enAz - 1 && h.sayfa <= i + enCok && h.sayfa <= son);
    const bolum = aday.filter((h) => h.bolum);
    const kes = (bolum.length ? bolum[0] : aday[aday.length - 1]);
    const bitis = kes ? kes.sayfa - 1 : Math.min(son, i + Math.ceil(enCok) - 1);
    const ilk = [...BASLIKLAR].reverse().find((h) => h.sayfa <= i);
    parcalar.push({ bas: i, son: bitis, ad: ilk ? ilk.ad : (EN ? 'Preface' : 'Ön söz'), zorla: !kes && bitis < son });
    i = bitis + 1;
  }
  return parcalar;
}

const kucukHarf = (s: string) => s.toLocaleLowerCase('tr').replace(/[^a-z0-9çğıöşü]+/g, '-').replace(/[çğıöşü]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c]!));

class Chunker extends HTMLElement {
  private $!: Record<string, HTMLElement>;
  private az!: HTMLInputElement;
  private cok!: HTMLInputElement;
  private atla!: HTMLInputElement;

  connectedCallback() {
    this.innerHTML = `
      <div class="ch">
        <div class="ch-ayar">
          <label>${EN ? 'Min' : 'En az'} <input type="range" min="1" max="20" step=".5" value="2.5" data-az> <output data-azc></output></label>
          <label>${EN ? 'Max' : 'En çok'} <input type="range" min="2" max="40" step="1" value="4" data-cok> <output data-cokc></output></label>
          <label class="ch-atla"><input type="checkbox" data-atla> ${EN ? 'Skip the preface and index' : 'Ön sözü ve dizini atla'}</label>
        </div>
        <div class="ch-serit" data-serit role="img"></div>
        <p class="ch-say" data-say aria-live="polite"></p>
        <ol class="ch-liste" data-liste></ol>
      </div>`;
    const q = <T extends HTMLElement>(s: string) => this.querySelector<T>(`[data-${s}]`)!;
    this.$ = { serit: q('serit'), say: q('say'), liste: q('liste'), azc: q('azc'), cokc: q('cokc') };
    this.az = q('az'); this.cok = q('cok'); this.atla = q('atla');
    for (const el of [this.az, this.cok, this.atla]) el.addEventListener('input', () => this.ciz());
    this.ciz();
  }

  private ciz() {
    let az = +this.az.value, cok = +this.cok.value;
    if (az > cok) { cok = Math.ceil(az); this.cok.value = String(cok); }
    this.$.azc.textContent = EN ? `${az} pp` : `${String(az).replace('.', ',')} sf`;
    this.$.cokc.textContent = `${cok} ${EN ? 'pp' : 'sf'}`;
    const p = parcala(az, cok, this.atla.checked);
    this.$.serit.innerHTML =
      BASLIKLAR.filter((h) => h.bolum).map((h) => `<i class="ch-bolum" style="inset-inline-start:${((h.sayfa - 1) / SAYFA) * 100}%"></i>`).join('') +
      p.map((x, n) => `<b style="inset-inline-start:${((x.bas - 1) / SAYFA) * 100}%;inline-size:${((x.son - x.bas + 1) / SAYFA) * 100}%" data-tek="${n % 2}"${x.zorla ? ' data-zorla' : ''}></b>`).join('');
    this.$.serit.setAttribute('aria-label', EN ? `A ${SAYFA}-page document split into ${p.length} parts` : `${SAYFA} sayfalık belge ${p.length} parçaya bölündü`);
    const zorla = p.filter((x) => x.zorla).length;
    this.$.say.innerHTML = EN
      ? `<b>${p.length}</b> sources · ${SAYFA} pages${zorla ? ` · ${zorla} parts found no heading and were cut at a page` : ''}`
      : `<b>${p.length}</b> kaynak · ${SAYFA} sayfa${zorla ? ` · ${zorla} parça başlık bulamayıp sayfadan kesildi` : ''}`;
    this.$.liste.innerHTML = p.slice(0, 4).map((x, n) =>
      `<li><code>c${String(n + 1).padStart(3, '0')}-${kucukHarf(x.ad)}.md</code><span>${EN ? 'pp.' : 's.'} ${x.bas}–${x.son}</span></li>`).join('') +
      (p.length > 4 ? `<li class="ch-daha">${EN ? `… and ${p.length - 4} more parts` : `… ve ${p.length - 4} parça daha`}</li>` : '');
  }
}

customElements.define('c-chunker', Chunker);
export {};
