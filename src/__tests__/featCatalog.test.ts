/// <reference types="node" />
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Character, FeatDefinition } from '../types';
import { evaluateFeats, groupFeats, sectionType, FEAT_SECTION_ORDER } from '../utils/featCatalog';
import { FEAT_TYPES } from '../data/featLabels';

const feat = (name: string, over: Partial<FeatDefinition> = {}): FeatDefinition =>
  ({ id: name.toLowerCase().replace(/\W+/g, '_'), name, description: '', benefit: '', type: 'General', ...over });

const hero = (race: string, classId: string, str = 12): Character => ({
  id: 'c', name: 'T', race, alignment: 'NG',
  baseAbilityScores: { str, dex: 14, con: 12, int: 14, wis: 10, cha: 10 }, abilityIncreases: [],
  classes: [{ classId, level: 1, favoredClassBonus: [] }], totalLevel: 1,
  skills: [], feats: [],
} as unknown as Character);

const catalog = [
  feat('Allerta'),
  feat('Schivare', { type: 'Combat' }),
  feat('Affondo', { type: 'Combat', prerequisites: 'Forza 15' }),
  feat('Attacco Poderoso', { type: 'Combat', originalName: 'Power Attack' }),
  feat('Stile della Gru', { type: 'Combat', subtype: 'Style' }),
  feat('Volontà di Ferro', { benefit: '+2 ai TS su Volontà' }),
];
const evaluated = evaluateFeats(catalog, hero('human', 'fighter'));
const names = (opts?: Parameters<typeof groupFeats>[1]) =>
  groupFeats(evaluated, opts).sections.flatMap(s => s.feats.map(e => e.feat.name));

describe('groupFeats', () => {
  it('puts every feat in one section, by subtype or type, in the fixed order', () => {
    const { sections } = groupFeats(evaluated);
    expect(sections.map(s => s.type)).toEqual(['Combat', 'Style', 'General']);
    expect(names()).toHaveLength(catalog.length);
    expect(sections[1].feats.map(e => e.feat.name)).toEqual(['Stile della Gru']);
  });

  it('counts the feats that can be chosen and lists them first', () => {
    const combat = groupFeats(evaluated).sections[0];
    expect([combat.available, combat.total]).toEqual([2, 3]);
    expect(combat.feats.map(e => e.feat.name)).toEqual(['Attacco Poderoso', 'Schivare', 'Affondo']);
  });

  it('searches Italian name, English name and benefit, ignoring case and accents', () => {
    expect(names({ query: 'volonta' })).toEqual(['Volontà di Ferro']);
    expect(names({ query: 'POWER attack' })).toEqual(['Attacco Poderoso']);
    expect(names({ query: 'ts su' })).toEqual(['Volontà di Ferro']);
    expect(names({ query: 'zzz' })).toEqual([]);
  });

  it('hides unavailable feats on request and says how many', () => {
    expect(names({ onlyAvailable: true })).not.toContain('Affondo');
    expect(groupFeats(evaluated, { onlyAvailable: true }).hidden).toBe(1);
    expect(groupFeats(evaluated, { query: 'affondo', onlyAvailable: true })).toEqual({ sections: [], hidden: 1 });
  });

  it('a mythic feat is always to be verified', () => {
    const [mythic] = evaluateFeats([feat('Schivare (Mitico)', { type: 'Mythic' })], hero('human', 'fighter'));
    expect(mythic.status).toBe('verify');
    expect(mythic.unverifiedTerms).toEqual(['personaggio mitico']);
  });
});

describe('the whole database', () => {
  const { feats } = JSON.parse(readFileSync(join(__dirname, '../../public/data/feats.json'), 'utf-8')) as { feats: FeatDefinition[] };

  it('every type has a place in the section order', () => {
    expect([...FEAT_SECTION_ORDER].sort()).toEqual([...FEAT_TYPES].sort());
    expect(feats.filter(f => !FEAT_SECTION_ORDER.includes(sectionType(f)))).toEqual([]);
  });

  it.each([['human', 'fighter'], ['elf', 'wizard']])('%s %s: every unavailable feat says what is missing', (race, classId) => {
    const all = evaluateFeats(feats, hero(race, classId));
    expect(all.filter(e => e.status === 'unavailable' && e.unmetTerms.length === 0)).toEqual([]);
    expect(groupFeats(all).sections.reduce((sum, s) => sum + s.total, 0)).toBe(feats.length);
  });
});
