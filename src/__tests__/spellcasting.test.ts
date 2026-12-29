/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';
import type { Character, CustomClassDefinition, SpellDefinition } from '../types';
import { getClass } from '../data/classes';
import { CONCENTRATION_DCS, concentrationDC } from '../data/concentrationDCs';
import { useDataStore } from '../store/dataStore';
import {
  casterLevel, casterLevelsByList, classSpellList, concentrationBonus, defaultCustomSpellLevel, minSpellLevel, resolveSpellcasting, spellLevelFor,
} from '../utils/spellcasting';

const spell = (id: string, levels: Record<string, number>) => ({ id, name: id, levels }) as SpellDefinition;
const SPELLS = [
  spell('armatura_magica', { wizard: 1, sorcerer: 1 }),
  spell('cura_ferite_leggere', { cleric: 1, bard: 1, druid: 1, paladin: 1 }),
  spell('palla_di_fuoco', { wizard: 3, sorcerer: 3 }),
  spell('dito_della_morte', { wizard: 7, cleric: 8 }),
  spell('guarigione', { cleric: 6, druid: 7 }),
  spell('senza_liste', {}),
];

const custom = (spellcasting: CustomClassDefinition['spellcasting'], id = 'mistico'): CustomClassDefinition => ({
  id, name: 'Mistico', description: '', hitDie: 8, status: 'published', armorProficiencies: [], weaponProficiencies: '',
  skillsPerLevel: 2, classSkills: [], bab: [], saves: { fort: [], ref: [], will: [] }, features: [], spellcasting,
  createdAt: 0, updatedAt: 0,
});

const hero = (classes: Array<[string, number]>): Character => ({
  id: 'c', classes: classes.map(([classId, level]) => ({ classId, level, favoredClassBonus: [] })),
} as unknown as Character);

describe('resolveSpellcasting', () => {
  it('a built-in class gives its own model', () => {
    const sc = resolveSpellcasting(getClass('wizard'))!;
    expect(sc).toMatchObject({ classId: 'wizard', ability: 'int', type: 'prepared', usesSpellbook: true, progression: 'full', maxSpellLevel: 9 });
    expect(resolveSpellcasting(getClass('fighter'))).toBeNull();
  });

  it('a complete custom class gives its own model', () => {
    const sc = resolveSpellcasting(custom({ enabled: true, ability: 'wis', type: 'prepared', school: 'divine', progression: 'medium', sourceList: 'cleric' }))!;
    expect(sc).toMatchObject({ ability: 'wis', type: 'prepared', school: 'divine', progression: 'medium', maxSpellLevel: 6, sourceList: 'cleric' });
    expect(sc.slots[5]).toBeDefined();
  });

  it('an old custom class with only a source list inherits from the sorcerer', () => {
    const sc = resolveSpellcasting(custom({ enabled: true, sourceList: 'sorcerer' }))!;
    expect(sc).toMatchObject({ ability: 'cha', type: 'spontaneous', school: 'arcane', progression: 'full', maxSpellLevel: 9 });
    expect(sc.spellsKnown).toBeDefined();
  });

  it('incomplete or disabled custom classes do not cast', () => {
    expect(resolveSpellcasting(custom({ enabled: true, customSpells: ['palla_di_fuoco'] }))).toBeNull();
    expect(resolveSpellcasting(custom({ enabled: true, ability: 'int' }))).toBeNull();
    expect(resolveSpellcasting(custom({ enabled: false, sourceList: 'wizard' }))).toBeNull();
    expect(resolveSpellcasting(custom(undefined))).toBeNull();
  });

  it('reduced + spontaneous is not valid', () => {
    expect(resolveSpellcasting(custom({ enabled: true, ability: 'cha', type: 'spontaneous', progression: 'reduced' }))).toBeNull();
  });
});

describe('spell list of a class', () => {
  const wizardLike = (extra: Partial<NonNullable<CustomClassDefinition['spellcasting']>> = {}) =>
    resolveSpellcasting(custom({ enabled: true, ability: 'int', type: 'prepared', progression: 'full', sourceList: 'wizard', ...extra }))!;

  it('a built-in class uses its own list', () => {
    const sc = resolveSpellcasting(getClass('cleric'))!;
    expect(classSpellList(sc, SPELLS).map(e => e.spell.id)).toEqual(['cura_ferite_leggere', 'dito_della_morte', 'guarigione']);
    expect(spellLevelFor(sc, SPELLS[4])).toBe(6);
  });

  it('is the union of source list and additional spells', () => {
    const sc = resolveSpellcasting(custom({ enabled: true, ability: 'wis', type: 'prepared', progression: 'full', sourceList: 'cleric', customSpells: ['palla_di_fuoco'], customSpellLevels: { palla_di_fuoco: 3 } }))!;
    const list = Object.fromEntries(classSpellList(sc, SPELLS).map(e => [e.spell.id, e.level]));
    expect(list).toMatchObject({ cura_ferite_leggere: 1, guarigione: 6, palla_di_fuoco: 3 });
    expect(list.armatura_magica).toBeUndefined();
  });

  it('the level of an additional spell prevails over the source list', () => {
    const sc = wizardLike({ customSpells: ['palla_di_fuoco'], customSpellLevels: { palla_di_fuoco: 5 } });
    expect(spellLevelFor(sc, SPELLS[2])).toBe(5);
  });

  it('an additional spell without a level gets the lowest of its lists', () => {
    const sc = resolveSpellcasting(custom({ enabled: true, ability: 'wis', type: 'prepared', progression: 'full', customSpells: ['guarigione'] }))!;
    expect(spellLevelFor(sc, SPELLS[4])).toBe(6);
    expect(defaultCustomSpellLevel(SPELLS[4])).toBe(6);
    expect(defaultCustomSpellLevel(SPELLS[5])).toBe(1);
  });

  it('spells above the highest level are not selectable', () => {
    const sc = wizardLike({ progression: 'reduced' });
    expect(spellLevelFor(sc, SPELLS[3])).toBeUndefined(); // 7th
    expect(spellLevelFor(sc, SPELLS[2])).toBe(3);
    expect(classSpellList(sc, SPELLS).map(e => e.spell.id)).not.toContain('dito_della_morte');
  });
});

describe('caster level', () => {
  it('uses the progression of each class', () => {
    expect(casterLevel(hero([['paladin', 7]]), 'paladin')).toBe(4);
    expect(casterLevel(hero([['paladin', 2]]), 'paladin')).toBe(0);
    expect(casterLevel(hero([['wizard', 7]]), 'wizard')).toBe(7);
    expect(casterLevel(hero([['fighter', 7]]), 'fighter')).toBe(0);
    expect(casterLevel(hero([['wizard', 7]]), 'cleric')).toBe(0);
  });

  it('lists by caster level, with custom classes on their own id and source list', () => {
    const mistico = custom({ enabled: true, ability: 'wis', type: 'prepared', progression: 'reduced', sourceList: 'cleric' });
    useDataStore.setState({ publishedCustomClasses: [mistico] });
    try {
      const lists = casterLevelsByList(hero([['mistico', 8], ['wizard', 3], ['fighter', 5]]));
      expect(lists.get('mistico')).toBe(5);
      expect(lists.get('cleric')).toBe(5);
      expect(lists.get('wizard')).toBe(3);
      expect(lists.has('fighter')).toBe(false);
    } finally {
      useDataStore.setState({ publishedCustomClasses: [] });
    }
  });
});

describe('spell levels are read in one place', () => {
  it('no component reads spell.levels[classId] directly', () => {
    const files: string[] = [];
    const walk = (dir: string) => readdirSync(dir, { withFileTypes: true }).forEach(e => {
      const p = join(dir, e.name);
      if (e.isDirectory()) walk(p); else if (/\.tsx?$/.test(e.name)) files.push(p);
    });
    walk(join(__dirname, '../components'));
    const offenders = files.filter(f => /\.levels\[|\bin\s+\w+\.levels\b/.test(readFileSync(f, 'utf-8')));
    expect(offenders).toEqual([]);
  });
});

describe('concentration', () => {
  const sc = (id: string) => resolveSpellcasting(getClass(id))!;
  const total = (id: string, level: number, mod: number, negative = 0) => concentrationBonus(sc(id), level, mod, negative).total;

  it('adds caster level and casting modifier', () => {
    expect(total('wizard', 5, 4)).toBe(9); // Int 18
    expect(total('paladin', 7, 2)).toBe(6); // Cha 14, reduced progression
    expect(total('cleric', 4, 2)).toBe(6); // multiclass cleric/wizard
    expect(total('wizard', 2, 3)).toBe(5);
    expect(total('sorcerer', 5, 3)).toBe(8);
    expect(total('sorcerer', 5, 1)).toBe(6); // 4 points of Cha damage
  });

  it('a custom class inherits the casting ability', () => {
    const inherited = resolveSpellcasting(custom({ enabled: true, sourceList: 'cleric' }))!;
    const bonus = concentrationBonus(inherited, 3, 3, 0); // Wis 16
    expect(bonus.total).toBe(6);
    expect(bonus.parts).toEqual([{ label: 'Livello incantatore', value: 3 }, { label: 'Saggezza', value: 3 }]);
  });

  it('subtracts negative levels as their own part', () => {
    const bonus = concentrationBonus(sc('wizard'), 5, 4, 2);
    expect(bonus.total).toBe(7);
    expect(bonus.parts).toContainEqual({ label: 'Livelli negativi', value: -2 });
  });

  it('knows the lowest spell level of a class', () => {
    expect(minSpellLevel(sc('wizard'))).toBe(0);
    expect(minSpellLevel(sc('bard'))).toBe(0);
    expect(minSpellLevel(sc('paladin'))).toBe(1);
  });

  const values = (level: number, damage?: number) =>
    Object.fromEntries(CONCENTRATION_DCS.map(r => [r.label, concentrationDC(r, level, damage)]));

  it('lists the twelve situations of the manual in order', () => {
    expect(CONCENTRATION_DCS.map(r => r.label)).toEqual([
      'Lanciare sulla difensiva', 'Ferimento', 'Danni continuati', 'Distratto da un incantesimo',
      'In Lotta o Immobilizzato', 'Movimento vigoroso', 'Movimento violento', 'Movimento estremamente violento',
      'Vento con pioggia o nevischio', 'Vento con grandine e detriti', 'Disturbato da un incantesimo', 'Intralciato',
    ]);
  });

  it('computes the DCs that depend only on the spell level', () => {
    expect(values(3)).toMatchObject({
      'Lanciare sulla difensiva': 21, 'Movimento vigoroso': 13, 'Movimento violento': 18,
      'Movimento estremamente violento': 23, 'Vento con pioggia o nevischio': 8,
      'Vento con grandine e detriti': 13, Intralciato: 18,
    });
  });

  it('shows the formula of the other DCs', () => {
    expect(values(2)).toMatchObject({
      Ferimento: '10 + danni subiti + 2', 'Danni continuati': '10 + ½ danni subiti + 2',
      'Distratto da un incantesimo': "CD dell'incantesimo che non danneggia + 2",
      'In Lotta o Immobilizzato': "10 + BMC dell'aggressore + 2", 'Disturbato da un incantesimo': 'Vedi incantesimo',
    });
  });

  it('computes the injury DC only with damage', () => {
    expect(values(3, 12).Ferimento).toBe(25);
    expect(values(3, 0).Ferimento).toBe('10 + danni subiti + 3');
  });
});
