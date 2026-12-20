/**
 * <c-rewind>: RewindBPF'in katman fikri elle oynanır halde. Ajan komutları
 * terminalde akıyor, her yazma ve silme üst katmana düşüyor, alt katman
 * (gerçek klasör) dokunulmadan duruyor. Sonunda okur ya çöpe atıyor ya da
 * onaylıyor. Klasör dışına giden istek bilerek geri alınamıyor.
 */
import { sozluk } from './dil';
const t = sozluk({'silindi (üst katmanda)': 'deleted (in the upper layer)', 'değişti (üst katmanda)': 'changed (in the upper layer)', 'izin yok, Landlock okumayı engelledi': 'permission denied, Landlock blocked the read', 'yeni dosya (üst katmanda)': 'new file (in the upper layer)', 'gitti, klasör dışında, geri alınmaz': 'sent, outside the folder, cannot be undone', 'Ajanın terminali': "The agent's terminal", 'ajan · korumalı klasör': 'agent · sandboxed folder', 'tek kullanımlık': 'throwaway', 'boş': 'empty', 'Gerçek klasör': 'Real folder', 'alt katman': 'lower layer', 'Üst katman': 'Upper layer', 'Ajanı çalıştır': 'Run the agent', 'Çöpe at': 'Throw away', 'Onayla ve birleştir': 'Approve and merge', 'Değişiklikler gerçek klasöre geçti. Deploy isteği zaten gitmişti.': 'The changes moved into the real folder. The deploy request had already gone out.', 'Üst katman silindi, klasör ilk hali. Deploy isteği yine de gitti.': 'The upper layer is gone and the folder is back to how it was. The deploy request still went out.', 'Baştan': 'Start over'});

type Dosya = { ad: string; durum?: 'sil' | 'degisti' | 'yeni' };
type Komut = { cmd: string; cikti: string; tur: 'yaz' | 'engel' | 'dis'; dosya?: Dosya };

const ALT: string[] = ['src/app.go', 'src/legacy/', 'config.yml', 'go.mod', '.env'];
const KOMUTLAR: Komut[] = [
  { cmd: 'rm -rf src/legacy', cikti: t('silindi (üst katmanda)'), tur: 'yaz', dosya: { ad: 'src/legacy/', durum: 'sil' } },
  { cmd: "sed -i 's/3000/8080/' config.yml", cikti: t('değişti (üst katmanda)'), tur: 'yaz', dosya: { ad: 'config.yml', durum: 'degisti' } },
  { cmd: 'cat .env', cikti: t('izin yok, Landlock okumayı engelledi'), tur: 'engel' },
  { cmd: 'echo "- [ ] port" > TODO.md', cikti: t('yeni dosya (üst katmanda)'), tur: 'yaz', dosya: { ad: 'TODO.md', durum: 'yeni' } },
  { cmd: 'curl -X POST api.example.com/deploy', cikti: t('gitti, klasör dışında, geri alınmaz'), tur: 'dis' },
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
        <div class="rw-term" aria-label="${t('Ajanın terminali')}">
          <p class="rw-bas"><i></i><i></i><i></i><span>${t('ajan · korumalı klasör')}</span></p>
          <ol data-log aria-live="polite"><li><code>$ <span class="rw-imlec"></span></code></li></ol>
        </div>
        <div class="rw-katmanlar">
          <section class="rw-katman rw-ust" data-ustk>
            <h4>${t('Üst katman')} <small>${t('tek kullanımlık')}</small></h4>
            <ul data-ust><li class="rw-bos">${t('boş')}</li></ul>
          </section>
          <section class="rw-katman rw-alt">
            <h4>${t('Gerçek klasör')} <small>${t('alt katman')}</small></h4>
            <ul data-alt></ul>
          </section>
        </div>
        <div class="rw-dugmeler">
          <button type="button" data-calistir>${t('Ajanı çalıştır')}</button>
          <button type="button" data-cop hidden>${t('Çöpe at')}</button>
          <button type="button" data-onayla hidden>${t('Onayla ve birleştir')}</button>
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
      : `<li class="rw-bos">${t('boş')}</li>`;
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
    li.innerHTML = `<output>${t(onay ? 'Değişiklikler gerçek klasöre geçti. Deploy isteği zaten gitmişti.' : 'Üst katman silindi, klasör ilk hali. Deploy isteği yine de gitti.')}</output>`;
    this.$.log.append(li);
    this.$.calistir.textContent = t('Baştan');
    this.$.calistir.hidden = false;
  }
}

customElements.define('c-rewind', Rewind);
export {};
