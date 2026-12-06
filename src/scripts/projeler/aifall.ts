/**
 * <c-aifall>: aifall'daki "Şafak Arabası" vakasının kısaltılmış hali. Masada
 * beş kişi gizli kelime hakkında konuşuyor, biri kelimeyi bilmiyor. Okur
 * repliklerde gezip şüphelileri işaretliyor, panodaki kartları eliyor, sonra
 * casusu ve kelimeyi seçiyor. Replikler oyundaki vakadan (fud-107) alındı,
 * yalnızca dokuzu kaldı; casusun üç açığı bu dokuzun içinde.
 */
type Kisi = { ad: string; rol: string; renk: string };
type Replik = { kim: number; kime: number; s: string; c: string; acik?: string };

const KISILER: Kisi[] = [
  { ad: 'Yasemin', rol: 'kahvaltı kafesinin sahibi', renk: '--c-s1' },
  { ad: 'Ferda', rol: 'belediyenin gıda denetçisi', renk: '--c-s2' },
  { ad: 'Nurcan', rol: 'tablalı satıcı', renk: '--c-s3' },
  { ad: 'Kerem', rol: 'çay bahçesi garsonu', renk: '--c-s4' },
  { ad: 'Fırat', rol: 'mahalle fırıncısı', renk: '--c-s5' },
];
const CASUS = 1;
const KELIME = 'Simit';
const PANO = ['Kaymak', 'Sucuk', 'Börek', 'Gözleme', 'Simit', 'Katmer', 'Açma', 'Bazlama', 'Menemen', 'Türk Çayı', 'Sigara Böreği', 'Poğaça'];

const REPLIKLER: Replik[] = [
  { kim: 2, kime: 3, s: 'Kerem, bu işi artık kim yapıyor?', c: 'Belediye bile yapıyor. Kendi şirketini kurup pişiriyorlar, bizim ilçede 4 büfesi var, fiyatı da oradan tutuyorlar.' },
  { kim: 4, kime: 1, s: 'Ferda Hanım, tutanağa fırın saatlerini nasıl geçtiniz?', c: 'Günde tek parti yazdım, sabah 5\'te. Öğleden sonra fırın soğuk duruyor, 2 kere geldim, ikisinde de kapalıydı.', acik: 'Günde tek parti dedi, oysa Nurcan öğleden sonra "el yakıyor" diye bağırıyor.' },
  { kim: 1, kime: 0, s: 'Yasemin Hanım, müşteri bunun yanına ne istiyor?', c: 'Çay. Başka bir şey soran çıkmıyor, 10 siparişin 9\'u çayla gidiyor, zaten âdetin kendisi o.' },
  { kim: 0, kime: 2, s: 'Nurcan abla, sokakta ne diye bağırıyorsun?', c: 'Önce "taze" diye bağırıyorum. Fırın gün boyu çalıştığı için öğlen "sıcak sıcak" oluyor, 3\'te "el yakıyor" diye bağırıyorum.' },
  { kim: 0, kime: 1, s: 'Ferda Hanım, satış yerini nereye yazdınız?', c: 'Yalnız market rafı yazdım. 3 zincirde raftan satılıyor, sokakta satışa rastlamadım, o yüzden seyyar bölümünü boş bıraktım.', acik: 'Seyyar hanesini boş bıraktı, oysa bu kaldırımda arabayla satılıyor.' },
  { kim: 1, kime: 2, s: 'Nurcan abla, günü nerede geçiriyorsun?', c: 'Kaldırımda. Arabayı iskele çıkışına çekiyorum, kalabalık olunca tablayı başıma alıyorum, 200 tanesi tablaya sığıyor.' },
  { kim: 1, kime: 3, s: 'Kerem, satıcı bu kadar yükü nasıl taşıyor?', c: 'Ortasındaki delikten. Kolunu geçirip 30 tanesini tek kola diziyor, öbür eli tepsiye kalıyor, deliği olmasa 5 tane taşırdı.' },
  { kim: 0, kime: 2, s: 'Nurcan abla, turist bunu neye benzetiyor?', c: 'New York\'un halkasına benzetiyor. Ama onlar hamuru kaynar suda haşlıyor, biz suya ve pekmez şurubuna batırıp susama basıyoruz.' },
  { kim: 2, kime: 1, s: 'Ferda Hanım, tutanakta pişirme adımını nasıl anlattınız?', c: 'Kaynar suda 4 dakika haşlanıyor, sonra fırına giriyor diye yazdım. Kazanı da ölçtüm, 60 litre.', acik: 'Haşlama beygılın adımı; buradaki halka pekmezli suya batırılıyor.' },
];

const IMLER = ['', 'şüpheli', 'temiz'] as const;
const kac = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

class Aifall extends HTMLElement {
  private sira = 0;
  private im = KISILER.map(() => 0);
  private elenen = new Set<string>();
  private secilenKisi: number | null = null;
  private secilenKelime: string | null = null;
  private bitti = false;
  private $!: Record<string, HTMLElement>;

  connectedCallback() {
    this.innerHTML = `
      <div class="af">
        <p class="af-ust"><span>Aranan: geleneksel bir lezzet</span><span data-sayac aria-live="polite"></span></p>
        <ol class="af-masa" data-masa></ol>
        <div class="af-replik" data-replik aria-live="polite"></div>
        <div class="af-gez">
          <button type="button" data-geri aria-label="Önceki replik">←</button>
          <button type="button" data-ileri aria-label="Sonraki replik">→</button>
          <button type="button" class="af-karar" data-karar>Karar ver</button>
        </div>
        <ul class="af-pano" data-pano aria-label="Pano: on iki kart, kelime içlerinden biri"></ul>
        <p class="af-sonuc" data-sonuc aria-live="polite" hidden></p>
      </div>`;
    const q = (s: string) => this.querySelector<HTMLElement>(`[data-${s}]`)!;
    this.$ = { masa: q('masa'), replik: q('replik'), sayac: q('sayac'), pano: q('pano'), karar: q('karar'), sonuc: q('sonuc'), geri: q('geri'), ileri: q('ileri') };
    this.$.geri.addEventListener('click', () => this.git(-1));
    this.$.ileri.addEventListener('click', () => this.git(1));
    this.$.karar.addEventListener('click', () => this.karar());
    this.$.masa.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-k]');
      if (!b || this.bitti) return;
      const i = Number(b.dataset.k);
      if (this.classList.contains('af-sec')) { this.secilenKisi = i; this.kontrol(); }
      else { this.im[i] = (this.im[i] + 1) % 3; }
      this.ciz();
    });
    this.$.pano.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-w]');
      if (!b || this.bitti) return;
      const w = b.dataset.w!;
      if (this.classList.contains('af-sec')) { this.secilenKelime = w; this.kontrol(); }
      else if (this.elenen.has(w)) this.elenen.delete(w);
      else this.elenen.add(w);
      this.ciz();
    });
    this.ciz();
  }

  private git(d: number) {
    this.sira = Math.max(0, Math.min(REPLIKLER.length - 1, this.sira + d));
    this.ciz();
  }

  private karar() {
    if (this.bitti) { this.sifirla(); return; }
    this.classList.toggle('af-sec');
    this.secilenKisi = null; this.secilenKelime = null;
    this.ciz();
  }

  private sifirla() {
    this.sira = 0; this.im = KISILER.map(() => 0); this.elenen.clear();
    this.secilenKisi = null; this.secilenKelime = null; this.bitti = false;
    this.classList.remove('af-sec', 'af-bitti');
    this.$.sonuc.hidden = true;
    this.ciz();
  }

  private kontrol() {
    if (this.secilenKisi == null || this.secilenKelime == null) return;
    this.bitti = true;
    this.classList.remove('af-sec');
    this.classList.add('af-bitti');
    const kisi = this.secilenKisi === CASUS;
    const kelime = this.secilenKelime === KELIME;
    const acik = REPLIKLER.filter((r) => r.acik).map((r) => `<li>${kac(r.acik!)}</li>`).join('');
    this.$.sonuc.innerHTML = `<b>${kisi && kelime ? 'Dosya kapandı.' : kisi || kelime ? 'Yarısı doğru.' : 'Casus kaçtı.'}</b>
      Casus ${KISILER[CASUS].ad}, kelime ${KELIME}. Açık verdiği yerler:<ul>${acik}</ul>`;
    this.$.sonuc.hidden = false;
  }

  private ciz() {
    const r = REPLIKLER[this.sira];
    const sec = this.classList.contains('af-sec');
    this.$.masa.innerHTML = KISILER.map((k, i) => {
      const konusan = i === r.kim || i === r.kime;
      const s = this.bitti ? (i === CASUS ? 'casus' : '') : sec ? (this.secilenKisi === i ? 'secili' : '') : IMLER[this.im[i]];
      return `<li><button type="button" data-k="${i}" data-im="${s}" ${konusan && !sec ? 'data-konusan' : ''}
        style="--r:var(${k.renk})" aria-label="${k.ad}, ${k.rol}${s ? `, ${s}` : ''}"><i aria-hidden="true">${k.ad[0]}</i><span>${k.ad}</span></button></li>`;
    }).join('');
    this.$.replik.innerHTML = sec
      ? `<p class="af-soru">${this.secilenKisi == null ? 'Kelimeyi bilmeyen kim?' : 'Kelime hangisi?'}</p>`
      : `<p><small>${KISILER[r.kim].ad} sordu</small>${kac(r.s)}</p>
         <p class="af-cevap"><small>${KISILER[r.kime].ad} cevapladı</small>${kac(r.c)}</p>`;
    this.$.sayac.textContent = `${this.sira + 1} / ${REPLIKLER.length}`;
    (this.$.geri as HTMLButtonElement).disabled = sec || this.sira === 0;
    (this.$.ileri as HTMLButtonElement).disabled = sec || this.sira === REPLIKLER.length - 1;
    this.$.karar.textContent = this.bitti ? 'Baştan' : sec ? 'Vazgeç' : 'Karar ver';
    this.$.pano.innerHTML = PANO.map((w) => {
      const d = this.bitti && w === KELIME ? 'kelime' : sec && this.secilenKelime === w ? 'secili' : this.elenen.has(w) ? 'elendi' : '';
      return `<li><button type="button" data-w="${w}" data-d="${d}" aria-pressed="${d === 'elendi'}">${w}</button></li>`;
    }).join('');
  }
}

customElements.define('c-aifall', Aifall);
export {};
