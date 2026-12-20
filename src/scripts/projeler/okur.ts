/**
 * <c-okur>: OKUR'un açılıştaki küçük deneyi. Önce altı kelime düz
 * ezberleniyor, sonra başka altı kelime evin içinde bir yola diziliyor.
 * İki skor yan yana çıkıyor; fark okurun kendi skorundan geliyor.
 */
import { dil, EN } from './dil';

type Asama = 'giris' | 'duz-bak' | 'duz-sor' | 'saray-bak' | 'saray-sor' | 'son';

const DUZ = EN ? ['Fish', 'Drum', 'Lemon', 'Rocket', 'Umbrella', 'Elephant'] : ['Balık', 'Davul', 'Limon', 'Roket', 'Şemsiye', 'Fil'];
const SARAY: [string, string, string][] = EN ? [
  ['Door', 'Candle', 'The door knob is a burning candle, your hand gets warm when you grab it.'],
  ['Doormat', 'Chain', 'A heavy chain lies where the doormat should be, it clinks when you step on it.'],
  ['Coat rack', 'Butterfly', 'Hundreds of butterflies fly out of the coat on the hanger.'],
  ['Kitchen', 'Bagel', 'There is a tower of bagels on the counter, sesame rains from the top one.'],
  ['Armchair', 'Hammer', 'When you sit in the armchair a hammer comes up from below and hits your head.'],
  ['Balcony', 'Cloud', 'A cloud is tied to the balcony railing, the rope pulled tight.'],
] : [
  ['Kapı', 'Mum', 'Kapının tokmağı yanan bir mum, tutunca elin ısınıyor.'],
  ['Paspas', 'Zincir', 'Paspasın yerinde ağır bir zincir yatıyor, basınca şıngırdıyor.'],
  ['Vestiyer', 'Kelebek', 'Askıdaki paltonun içinden yüzlerce kelebek uçuşuyor.'],
  ['Mutfak', 'Simit', 'Tezgâhta simitten bir kule var, en üsttekinden susam yağıyor.'],
  ['Koltuk', 'Çekiç', 'Koltuğa oturunca altından bir çekiç kafana vuruyor.'],
  ['Balkon', 'Bulut', 'Balkonun korkuluğuna bir bulut bağlanmış, ip gerilmiş.'],
];
const SAHTE_DUZ = EN ? ['Pencil', 'Salt', 'Bicycle', 'Cat', 'Clock', 'Apple'] : ['Kalem', 'Tuz', 'Bisiklet', 'Kedi', 'Saat', 'Elma'];
const SAHTE_SARAY = EN ? ['Mushroom', 'Sand', 'Compass', 'Bucket', 'Bow', 'Spoon'] : ['Mantar', 'Kum', 'Pusula', 'Kova', 'Yay', 'Kaşık'];
const T = dil({
  duz: 'Düz ezber', saray: 'Sarayla', sn: 'sn', baslik: 'Önce küçük bir deney.',
  giris: 'Altı kelimeyi bildiğin gibi, altısını da evin içine yerleştirerek ezberleyeceksin.', basla: 'Başla',
  sirala: 'Sırasıyla aklında tut', yuru: 'Kapıdan balkona yürü', hazir: 'Hazırım', neVardi: (i: string) => `${i} ne vardı?`,
  sira: (n: number) => `${n}.`, fazla: (n: number) => `Sarayla ${n} kelime fazla.`, berabere: 'Berabere.', duzOnde: 'Bu sefer düz ezber önde.',
  kazandi: 'Yer sırası kelime sırasını taşıdı.', kaybetti: 'Saray birkaç denemede oturuyor, ilk seferde çoğu kişi yerleri karıştırıyor.', bastan: 'Baştan',
}, {
  duz: 'Plain memorising', saray: 'With the palace', sn: 's', baslik: 'A small experiment first.',
  giris: 'You will memorise six words the usual way, and six more by placing them around a house.', basla: 'Start',
  sirala: 'Keep them in order', yuru: 'Walk from the door to the balcony', hazir: "I'm ready", neVardi: (i: string) => `What was at the ${i.toLowerCase()}?`,
  sira: (n: number) => `Word ${n}`, fazla: (n: number) => `${n} more word${n > 1 ? 's' : ''} with the palace.`, berabere: "It's a tie.", duzOnde: 'Plain memorising wins this time.',
  kazandi: 'The order of the places carried the order of the words.', kaybetti: 'The palace takes a few tries to settle. The first time, most people mix up the places.', bastan: 'Start over',
});

const karistir = <T,>(a: T[]) => a.map((x) => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]);

class Okur extends HTMLElement {
  private asama: Asama = 'giris';
  private skorDuz: number | null = null;
  private skorSaray: number | null = null;
  private cevap: string[] = [];
  private secenek: string[] = [];
  private sayac = 0;
  private zaman = 0;
  private $!: Record<string, HTMLElement>;

  connectedCallback() {
    this.innerHTML = `
      <div class="ok">
        <div class="ok-skor">
          <p data-s="duz"><small>${T.duz}</small><b data-skor-duz>?</b><span>/ 6</span></p>
          <p data-s="saray"><small>${T.saray}</small><b data-skor-saray>?</b><span>/ 6</span></p>
        </div>
        <div class="ok-sahne" data-sahne aria-live="polite"></div>
      </div>`;
    this.$ = {
      sahne: this.querySelector('[data-sahne]')!,
      duz: this.querySelector('[data-skor-duz]')!,
      saray: this.querySelector('[data-skor-saray]')!,
    };
    this.$.sahne.addEventListener('click', (e) => this.tik(e));
    this.ciz();
  }

  disconnectedCallback() { clearInterval(this.zaman); }

  private geriSay(sn: number, sonra: Asama) {
    clearInterval(this.zaman);
    this.sayac = sn;
    this.zaman = window.setInterval(() => {
      this.sayac--;
      const s = this.querySelector('[data-sn]');
      if (s) s.textContent = `${this.sayac} ${T.sn}`;
      if (this.sayac <= 0) this.git(sonra);
    }, 1000);
  }

  private git(a: Asama) {
    clearInterval(this.zaman);
    this.asama = a;
    this.cevap = [];
    if (a === 'duz-bak') this.geriSay(8, 'duz-sor');
    if (a === 'saray-bak') this.geriSay(20, 'saray-sor');
    if (a === 'duz-sor') this.secenek = karistir([...DUZ, ...SAHTE_DUZ]);
    if (a === 'saray-sor') this.secenek = karistir([...SARAY.map((s) => s[1]), ...SAHTE_SARAY]);
    this.ciz();
  }

  private tik(e: Event) {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    if (b.dataset.git) { this.git(b.dataset.git as Asama); return; }
    const w = b.dataset.w;
    if (!w || this.cevap.includes(w)) return;
    this.cevap.push(w);
    const hedef = this.asama === 'duz-sor' ? DUZ : SARAY.map((s) => s[1]);
    if (this.cevap.length === hedef.length) {
      const dogru = this.cevap.filter((x, i) => x === hedef[i]).length;
      if (this.asama === 'duz-sor') { this.skorDuz = dogru; this.git('saray-bak'); }
      else { this.skorSaray = dogru; this.git('son'); }
      return;
    }
    this.ciz();
  }

  private ciz() {
    this.$.duz.textContent = this.skorDuz == null ? '?' : String(this.skorDuz);
    this.$.saray.textContent = this.skorSaray == null ? '?' : String(this.skorSaray);
    this.dataset.asama = this.asama;
    const s = this.$.sahne;
    switch (this.asama) {
      case 'giris':
        s.innerHTML = `<p class="ok-baslik">${T.baslik}</p>
          <p>${T.giris}</p>
          <button type="button" class="ok-ana" data-git="duz-bak">${T.basla}</button>`;
        break;
      case 'duz-bak':
        s.innerHTML = `<p class="ok-ust"><span>${T.sirala}</span><span data-sn>${this.sayac} ${T.sn}</span></p>
          <ol class="ok-liste">${DUZ.map((w) => `<li>${w}</li>`).join('')}</ol>
          <button type="button" data-git="duz-sor">${T.hazir}</button>`;
        break;
      case 'saray-bak':
        s.innerHTML = `<p class="ok-ust"><span>${T.yuru}</span><span data-sn>${this.sayac} ${T.sn}</span></p>
          <ol class="ok-yol">${SARAY.map(([yer, w, sahne]) => `<li><b>${yer}</b><span>${sahne.replace(new RegExp(w, 'iu'), (m) => `<em>${m}</em>`)}</span></li>`).join('')}</ol>
          <button type="button" data-git="saray-sor">${T.hazir}</button>`;
        break;
      case 'duz-sor':
      case 'saray-sor': {
        const saray = this.asama === 'saray-sor';
        const n = this.cevap.length;
        const ipucu = saray ? `${SARAY[n][0]}` : `${n + 1}.`;
        s.innerHTML = `<p class="ok-ust"><span>${saray ? T.neVardi(ipucu) : (EN ? `What was word ${n + 1}?` : `${ipucu} ne vardı?`)}</span><span>${n} / 6</span></p>
          <ol class="ok-cevap">${Array.from({ length: 6 }, (_, i) => `<li>${this.cevap[i] ?? ''}</li>`).join('')}</ol>
          <div class="ok-secenek">${this.secenek.map((w) => `<button type="button" data-w="${w}" ${this.cevap.includes(w) ? 'disabled' : ''}>${w}</button>`).join('')}</div>`;
        break;
      }
      case 'son': {
        const d = this.skorDuz ?? 0, k = this.skorSaray ?? 0;
        s.innerHTML = `<p class="ok-baslik">${k > d ? T.fazla(k - d) : k === d ? T.berabere : T.duzOnde}</p>
          <p>${k > d ? T.kazandi : T.kaybetti}</p>
          <button type="button" data-git="giris">${T.bastan}</button>`;
        break;
      }
    }
  }
}

customElements.define('c-okur', Okur);
export {};
