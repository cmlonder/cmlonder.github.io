/**
 * <c-huhu>: Huhu'nun bir turu. Kart kâğıt çalılarla örtülü, her ipucunda
 * örtünün bir parçası kalkıyor; okur bilince "Buldum"a basıyor. Bilmeceler,
 * çizimler, anlatıcı ve şarkılar uygulamanın ücretsiz Çiftlik destesinden.
 *
 * Ses kendiliğinden başlamıyor: "Dinle"ye ilk basıştan sonra sıradaki
 * cümleler de okunuyor. Üçüncü ipucu hayvanın sesi olduğu için hep çalıyor.
 */
import { EN } from './dil';

const YOL = '/projeler/huhu';
const L = EN ? 'en' : 'tr';

interface Hayvan { id: string; ad: string; ipucu: [string, string]; evet: string; bilgi: string }
const HAYVANLAR: Hayvan[] = EN ? [
  { id: 'inek', ad: 'Cow', ipucu: ['I munch grass all day long and never stop chewing. Who am I?', 'Every morning I give you fresh white milk. Who am I?'], evet: "Yes! It's a cow!", bilgi: 'Every cow has its own spots. No two cows look the same.' },
  { id: 'koyun', ad: 'Sheep', ipucu: ["I'm covered in soft, curly fluff. Who am I?", 'In summer they cut my fluff, and it becomes a sweater. Who am I?'], evet: "Yes! It's a sheep!", bilgi: "Sheep always stay together. They don't like being alone." },
  { id: 'horoz', ad: 'Rooster', ipucu: ['I have a bright red crown on my head and a colorful tail. Who am I?', "When the sun comes up, I'm the first to wake everyone. Who am I?"], evet: "Yes! It's a rooster!", bilgi: "The red crown on a rooster's head is called a comb." },
  { id: 'ordek', ad: 'Duck', ipucu: ['I have orange feet and I waddle when I walk. Who am I?', 'I swim in the pond, and my beak is flat and yellow. Who am I?'], evet: "Yes! It's a duck!", bilgi: "Water rolls right off a duck's feathers, so it never gets soaked." },
] : [
  { id: 'inek', ad: 'İnek', ipucu: ['Bütün gün çimenlerde otlar, ağzımı durmadan çiğnerim. Ben kimim?', 'Sabahları beni sağarlar, bembeyaz süt veririm. Ben kimim?'], evet: 'Evet! Bu bir inek!', bilgi: 'Her ineğin lekeleri başkadır, iki inek birbirine hiç benzemez.' },
  { id: 'koyun', ad: 'Koyun', ipucu: ['Üstüm yumuşacık, kıvır kıvır tüylerle kaplı. Ben kimim?', 'Yazın tüylerimi keserler, tüyümden kazak örülür. Ben kimim?'], evet: 'Evet! Bu bir koyun!', bilgi: 'Koyunlar hep kalabalık gezer, yalnız kalmayı hiç sevmez.' },
  { id: 'horoz', ad: 'Horoz', ipucu: ['Başımda kıpkırmızı bir taç var, kuyruğum rengârenk. Ben kimim?', 'Güneş doğunca herkesi ilk ben uyandırırım. Ben kimim?'], evet: 'Evet! Bu bir horoz!', bilgi: 'Horozun başındaki kırmızı taca ibik denir.' },
  { id: 'ordek', ad: 'Ördek', ipucu: ['Ayaklarım turuncu, paytak paytak yürürüm. Ben kimim?', 'Gölde yüzerim, gagam yassı ve sarı. Ben kimim?'], evet: 'Evet! Bu bir ördek!', bilgi: 'Ördeğin tüyleri suyu tutmaz, o yüzden hiç ıslanmaz.' },
];
const M = EN
  ? { dinle: 'Listen', dur: 'Stop', ipucu: 'Next clue', buldum: 'Got it!', sarki: 'Play its song', sirada: 'Next card', ses: 'Listen, whose sound is this?', kart: 'Card, tap for the next clue' }
  : { dinle: 'Dinle', dur: 'Durdur', ipucu: 'Yeni ipucu', buldum: 'Buldum!', sarki: 'Şarkısını çal', sirada: 'Sıradaki kart', ses: 'Dinle bakalım, bu ses kimin?', kart: 'Kart, yeni ipucu için dokun' };

/** Her çalı parçası hangi ipucunda kalkıyor; 9 = ancak kart açılınca. Yüz en sona kalıyor. */
const ACILIS = [9, 9, 1, 9, 9, 1, 0, 0, 0];

class Huhu extends HTMLElement {
  private no = 0;
  private ipucu = 0;
  private acik = false;
  private sesli = false;
  private calan: HTMLAudioElement | null = null;
  private $!: Record<string, HTMLElement>;

  connectedCallback() {
    this.innerHTML = `
      <div class="hu">
        <button type="button" class="hu-kart" data-kart aria-label="${M.kart}">
          <span data-katman></span>
          <span class="hu-cali" data-cali>${ACILIS.map(() => '<i></i>').join('')}</span>
        </button>
        <div class="hu-yan">
          <ol class="hu-nokta" data-nokta aria-hidden="true">${HAYVANLAR.map(() => '<li></li>').join('')}</ol>
          <p class="hu-soz" data-soz aria-live="polite"></p>
          <div class="hu-dugmeler">
            <button type="button" data-dinle></button>
            <button type="button" data-ileri></button>
            <button type="button" data-buldum data-ana>${M.buldum}</button>
          </div>
        </div>
      </div>`;
    const q = (s: string) => this.querySelector<HTMLElement>(`[data-${s}]`)!;
    this.$ = Object.fromEntries(['kart', 'katman', 'cali', 'nokta', 'soz', 'dinle', 'ileri', 'buldum'].map((s) => [s, q(s)]));
    this.$.kart.addEventListener('click', () => (this.acik ? this.cal([this.h.id]) : this.ileri()));
    this.$.ileri.addEventListener('click', () => (this.acik ? this.sonraki() : this.ileri()));
    this.$.buldum.addEventListener('click', () => this.ac());
    this.$.dinle.addEventListener('click', () => this.dinle());
    this.kur();
  }

  disconnectedCallback() { this.sus(); }

  private get h() { return HAYVANLAR[this.no]; }

  private kur() {
    this.ipucu = 0;
    this.acik = false;
    this.$.katman.innerHTML = ['katman-1-gokyuzu', 'katman-2-uzak', 'katman-3-yakin', `katman-4-${this.h.id}`, 'katman-5-on', 'katman-6-cerceve']
      .map((k, i) => `<img src="${YOL}/kart/${k}.webp" alt=""${i === 3 ? ' class="hu-hayvan"' : ''} width="600" height="800" loading="lazy" decoding="async">`).join('');
    this.ciz();
  }

  private ileri() {
    if (this.ipucu >= 2) return this.ac();
    this.ipucu++;
    this.ciz();
    if (this.sesli || this.ipucu === 2) this.oku();
  }

  private ac() {
    this.acik = true;
    this.ciz();
    if (this.sesli) this.cal([this.h.id, `${L}-${this.h.id}-evet`]);
    else this.sus();
  }

  private sonraki() {
    this.no = (this.no + 1) % HAYVANLAR.length;
    this.sus();
    this.kur();
    if (this.sesli) this.oku();
  }

  private dinle() {
    if (this.calan) return this.sus();
    this.sesli = true;
    if (this.acik) this.cal([`${L}-${this.h.id}-sarki`]);
    else this.oku();
  }

  private oku() {
    this.cal(this.ipucu < 2 ? [`${L}-${this.h.id}-${this.ipucu + 1}`] : [`${L}-dinle`, this.h.id]);
  }

  /** Sesleri sırayla çalar; yeni bir ses eskisini keser. */
  private cal(sira: string[]) {
    this.sus();
    const [ilk, ...kalan] = sira;
    if (!ilk) return;
    const a = new Audio(`${YOL}/ses/${ilk}.mp3`);
    this.calan = a;
    const bitti = () => { if (this.calan === a) { this.calan = null; this.dugme(); this.cal(kalan); } };
    a.onended = a.onerror = bitti;
    a.play().catch(bitti);
    this.dugme();
  }

  private sus() {
    this.calan?.pause();
    this.calan = null;
    this.dugme();
  }

  private dugme() {
    this.$.dinle.textContent = this.calan ? M.dur : this.acik ? M.sarki : M.dinle;
  }

  private ciz() {
    const { h } = this;
    this.$.kart.dataset.durum = this.acik ? 'acik' : 'kapali';
    this.$.kart.setAttribute('aria-label', this.acik ? h.ad : M.kart);
    this.$.cali.querySelectorAll('i').forEach((p, i) => p.toggleAttribute('data-acik', this.acik || ACILIS[i] <= this.ipucu));
    this.$.nokta.querySelectorAll('li').forEach((li, i) => li.toggleAttribute('data-dolu', i < this.no || (i === this.no && this.acik)));
    if (this.acik) {
      const b = document.createElement('b');
      b.textContent = h.evet;
      this.$.soz.replaceChildren(b, h.bilgi);
    } else {
      this.$.soz.textContent = h.ipucu[this.ipucu] ?? M.ses;
    }
    this.$.ileri.textContent = this.acik ? M.sirada : M.ipucu;
    this.$.ileri.hidden = !this.acik && this.ipucu >= 2;
    this.$.buldum.hidden = this.acik;
    this.dugme();
  }
}

customElements.define('c-huhu', Huhu);
