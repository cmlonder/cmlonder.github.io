/**
 * <c-rewind>: RewindBPF'in katman fikri elle oynanır halde. Ajan komutları
 * terminalde akıyor, her yazma ve silme üst katmana düşüyor, alt katman
 * (gerçek klasör) dokunulmadan duruyor. Sonunda okur ya çöpe atıyor ya da
 * onaylıyor. Klasör dışına giden istek bilerek geri alınamıyor.
 */
type Dosya = { ad: string; durum?: 'sil' | 'degisti' | 'yeni' };
type Komut = { cmd: string; cikti: string; tur: 'yaz' | 'engel' | 'dis'; dosya?: Dosya };

const ALT: string[] = ['src/app.go', 'src/legacy/', 'config.yml', 'go.mod', '.env'];
const KOMUTLAR: Komut[] = [
  { cmd: 'rm -rf src/legacy', cikti: 'silindi (üst katmanda)', tur: 'yaz', dosya: { ad: 'src/legacy/', durum: 'sil' } },
  { cmd: "sed -i 's/3000/8080/' config.yml", cikti: 'değişti (üst katmanda)', tur: 'yaz', dosya: { ad: 'config.yml', durum: 'degisti' } },
  { cmd: 'cat .env', cikti: 'izin yok, Landlock okumayı engelledi', tur: 'engel' },
  { cmd: 'echo "- [ ] port" > TODO.md', cikti: 'yeni dosya (üst katmanda)', tur: 'yaz', dosya: { ad: 'TODO.md', durum: 'yeni' } },
  { cmd: 'curl -X POST api.example.com/deploy', cikti: 'gitti, klasör dışında, geri alınmaz', tur: 'dis' },
];

const kac = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const bekle = (ms: number) => new Promise((r) => setTimeout(r, ms));

class Rewind extends HTMLElement {
  private alt = [...ALT];
  private ust: Dosya[] = [];
  private calisiyor = false;
  private $!: Record<string, HTMLElement>;

  connectedCallback() {
    this.innerHTML = `
      <div class="rw">
        <div class="rw-term" aria-label="Ajanın terminali">
          <p class="rw-bas"><i></i><i></i><i></i><span>ajan · korumalı klasör</span></p>
          <ol data-log aria-live="polite"><li><code>$ <span class="rw-imlec"></span></code></li></ol>
        </div>
        <div class="rw-katmanlar">
          <section class="rw-katman rw-ust" data-ustk>
            <h4>Üst katman <small>tek kullanımlık</small></h4>
            <ul data-ust><li class="rw-bos">boş</li></ul>
          </section>
          <section class="rw-katman rw-alt">
            <h4>Gerçek klasör <small>alt katman</small></h4>
            <ul data-alt></ul>
          </section>
        </div>
        <div class="rw-dugmeler">
          <button type="button" data-calistir>Ajanı çalıştır</button>
          <button type="button" data-cop hidden>Çöpe at</button>
          <button type="button" data-onayla hidden>Onayla ve birleştir</button>
        </div>
      </div>`;
    const q = (s: string) => this.querySelector<HTMLElement>(`[data-${s}]`)!;
    this.$ = { log: q('log'), ust: q('ust'), alt: q('alt'), ustk: q('ustk'), calistir: q('calistir'), cop: q('cop'), onayla: q('onayla') };
    this.$.calistir.addEventListener('click', () => this.calistir());
    this.$.cop.addEventListener('click', () => this.bitir(false));
    this.$.onayla.addEventListener('click', () => this.bitir(true));
    this.ciz();
  }

  private ciz() {
    this.$.alt.innerHTML = this.alt.map((a) => `<li>${kac(a)}</li>`).join('');
    this.$.ust.innerHTML = this.ust.length
      ? this.ust.map((d) => `<li data-d="${d.durum}"><b>${{ sil: '−', degisti: '~', yeni: '+' }[d.durum!]}</b>${kac(d.ad)}</li>`).join('')
      : '<li class="rw-bos">boş</li>';
    // Alt katmanda, üstte değişen dosya gölgeleniyor: ajan onu öyle görüyor.
    for (const li of this.$.alt.querySelectorAll('li')) {
      const u = this.ust.find((d) => d.ad === li.textContent);
      if (u) li.dataset.golge = u.durum;
    }
  }

  private async calistir() {
    if (this.calisiyor) return;
    this.calisiyor = true;
    const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.$.calistir.hidden = true;
    this.alt = [...ALT]; this.ust = []; this.ciz();
    this.$.log.innerHTML = '';
    for (const k of KOMUTLAR) {
      const li = document.createElement('li');
      li.dataset.tur = k.tur;
      li.innerHTML = `<code>$ <span></span></code><output></output>`;
      this.$.log.append(li);
      const span = li.querySelector('span')!;
      if (az) span.textContent = k.cmd;
      else for (let i = 1; i <= k.cmd.length; i++) { span.textContent = k.cmd.slice(0, i); await bekle(22); }
      await bekle(az ? 0 : 260);
      li.querySelector('output')!.textContent = k.cikti;
      if (k.dosya) { this.ust.push(k.dosya); this.ciz(); this.$.ustk.animate?.([{ transform: 'translateY(-6px)' }, { transform: 'none' }], { duration: 300 }); }
      await bekle(az ? 0 : 380);
    }
    this.$.cop.hidden = false;
    this.$.onayla.hidden = false;
    this.calisiyor = false;
  }

  private async bitir(onay: boolean) {
    const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.$.cop.hidden = this.$.onayla.hidden = true;
    const anim = !az && this.$.ustk.animate
      ? this.$.ustk.animate(onay
          ? [{ transform: 'none' }, { transform: 'translateY(70%) scale(.96)', opacity: 0 }]
          : [{ transform: 'none' }, { transform: 'translate(40%, -30%) rotate(8deg)', opacity: 0 }],
        { duration: 550, easing: 'cubic-bezier(.4,0,.6,1)' })
      : null;
    if (anim) await anim.finished;
    if (onay) {
      for (const d of this.ust) {
        if (d.durum === 'sil') this.alt = this.alt.filter((a) => a !== d.ad);
        if (d.durum === 'yeni') this.alt.push(d.ad);
      }
    }
    this.ust = [];
    this.ciz();
    const li = document.createElement('li');
    li.dataset.tur = 'son';
    li.innerHTML = `<output>${onay ? 'Değişiklikler gerçek klasöre geçti. Deploy isteği zaten gitmişti.' : 'Üst katman silindi, klasör ilk hali. Deploy isteği yine de gitti.'}</output>`;
    this.$.log.append(li);
    this.$.calistir.textContent = 'Baştan';
    this.$.calistir.hidden = false;
  }
}

customElements.define('c-rewind', Rewind);
export {};
