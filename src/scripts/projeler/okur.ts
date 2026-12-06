/**
 * <c-okur>: OKUR'un açılıştaki küçük deneyi. Önce altı kelime düz
 * ezberleniyor, sonra başka altı kelime evin içinde bir yola diziliyor.
 * İki skor yan yana çıkıyor; fark okurun kendi skorundan geliyor.
 */
type Asama = 'giris' | 'duz-bak' | 'duz-sor' | 'saray-bak' | 'saray-sor' | 'son';

const DUZ = ['Balık', 'Davul', 'Limon', 'Roket', 'Şemsiye', 'Fil'];
const SARAY: [string, string, string][] = [
  ['Kapı', 'Mum', 'Kapının tokmağı yanan bir mum, tutunca elin ısınıyor.'],
  ['Paspas', 'Zincir', 'Paspasın yerinde ağır bir zincir yatıyor, basınca şıngırdıyor.'],
  ['Vestiyer', 'Kelebek', 'Askıdaki paltonun içinden yüzlerce kelebek uçuşuyor.'],
  ['Mutfak', 'Simit', 'Tezgâhta simitten bir kule var, en üsttekinden susam yağıyor.'],
  ['Koltuk', 'Çekiç', 'Koltuğa oturunca altından bir çekiç kafana vuruyor.'],
  ['Balkon', 'Bulut', 'Balkonun korkuluğuna bir bulut bağlanmış, ip gerilmiş.'],
];
const SAHTE_DUZ = ['Kalem', 'Tuz', 'Bisiklet', 'Kedi', 'Saat', 'Elma'];
const SAHTE_SARAY = ['Mantar', 'Kum', 'Pusula', 'Kova', 'Yay', 'Kaşık'];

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
          <p data-s="duz"><small>Düz ezber</small><b data-skor-duz>?</b><span>/ 6</span></p>
          <p data-s="saray"><small>Sarayla</small><b data-skor-saray>?</b><span>/ 6</span></p>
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
      if (s) s.textContent = `${this.sayac} sn`;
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
        s.innerHTML = `<p class="ok-baslik">Önce küçük bir deney.</p>
          <p>Altı kelimeyi bildiğin gibi, altısını da evin içine yerleştirerek ezberleyeceksin.</p>
          <button type="button" class="ok-ana" data-git="duz-bak">Başla</button>`;
        break;
      case 'duz-bak':
        s.innerHTML = `<p class="ok-ust"><span>Sırasıyla aklında tut</span><span data-sn>${this.sayac} sn</span></p>
          <ol class="ok-liste">${DUZ.map((w) => `<li>${w}</li>`).join('')}</ol>
          <button type="button" data-git="duz-sor">Hazırım</button>`;
        break;
      case 'saray-bak':
        s.innerHTML = `<p class="ok-ust"><span>Kapıdan balkona yürü</span><span data-sn>${this.sayac} sn</span></p>
          <ol class="ok-yol">${SARAY.map(([yer, w, sahne]) => `<li><b>${yer}</b><span>${sahne.replace(new RegExp(w, 'iu'), (m) => `<em>${m}</em>`)}</span></li>`).join('')}</ol>
          <button type="button" data-git="saray-sor">Hazırım</button>`;
        break;
      case 'duz-sor':
      case 'saray-sor': {
        const saray = this.asama === 'saray-sor';
        const n = this.cevap.length;
        const ipucu = saray ? `${SARAY[n][0]}` : `${n + 1}.`;
        s.innerHTML = `<p class="ok-ust"><span>${ipucu} ne vardı?</span><span>${n} / 6</span></p>
          <ol class="ok-cevap">${Array.from({ length: 6 }, (_, i) => `<li>${this.cevap[i] ?? ''}</li>`).join('')}</ol>
          <div class="ok-secenek">${this.secenek.map((w) => `<button type="button" data-w="${w}" ${this.cevap.includes(w) ? 'disabled' : ''}>${w}</button>`).join('')}</div>`;
        break;
      }
      case 'son': {
        const d = this.skorDuz ?? 0, k = this.skorSaray ?? 0;
        s.innerHTML = `<p class="ok-baslik">${k > d ? `Sarayla ${k - d} kelime fazla.` : k === d ? 'Berabere.' : 'Bu sefer düz ezber önde.'}</p>
          <p>${k > d ? 'Yer sırası kelime sırasını taşıdı.' : 'Saray birkaç denemede oturuyor, ilk seferde çoğu kişi yerleri karıştırıyor.'}</p>
          <button type="button" data-git="giris">Baştan</button>`;
        break;
      }
    }
  }
}

customElements.define('c-okur', Okur);
export {};
