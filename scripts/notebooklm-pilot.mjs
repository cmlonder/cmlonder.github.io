import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmod, mkdir, mkdtemp, readFile, realpath, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify, parseArgs } from 'node:util';

const run = promisify(execFile);
const repo = await realpath(fileURLToPath(new URL('..', import.meta.url)));
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const formats = {
  Report: ['report', 'md'],
  'Slide Deck': ['slide-deck', 'pdf'],
  Quiz: ['quiz', 'json'],
  Flashcards: ['flashcards', 'json'],
};

async function notebooklm(args) {
  const { stdout } = await run('notebooklm', ['--quiet', ...args], {
    timeout: 120_000,
    maxBuffer: 16 * 1024 * 1024,
  });
  return stdout;
}

async function atomicWrite(path, data) {
  const temporary = await mkdtemp(join(dirname(path), '.write-'));
  try {
    const file = join(temporary, 'data');
    await writeFile(file, data, { mode: 0o600 });
    await rename(file, path);
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
}

function inspect(bytes, type) {
  if (type === 'Slide Deck' && bytes.subarray(0, 5).toString() !== '%PDF-') {
    throw new Error('PDF imzası geçersiz');
  }
  if (!bytes.length || (type === 'Report' && !bytes.toString('utf8').trim())) {
    throw new Error('Çıktı boş');
  }
  if (type === 'Quiz' || type === 'Flashcards') {
    const data = JSON.parse(bytes);
    const items = data?.[type === 'Quiz' ? 'questions' : 'cards'];
    if (!Array.isArray(items) || !items.length) throw new Error('Çalışma seti boş veya biçimi değişti');
    return { itemCount: items.length };
  }
  return {};
}

async function main() {
  const { values } = parseArgs({
    options: {
      notebook: { type: 'string' },
      out: { type: 'string' },
      sample: { type: 'boolean' },
      'source-map': { type: 'boolean' },
      source: { type: 'string' },
      artifact: { type: 'string', multiple: true, default: [] },
    },
  });
  if (!uuid.test(values.notebook ?? '') || !values.out || !isAbsolute(values.out)
      || Number(Boolean(values.sample)) + Number(Boolean(values.source)) + Number(Boolean(values.artifact.length)) > 1) {
    throw new Error('Kullanım: pnpm books:pilot --notebook UUID --out /özel/dizin [--source-map] [--sample | --source UUID | --artifact UUID ...]');
  }
  const target = resolve(values.out);
  // Var olan üst dizini çözerek sembolik bağlantı üzerinden depoya yazmayı önle.
  const parent = await realpath(dirname(target));
  const candidate = join(parent, relative(dirname(target), target));
  const insideRepo = path => {
    const rel = relative(repo, path);
    return rel === '' || (!rel.startsWith('../') && !isAbsolute(rel));
  };
  if (insideRepo(candidate)) throw new Error('Çıktı dizini blog deposunun dışında olmalı');
  await mkdir(candidate, { mode: 0o700, recursive: true });
  const out = await realpath(candidate);
  if (insideRepo(out)) throw new Error('Çıktı dizini blog deposunun dışında olmalı');

  const scope = ['--notebook', values.notebook];
  const sources = JSON.parse(await notebooklm(['source', 'list', ...scope, '--json']));
  const artifacts = JSON.parse(await notebooklm(['artifact', 'list', ...scope, '--json']));
  if (sources.notebook_id !== values.notebook || artifacts.notebook_id !== values.notebook
      || !Array.isArray(sources.sources) || !Array.isArray(artifacts.artifacts)) {
    throw new Error('NotebookLM envanter sözleşmesi değişti');
  }
  const rows = artifacts.artifacts.filter(row => row.status === 'completed' && Object.hasOwn(formats, row.type));
  let selected = values.sample
    ? Object.keys(formats).map(type => rows.find(row => row.type === type)).filter(Boolean)
    : [...new Set(values.artifact)].map(id => {
      const row = rows.find(item => item.id === id);
      if (!uuid.test(id) || !row) throw new Error('Seçilen çıktı tamamlanmış envanterde bulunamadı');
      return row;
    });

  await atomicWrite(join(out, 'inventory.json'), JSON.stringify({ sources, artifacts }, null, 2));
  if (values['source-map'] || values.source) {
    const { stdout } = await run(process.env.NOTEBOOKLM_PYTHON || 'python3', [
      fileURLToPath(new URL('./notebooklm-source-map.py', import.meta.url)),
      values.notebook,
    ], { timeout: 120_000, maxBuffer: 4 * 1024 * 1024 });
    const links = JSON.parse(stdout);
    const sourcesById = new Map(sources.sources.map(source => [source.id, {
      sourceId: source.id,
      artifacts: {},
    }]));
    const unmatched = [];
    for (const row of rows) {
      const sourceIds = links[row.id];
      if (!sourceIds?.length || sourceIds.some(id => !sourcesById.has(id))) {
        unmatched.push(row.id);
        continue;
      }
      for (const id of sourceIds) {
        const section = sourcesById.get(id);
        (section.artifacts[formats[row.type][0]] ??= []).push(row.id);
      }
    }
    const sections = [...sourcesById.values()].map(section => ({
      ...section,
      slides: section.artifacts['slide-deck']?.length ? 'available' : 'pending',
    }));
    if (values.source) {
      const section = sourcesById.get(values.source);
      if (!section) throw new Error('Kaynak envanterde bulunamadı');
      const ids = new Set(Object.values(section.artifacts).flat());
      selected = rows.filter(row => ids.has(row.id));
    }
    await atomicWrite(join(out, 'source-map.json'), JSON.stringify({
      notebookId: values.notebook,
      relation: 'native',
      sections,
      unmatched,
    }, null, 2));
    console.log(JSON.stringify({
      mappedArtifacts: rows.length - unmatched.length,
      unmatchedArtifacts: unmatched.length,
      sourcesWithoutSlides: sections.filter(section => section.slides === 'pending').length,
      sourcesReadyWithoutSlides: sections.filter(section => section.slides === 'pending'
        && section.artifacts.report && section.artifacts.quiz && section.artifacts.flashcards).length,
    }, null, 2));
  }

  const exports = [];
  for (const row of selected) {
    const [kind, extension] = formats[row.type];
    const temporary = await mkdtemp(join(out, '.download-'));
    try {
      if (!uuid.test(row.id)) throw new Error('Geçersiz çıktı kimliği');
      const output = join(temporary, 'original.' + extension);
      await notebooklm(['download', kind, output, ...scope, '--artifact', row.id]);
      const bytes = await readFile(output);
      const details = inspect(bytes, row.type);
      const sha256 = createHash('sha256').update(bytes).digest('hex');
      const path = row.id + '.' + sha256 + '.' + extension;
      await chmod(output, 0o600);
      await rename(output, join(out, path));
      exports.push({ id: row.id, type: row.type, path, sha256, bytes: bytes.length, ...details });
    } catch (error) {
      // CLI hatası özel başlık veya dosya yolu içerebilir.
      exports.push({ id: row.id, type: row.type, failed: true, code: error.code ?? 'invalid_export' });
      process.exitCode = 1;
      if (error.code === 75 || error.killed) break;
    } finally {
      await rm(temporary, { recursive: true, force: true });
    }
  }
  const summary = {
    sourceCount: sources.sources.length,
    artifactCount: artifacts.artifacts.length,
    types: Object.fromEntries(Object.keys(formats).map(type => [type, rows.filter(row => row.type === type).length])),
    requested: selected.length,
    exports,
  };
  if (selected.length) await atomicWrite(join(out, 'pilot-report.json'), JSON.stringify(summary, null, 2));
  console.log(JSON.stringify(summary, null, 2));
}

await main().catch(error => {
  console.error(error.cmd ? 'NotebookLM komutu tamamlanamadı. CLI oturumunu, defter erişimini ve kaynak eşleştirmesi için Python kurulumunu kontrol edin.' : error.message);
  process.exitCode = 1;
});
