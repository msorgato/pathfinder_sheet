/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';
import type { FeatDefinition } from '../types';
import { FEAT_TYPE_LABELS, featTypeLabel } from '../data/featLabels';
import { buildFeats, cleanText, featId, parseRows, parseType, type FeatOverrides, type FeatRow } from '../../scripts/import-feats';

const { feats } = JSON.parse(readFileSync(join(__dirname, '../../public/data/feats.json'), 'utf-8')) as { feats: FeatDefinition[] };
const byId = new Map(feats.map(f => [f.id, f]));

describe('feat catalogue (public/data/feats.json)', () => {
  it('has unique ids and names', () => {
    expect(byId.size).toBe(feats.length);
    expect(new Set(feats.map(f => f.name.toLowerCase())).size).toBe(feats.length);
  });

  it('includes the core feats with their prerequisites', () => {
    expect(byId.get('attacco_poderoso')).toMatchObject({ originalName: 'Power Attack', type: 'Combat', prerequisites: 'Forza 13, Bonus di Attacco Base +1' });
    expect(byId.get('mobilita')).toMatchObject({ name: 'Mobilità', prerequisites: 'Schivare' });
    expect(byId.get('scrivere_pergamene')).toMatchObject({ type: 'Item Creation' });
    for (const id of ['iniziativa_migliorata', 'tiro_preciso', 'volonta_di_ferro', 'riflessi_fulminei', 'colpo_vitale', 'persuasivo'])
      expect(byId.has(id), id).toBe(true);
  });

  it('keeps the published ids of renamed and dropped feats', () => {
    expect(byId.get('pilota_attento')?.name).toBe('Volatore Prudente');
    expect(byId.get('abile_acchiappatutto')?.name).toBe('Presa Lesta');
    expect(byId.get('incitare_paranoie')?.name).toBe('Instillare Paranoia');
    expect(byId.get('critico_coinvolgente')?.name).toBe('Critico Conciliatore');
    expect(byId.get('preparazione_di_incantesimi_brillanti')?.name).toBe('Preparazione Brillante degli Incantesimi');
    expect(byId.get('percepire_supposizoni')?.name).toBe('Percepire Supposizioni');
    expect(byId.has('innominato')).toBe(true);
  });

  it('keeps homonyms apart, the published id on the feat it already meant', () => {
    expect(byId.get('sguardo_intimidatorio')?.prerequisites).toBe('Privilegio di classe Occhiata Ipnotica');
    expect(byId.get('sguardo_intimidatorio_sguardo_austero')?.prerequisites).toContain('Sguardo Austero');
    expect(byId.get('incanalare_forza_aasimar')?.prerequisites).toContain('Aasimar');
    expect(byId.get('condividere_incantesimi_migliorato')?.type).toBe('General');
    expect(byId.get('condividere_incantesimi_migliorato_squadra')?.type).toBe('Teamwork');
  });

  it('has no leftovers of the source markup', () => {
    const text = (f: FeatDefinition) => `${f.name}\n${f.prerequisites ?? ''}\n${f.benefit}`;
    expect(feats.filter(f => /[#|[\]<>{}’\u00ad]|&\w+;/.test(text(f))).map(f => f.id)).toEqual([]);
    expect(feats.filter(f => /(Bonus di Attacco Base|BAB) \d/.test(f.prerequisites ?? '')).map(f => f.id)).toEqual([]);
    expect(feats.filter(f => /[a-zàèìòù][A-Z]/.test(text(f))).map(f => f.id)).toEqual([]);
    expect(feats.filter(f => !f.name || !f.benefit).map(f => f.id)).toEqual([]);
  });

  it('has an Italian label for every type', () => {
    expect(feats.filter(f => !(f.type in FEAT_TYPE_LABELS) || (f.subtype && !(f.subtype in FEAT_TYPE_LABELS)))).toEqual([]);
    expect(featTypeLabel(byId.get('stile_della_follia')!)).toBe('Combattimento, Stile');
    expect(byId.get('muro_di_scudi')).toMatchObject({ type: 'Combat', subtype: 'Teamwork' });
    expect(byId.get('critico_dissolvente')).toMatchObject({ type: 'Combat', subtype: 'Critical' });
  });
});

describe('feat import', () => {
  const row = (over: Partial<FeatRow> = {}): FeatRow =>
    ({ name: 'Mobilità', originalName: 'Mobility', type: 'Combattimento', prerequisites: 'Schivare', benefit: '+4 alla CA', source: 'Manuale', ...over });
  const none: FeatOverrides = { feats: {}, replace: [], keep: [] };

  it('reads the rows of the saved page', () => {
    const cell = (c: string) => `<td>${c}\n</td>`;
    const html = `<table class="wikitable wiki-table-filter"><tr><th>Nome</th></tr><tr>${
      ['<div style="x"><a href="y">Mobilità</a></div>', 'Mobility', '<a>Combattimento</a>, <a>Stile</a>', '<a>Schivare</a>,&nbsp;l&#39;altro', 'A<br />B', 'Manuale'].map(cell).join('')
    }</tr></table>`;
    expect(parseRows(html)).toEqual([row({ type: 'Combattimento, Stile', prerequisites: "Schivare, l'altro", benefit: 'A B' })]);
    expect(() => parseRows('<p></p>')).toThrow('non trovata');
  });

  it('corrects the systematic errors', () => {
    expect(cleanText('Critico Focalizzato, Bonus di Attacco Base 9')).toBe('Critico Focalizzato, Bonus di Attacco Base +9');
    expect(cleanText('Bonus di Attacco Base +9')).toBe('Bonus di Attacco Base +9');
    expect(cleanText('classe #Grinta (Str)|Grinta, 11 ° livello')).toBe('classe Grinta, 11° livello');
    expect(cleanText("E' un’arma [[Disarmare] ora")).toBe("È un'arma Disarmare ora");
  });

  it('maps types, ids and overrides', () => {
    expect(parseType('Generali, Grinta')).toEqual({ type: 'General', subtype: 'Grit' });
    expect(() => parseType('Ignota')).toThrow('sconosciuta');
    expect(featId("Orrore dell'Abbraccio Letale")).toBe('orrore_dell_abbraccio_letale');
    const [f] = buildFeats([row()], { ...none, feats: { 'Mobilità|Manuale': { id: 'vecchio' } } }, []);
    expect(f).toMatchObject({ id: 'vecchio', name: 'Mobilità' });
  });

  it('stops on ambiguous or lost data', () => {
    const old = { id: 'perso', name: 'Perso' } as FeatDefinition;
    expect(() => buildFeats([row(), row()], none, [])).toThrow('id ripetuto');
    expect(() => buildFeats([row()], none, [old])).toThrow('perso');
    expect(buildFeats([row()], { ...none, keep: ['perso'] }, [old])).toContain(old);
    expect(() => buildFeats([row()], { ...none, replace: [{ feat: 'Mobilità', from: 'zzz', to: '' }] }, [])).toThrow('zzz');
    expect(() => buildFeats([row()], { ...none, feats: { 'Altro|Manuale': {} } }, [])).toThrow('inutilizzata');
  });
});
