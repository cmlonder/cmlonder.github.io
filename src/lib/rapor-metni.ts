/**
 * İnteraktif kitap bölüm metnini (NotebookLM'den gelen yarı-Markdown) bloklara
 * ayırır ve satır içi işaretleri HTML'e çevirir.
 *
 * Metin import'ta baştan üretildiği için düzeltmeler veride değil burada:
 * iç içe listeler, "> " alıntıları, *italik*, V_(t+1) alt simgeleri. Elle
 * çizilmiş ASCII şemalar src/data/kitap-semalar.ts'teki gerçek şemalarla
 * değiştiriliyor; orada karşılığı olmayan bir şema eşit aralıklı yazıyla
 * basılıyor ki hizası bozulmasın.
 */
import { semalar, type Sema } from '../data/kitap-semalar';

export type Madde = { text: string; devam: string[]; alt?: Liste };
export type Liste = { kind: 'list'; ordered: boolean; items: Madde[] };
export type Blok =
  | { kind: 'paragraph'; text: string }
  | Liste
  | { kind: 'table'; header: string[]; rows: string[][] }
  | { kind: 'alinti'; blocks: Blok[] }
  | { kind: 'sema'; sema: Sema }
  | { kind: 'pre'; lines: string[] };

const tableLine = /^\s*\|.+\|\s*$/;
const marker = /^(\s*)(?:([-+*])|(\d+)\.)\s+(.+)$/;
const alinti = /^\s*>/;
const cizim = /[─│┌┐└┘├┤┬┴┼═║╔╗╚╝▶►◄▼▲]|^\s*\+-{3,}|-{3,}>|<-{3,}/;
const cells = (line: string) => line.trim().slice(1, -1).split('|').map(value => value.trim());
const SEMA = /^⁣sema:(\d+)$/;

/** Kitap verisindeki ASCII şemaları yer tutucu satırla değiştirir; bulunamayan şema build'i durdurur. */
function semalariYerlestir(text: string, yer: string): { text: string; liste: Sema[] } {
  const liste: Sema[] = [];
  const [kitap, bolum, alt] = yer.split('/');
  let lines = text.split('\n');
  for (const s of semalar(kitap, bolum, alt)) {
    let i = lines.findIndex(l => l.includes(s.bas));
    let j = i < 0 ? -1 : lines.findIndex((l, n) => n >= i && l.includes(s.son));
    if (i < 0 || j < 0) throw new Error(`Kitap şeması bulunamadı: ${yer} "${s.bas}" … "${s.son}"`);
    // Kutunun üst ve alt çerçeve çizgileri de şemaya ait.
    const cerceve = /^\s*[+┌└╔╚├|│]?[-─═+┬┴]{3,}/;
    while (i > 0 && cerceve.test(lines[i - 1])) i--;
    while (j + 1 < lines.length && (cerceve.test(lines[j + 1]) || /^\s*[|│└]/.test(lines[j + 1]))) j++;
    lines = [...lines.slice(0, i), '', `⁣sema:${liste.length}`, '', ...lines.slice(j + 1)];
    liste.push(s);
  }
  return { text: lines.join('\n'), liste };
}

function listeKur(satirlar: { girinti: number; ordered: boolean; text: string; devam: string[] }[]): Liste {
  const taban = satirlar[0].girinti;
  const items: Madde[] = [];
  for (let k = 0; k < satirlar.length;) {
    const s = satirlar[k++];
    const madde: Madde = { text: s.text, devam: s.devam };
    const cocuk = [];
    while (k < satirlar.length && satirlar[k].girinti > taban) cocuk.push(satirlar[k++]);
    if (cocuk.length) madde.alt = listeKur(cocuk);
    items.push(madde);
  }
  return { kind: 'list', ordered: satirlar[0].ordered, items };
}

export function bloklaraAyir(text: string, yer = '', semaListesi: Sema[] = []): Blok[] {
  const blocks: Blok[] = [];
  const lines = text.split('\n');
  for (let index = 0; index < lines.length;) {
    const line = lines[index];
    if (!line.trim() || /^\s*(?:text|latex|math)\s*$/.test(line)) { index++; continue; }
    const sema = line.trim().match(SEMA);
    if (sema) { blocks.push({ kind: 'sema', sema: semaListesi[+sema[1]] }); index++; continue; }
    if (tableLine.test(line) && tableLine.test(lines[index + 1] ?? '')
        && cells(lines[index + 1]).every(cell => /^:?-{2,}:?$/.test(cell))) {
      const header = cells(line);
      const rows = [];
      index += 2;
      while (index < lines.length && tableLine.test(lines[index])) rows.push(cells(lines[index++]));
      blocks.push({ kind: 'table', header, rows });
      continue;
    }
    if (alinti.test(line)) {
      const ic = [];
      while (index < lines.length && alinti.test(lines[index])) ic.push(lines[index++].replace(/^\s*>\s?/, ''));
      blocks.push({ kind: 'alinti', blocks: bloklaraAyir(ic.join('\n'), yer, semaListesi) });
      continue;
    }
    if (marker.test(line)) {
      const satirlar: { girinti: number; ordered: boolean; text: string; devam: string[] }[] = [];
      while (index < lines.length) {
        const m = lines[index].match(marker);
        if (m) { satirlar.push({ girinti: m[1].replace(/\t/g, '    ').length, ordered: Boolean(m[3]), text: m[4], devam: [] }); index++; continue; }
        // Maddenin altında girintili, işaretsiz satır (formül, örnek): maddeye ait.
        if (/^\s{2,}\S/.test(lines[index]) && !alinti.test(lines[index]) && !cizim.test(lines[index])) { satirlar.at(-1)!.devam.push(lines[index++].trim()); continue; }
        break;
      }
      blocks.push(listeKur(satirlar));
      continue;
    }
    const paragraph = [line];
    index++;
    while (index < lines.length && lines[index].trim() && !marker.test(lines[index]) && !tableLine.test(lines[index]) && !alinti.test(lines[index]) && !SEMA.test(lines[index].trim())) {
      paragraph.push(lines[index++]);
    }
    if (paragraph.filter(l => cizim.test(l)).length >= 2) blocks.push({ kind: 'pre', lines: paragraph });
    else blocks.push({ kind: 'paragraph', text: paragraph.map(l => l.trim()).join(' ') });
  }
  return blocks;
}

export function raporBloklari(text: string, yer = ''): Blok[] {
  const { text: t, liste } = semalariYerlestir(text, yer);
  return bloklaraAyir(t, yer, liste);
}

const kacir = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** *italik*, **kalın** ve X_(alt) işaretlerini HTML'e çevirir; geri kalan her şey kaçırılır. */
export function satirIci(s: string): string {
  return kacir(s)
    .replace(/\\\*/g, '\u2064')
    .replace(/\^\*/g, '<sup>\u2064</sup>')
    .replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^\p{L}\p{N}*])\*(?!\s)([^*\n]+?)(?<!\s)\*(?![\p{L}\p{N}*])/gu, '$1<em>$2</em>')
    // İkinci geçiş: italik içinde italik, ör. *Teklif ... (*primary traveler*) ...*
    .replace(/(^|[^\p{L}\p{N}*])\*(?!\s)([^*\n]+?)(?<!\s)\*(?![\p{L}\p{N}*])/gu, '$1<em>$2</em>')
    .replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>')
    .replace(/([\p{L}\p{N}ΔΣ)])_\(((?:[^()]|\([^()]*\))+)\)/gu, '$1<sub>$2</sub>')
    .replace(/([\p{L}\p{N})]|<\/sup>)_(?:\{([^}]*)\}|([\p{L}\p{N}]{1,3})(?![\p{L}\p{N}]))/gu, (_, a, b, c) => `${a}<sub>${b ?? c}</sub>`)
    .replace(/\u2064/g, '*');
}

/** Tek satırlık, eşittir içeren, cümle gibi bitmeyen paragraf: formül. */
export const formulMu = (t: string) => t.length < 170 && / = /.test(t) && !/[.:]$/.test(t.trim()) && !/\s(ve|ile|için|olarak|bir)\s/.test(t);

/** Sahne çapası için bloğun düz başı. */
export const blokBasi = (block: Blok): string =>
  block.kind === 'paragraph' ? block.text
  : block.kind === 'list' ? block.items.map(i => i.text).join(' ')
  : block.kind === 'table' ? block.header.join(' | ')
  : block.kind === 'alinti' ? block.blocks.map(blokBasi).join(' ')
  : '';

const maddeHtml = (i: Madde) => satirIci(i.text) + i.devam.map(d => `<span class="devam">${satirIci(d)}</span>`).join('');
/** İç içe listeyi HTML olarak basar. */
export const listeHtml = (l: Liste): string => {
  const etiket = l.ordered ? 'ol' : 'ul';
  return `<${etiket}>${l.items.map(i => `<li>${maddeHtml(i)}${i.alt ? listeHtml(i.alt) : ''}</li>`).join('')}</${etiket}>`;
};

/** Bloğun içinde çapa olabilecek bütün başlangıçlar: her madde, alt liste ve maddeye bağlı satır. */
export function blokCapalari(block: Blok): string[] {
  if (block.kind === 'list') {
    const liste = (l: Liste): string[] => [l.items.map(i => i.text).join(' '), ...l.items.flatMap(i => [i.text, ...i.devam, ...(i.alt ? liste(i.alt) : [])])];
    return liste(block);
  }
  if (block.kind === 'alinti') return block.blocks.flatMap(blokCapalari);
  return [blokBasi(block)];
}
