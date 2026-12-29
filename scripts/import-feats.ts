/// <reference types="node" />
/**
 * Generates public/data/feats.json from the feat database of the
 * golarion.altervista.org wiki, saved by hand from the browser.
 *
 *   node scripts/import-feats.ts "<saved page>.html"
 *
 * Source page: https://golarion.altervista.org/wiki/Database_Talenti
 * Ids are stored in the characters: a published id must never disappear. Renamed feats,
 * homonyms and typing errors of the source live in feat-overrides.json.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { FeatDefinition, FeatType } from '../src/types/index.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, '..', 'public', 'data', 'feats.json');
const OVERRIDES = join(HERE, 'feat-overrides.json');

export interface FeatRow {
  name: string;
  originalName: string;
  type: string;
  prerequisites: string;
  benefit: string;
  source: string;
}

export interface FeatOverrides {
  /** By "name|manual": published id of a renamed feat, distinct id and name of a homonym, wrong type. */
  feats: Record<string, { id?: string; name?: string; type?: string }>;
  /** Typing errors of the source; a text that is no longer there is an error, so that stale entries get removed. */
  replace: { feat: string; from: string; to: string }[];
  /** Published ids that the source no longer lists. */
  keep: string[];
}

const TYPES: Record<string, FeatType> = {
  Combattimento: 'Combat', Generali: 'General', Metamagia: 'Metamagic', 'Creazione Oggetto': 'Item Creation',
  Squadra: 'Teamwork', Stile: 'Style', Critico: 'Critical', Grinta: 'Grit', Eleganza: 'Panache', Occhiata: 'Gaze',
  'Incanalare Energia': 'Channeling', Eroici: 'Heroic', Allineamento: 'Alignment', Mostruosi: 'Monster',
  Mitici: 'Mythic', Trama: 'Story',
};

// ── Parsing ─────────────────────────────────────────────────────────────────

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', shy: '' };

function cellText(html: string): string {
  return html
    .replace(/<br\s*\/?>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&([a-z]+);/g, (m, n: string) => ENTITIES[n] ?? m)
    .replace(/\u00ad/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Rows of the feat table of the saved page. */
export function parseRows(html: string): FeatRow[] {
  const start = html.search(/<table class="[^"]*wiki-table-filter/);
  if (start < 0) throw new Error('tabella dei talenti non trovata');
  const table = html.slice(start, html.indexOf('</table>', start));
  return table.split(/<tr[ >]/).slice(1).flatMap(tr => {
    const cells = [...tr.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(m => cellText(m[1]));
    if (cells.length === 0) return []; // header
    if (cells.length !== 6) throw new Error(`riga con ${cells.length} colonne: ${cells.join(' | ')}`);
    const [name, originalName, type, prerequisites, benefit, source] = cells;
    return [{ name, originalName, type, prerequisites, benefit, source }];
  });
}

/** Systematic errors of the source: leftover link markup, curly quotes, base attack bonus without "+". */
export function cleanText(text: string): string {
  return text
    .replace(/#[^#|]*\|/g, '')
    .replace(/\[\[([^\]]*)\]\]?/g, '$1')
    .replace(/’/g, "'")
    .replace(/(^|[.:] )E' /g, '$1È ')
    .replace(/(Bonus di Attacco Base|BAB) (\d)/g, '$1 +$2')
    .replace(/(\d) ([°º])/g, '$1$2');
}

export function featId(name: string): string {
  return name
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

/** "Combattimento, Stile" → type and subtype. */
export function parseType(text: string): Pick<FeatDefinition, 'type' | 'subtype'> {
  const [type, subtype, ...rest] = text.split(',').map(t => {
    const known = TYPES[t.trim()];
    if (!known) throw new Error(`tipologia sconosciuta: ${text}`);
    return known;
  });
  if (rest.length) throw new Error(`troppe tipologie: ${text}`);
  return subtype ? { type, subtype } : { type };
}

// ── Building ────────────────────────────────────────────────────────────────

/** Feats of the source, corrected; `published` are the current ones, whose ids must all survive. */
export function buildFeats(rows: FeatRow[], ov: FeatOverrides, published: FeatDefinition[]): FeatDefinition[] {
  const keys = new Set(rows.map(r => `${r.name}|${r.source}`));
  for (const key of Object.keys(ov.feats)) if (!keys.has(key)) throw new Error(`eccezione inutilizzata: ${key}`);

  const pending = new Set(ov.replace);
  const feats = rows.map((r): FeatDefinition => {
    const o = ov.feats[`${r.name}|${r.source}`] ?? {};
    const fix = (text: string) => ov.replace.filter(x => x.feat === r.name).reduce((t, x) => {
      if (!t.includes(x.from)) return t;
      pending.delete(x);
      return t.replace(x.from, x.to);
    }, cleanText(text));
    const name = o.name ?? cleanText(r.name);
    const benefit = fix(r.benefit);
    return {
      id: o.id ?? featId(name), name, originalName: cleanText(r.originalName),
      description: benefit, prerequisites: fix(r.prerequisites), benefit, ...parseType(o.type ?? r.type),
    };
  });
  if (pending.size) throw new Error(`refusi non trovati nella fonte: ${[...pending].map(x => `${x.feat} "${x.from}"`).join(', ')}`);

  for (const id of ov.keep) {
    const old = published.find(f => f.id === id);
    if (!old) throw new Error(`talento da conservare non trovato: ${id}`);
    feats.push(old);
  }

  const ids = new Set<string>();
  const names = new Set<string>();
  for (const f of feats) {
    if (ids.has(f.id)) throw new Error(`id ripetuto: ${f.id}`);
    if (names.has(f.name.toLowerCase())) throw new Error(`nome ripetuto: ${f.name}`);
    ids.add(f.id);
    names.add(f.name.toLowerCase());
  }
  const lost = published.filter(f => !ids.has(f.id));
  if (lost.length) throw new Error(`id pubblicati che sparirebbero: ${lost.map(f => f.id).join(', ')}`);
  return feats;
}

function main() {
  const page = process.argv[2];
  if (!page) throw new Error('uso: node scripts/import-feats.ts "<pagina salvata>.html"');
  const published = (JSON.parse(readFileSync(OUT, 'utf-8')) as { feats: FeatDefinition[] }).feats;
  const overrides = JSON.parse(readFileSync(OVERRIDES, 'utf-8')) as FeatOverrides;
  const feats = buildFeats(parseRows(readFileSync(page, 'utf-8')), overrides, published);

  writeFileSync(OUT, JSON.stringify({ version: 2, exportedAt: new Date().toISOString(), feats }, null, 2) + '\n', 'utf-8');

  const known = new Map(published.map(f => [f.id, f]));
  const differs = (k: 'name' | 'prerequisites' | 'benefit' | 'type') => feats.filter(f => known.has(f.id) && known.get(f.id)![k] !== f[k]).length;
  console.log(`feats.json: ${feats.length} talenti, ${feats.filter(f => !known.has(f.id)).length} nuovi`);
  console.log(`modificati: ${differs('name')} nomi, ${differs('prerequisites')} prerequisiti, ${differs('benefit')} benefici, ${differs('type')} tipi`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
