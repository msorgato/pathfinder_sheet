import { describe, it, expect } from 'vitest';
import { CLASSES, getClass, isBuiltinClass } from '../data/classes';
import { casterLevelFor, progressionAllows, PROGRESSION_TABLES } from '../data/spellProgressions';

describe('spell progressions', () => {
  it('every built-in caster declares tables equal to its progression', () => {
    const casters = CLASSES.filter(c => c.spellcasting);
    expect(casters.map(c => c.id).sort()).toEqual([
      'alchemist', 'antipaladin', 'bard', 'cleric', 'druid', 'inquisitor', 'magus', 'oracle', 'paladin', 'ranger',
      'sorcerer', 'summoner', 'witch', 'wizard',
    ]);
    casters.forEach(c => {
      const sc = c.spellcasting!;
      const table = PROGRESSION_TABLES[sc.progression][sc.type];
      expect(table, c.id).toBeDefined();
      // Alchemist and magus have their own cantrip column (none, and one less than the bard)
      const from = ['alchemist', 'magus'].includes(c.id) ? 1 : 0;
      const columns = (slots: Record<number, number[]>) => Object.values(slots).map(row => row.slice(from));
      expect(columns(sc.slots), c.id).toEqual(columns(table!.slots));
      expect(sc.spellsKnown, c.id).toEqual(table!.spellsKnown);
      expect(sc.maxSpellLevel, c.id).toBe(table!.maxSpellLevel);
    });
  });

  it('reduced spontaneous does not exist', () => {
    expect(progressionAllows('reduced', 'spontaneous')).toBe(false);
    expect(progressionAllows('reduced', 'prepared')).toBe(true);
    expect(progressionAllows('medium', 'spontaneous')).toBe(true);
  });

  it('medium prepared uses the bard slots without spells known', () => {
    const t = PROGRESSION_TABLES.medium.prepared!;
    expect(t.slots[5].slice(1)).toEqual(PROGRESSION_TABLES.medium.spontaneous!.slots[5].slice(1));
    expect(t.spellsKnown).toBeUndefined();
    expect(t.maxSpellLevel).toBe(6);
  });

  it('caster level', () => {
    expect(casterLevelFor('reduced', 7)).toBe(4);
    expect(casterLevelFor('reduced', 2)).toBe(0);
    expect(casterLevelFor('full', 7)).toBe(7);
    expect(casterLevelFor('medium', 7)).toBe(7);
  });
});

// Read from the class pages of the reference wiki; -1 = no access
/** Bard, spell levels 1-6 per day. */
const BARD_PER_DAY = [
  [1,-1,-1,-1,-1,-1], // 1
  [2,-1,-1,-1,-1,-1], // 2
  [3,-1,-1,-1,-1,-1], // 3
  [3,1,-1,-1,-1,-1], // 4
  [4,2,-1,-1,-1,-1], // 5
  [4,3,-1,-1,-1,-1], // 6
  [4,3,1,-1,-1,-1], // 7
  [4,4,2,-1,-1,-1], // 8
  [5,4,3,-1,-1,-1], // 9
  [5,4,3,1,-1,-1], // 10
  [5,4,4,2,-1,-1], // 11
  [5,5,4,3,-1,-1], // 12
  [5,5,4,3,1,-1], // 13
  [5,5,4,4,2,-1], // 14
  [5,5,5,4,3,-1], // 15
  [5,5,5,4,3,1], // 16
  [5,5,5,4,4,2], // 17
  [5,5,5,5,4,3], // 18
  [5,5,5,5,5,4], // 19
  [5,5,5,5,5,5], // 20
];
/** Bard, spells known, levels 0-6. */
const BARD_KNOWN_PAGE = [
  [4,2,-1,-1,-1,-1,-1], // 1
  [5,3,-1,-1,-1,-1,-1], // 2
  [6,4,-1,-1,-1,-1,-1], // 3
  [6,4,2,-1,-1,-1,-1], // 4
  [6,4,3,-1,-1,-1,-1], // 5
  [6,4,4,-1,-1,-1,-1], // 6
  [6,5,4,2,-1,-1,-1], // 7
  [6,5,4,3,-1,-1,-1], // 8
  [6,5,4,4,-1,-1,-1], // 9
  [6,5,5,4,2,-1,-1], // 10
  [6,6,5,4,3,-1,-1], // 11
  [6,6,5,4,4,-1,-1], // 12
  [6,6,5,5,4,2,-1], // 13
  [6,6,6,5,4,3,-1], // 14
  [6,6,6,5,4,4,-1], // 15
  [6,6,6,5,5,4,2], // 16
  [6,6,6,6,5,4,3], // 17
  [6,6,6,6,5,4,4], // 18
  [6,6,6,6,5,5,4], // 19
  [6,6,6,6,6,5,5], // 20
];
/** Paladin and ranger, spell levels 1-4 per day. */
const PALADIN_PER_DAY = [
  [-1,-1,-1,-1], // 1
  [-1,-1,-1,-1], // 2
  [-1,-1,-1,-1], // 3
  [0,-1,-1,-1], // 4
  [1,-1,-1,-1], // 5
  [1,-1,-1,-1], // 6
  [1,0,-1,-1], // 7
  [1,1,-1,-1], // 8
  [2,1,-1,-1], // 9
  [2,1,0,-1], // 10
  [2,1,1,-1], // 11
  [2,2,1,-1], // 12
  [3,2,1,0], // 13
  [3,2,1,1], // 14
  [3,2,2,1], // 15
  [3,3,2,1], // 16
  [4,3,2,1], // 17
  [4,3,2,2], // 18
  [4,3,3,2], // 19
  [4,4,3,3], // 20
];
/** Magus and warpriest, cantrips or orisons per day. */
const MAGUS_CANTRIPS = [3, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5];

describe('spell tables against the rules', () => {
  const bard = getClass('bard')!;
  const levels = Array.from({ length: 20 }, (_, i) => i + 1);
  const row = (id: string, key: 'slots' | 'spellsKnown', level: number) => {
    const cls = getClass(id)!;
    return (isBuiltinClass(cls) ? cls.spellcasting![key]![level] : []) as number[];
  };

  it('bard slots and spells known', () => {
    expect(bard).toBeDefined();
    expect(levels.map(l => row('bard', 'slots', l).slice(1, 7))).toEqual(BARD_PER_DAY);
    expect(levels.map(l => row('bard', 'spellsKnown', l).slice(0, 7))).toEqual(BARD_KNOWN_PAGE);
  });

  it('paladin and ranger slots', () => {
    for (const id of ['paladin', 'ranger']) {
      expect(levels.map(l => row(id, 'slots', l).slice(1, 5)), id).toEqual(PALADIN_PER_DAY);
    }
  });

  it('medium prepared: its own cantrips, the bard slots from 1st to 6th level', () => {
    const { slots } = PROGRESSION_TABLES.medium.prepared!;
    expect(levels.map(l => slots[l][0])).toEqual(MAGUS_CANTRIPS);
    expect(levels.map(l => slots[l].slice(1, 7))).toEqual(BARD_PER_DAY);
  });
});
