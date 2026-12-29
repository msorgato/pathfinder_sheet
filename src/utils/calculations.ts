import type { Character, CharacterClassEntry, AbilityKey, BabProgression, ClassFeatureChoice } from '../types';
import { chosenOptions } from './classOptions';
import { getClass } from '../data/classes';
import type { ResolvedSpellcasting } from './spellcasting';
import { getRace } from '../data/races';
import { getBonusSpells } from '../data/spellSlots';
import { getAgeCategory, AGE_MODIFIERS } from '../data/ageModifiers';

// ── Ability modifier ─────────────────────────────────────────────────────────
export function abilityMod(score: number): number {
  return Math.floor((score - 10) / 2);
}

export function modStr(mod: number): string {
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

// ── Effective ability scores (base + fixed racial + selectable racial + increases + age) ─
/**
 * Base ability scores: starting scores plus race, level increases and age. Items, effects, conditions,
 * ability damage and drain are NOT included. This is what feat prerequisites and level-up use.
 */
export function permanentAbilityScores(char: Character): Record<AbilityKey, number> {
  const result = { ...char.baseAbilityScores };

  // Fixed racial modifiers (e.g. Elf: DEX+2, INT+2, CON-2)
  const race = getRace(char.race);
  if (race) {
    (Object.keys(race.abilityModifiers) as AbilityKey[]).forEach(k => {
      result[k] += (race.abilityModifiers[k] ?? 0);
    });
  }

  // Selectable racial bonus (e.g. Human: +2 to chosen stat)
  const racialBonus = char.racialAbilityBonus ?? {};
  (Object.keys(racialBonus) as AbilityKey[]).forEach(k => {
    result[k] += racialBonus[k] ?? 0;
  });

  char.abilityIncreases.forEach(inc => {
    (Object.keys(inc) as AbilityKey[]).forEach(k => {
      result[k] += inc[k] ?? 0;
    });
  });
  if (char.age) {
    const cat = getAgeCategory(char.race, char.age);
    if (cat) {
      const mods = AGE_MODIFIERS[cat];
      (Object.keys(mods) as AbilityKey[]).forEach(k => {
        result[k] += mods[k] ?? 0;
      });
    }
  }
  return result;
}

// ── BAB ──────────────────────────────────────────────────────────────────────
export function classBAB(classId: string, classLevel: number, override?: BabProgression): number {
  const cls = getClass(classId);
  if (!cls) return 0;
  const bab = override ?? cls.bab;
  if (Array.isArray(bab)) return bab[classLevel - 1] ?? 0;
  if (bab === 'full') return classLevel;
  if (bab === 'three-quarters') return Math.floor((classLevel * 3) / 4);
  return Math.floor(classLevel / 2);
}

/** A chosen option (e.g. a specialization) can replace the progression of its class. */
export function totalBAB(classes: CharacterClassEntry[], choices?: ClassFeatureChoice[]): number {
  return classes.reduce((sum, e) => {
    const override = chosenOptions({ classes, classFeatureChoices: choices }, e.classId).find(o => o.bab)?.bab;
    return sum + classBAB(e.classId, e.level, override);
  }, 0);
}

export function attackChain(bab: number): number[] {
  if (bab <= 0) return [0];
  const chain: number[] = [];
  for (let b = bab; b > 0 && chain.length < 4; b -= 5) chain.push(b);
  return chain;
}

// ── Level-up ─────────────────────────────────────────────────────────────────
export interface LevelUpChoices {
  classId: string;
  /** Ranks added with this level, by skill id. */
  skillRanksDelta?: Record<string, number>;
  abilityIncrease?: AbilityKey | null;
  /** Feats already chosen in this level. */
  feats?: string[];
}

/** The character as it will be after the level, to check prerequisites against. Nothing is saved. */
export function projectLevelUp(
  char: Character,
  { classId, skillRanksDelta = {}, abilityIncrease, feats = [] }: LevelUpChoices,
): Character {
  const classes = char.classes.some(e => e.classId === classId)
    ? char.classes.map(e => (e.classId === classId ? { ...e, level: e.level + 1 } : e))
    : [...char.classes, { classId, level: 1, favoredClassBonus: [] }];
  const skills = char.skills.map(s => ({ ...s, ranks: s.ranks + (skillRanksDelta[s.skillId] ?? 0) }));
  Object.entries(skillRanksDelta).forEach(([skillId, ranks]) => {
    if (!skills.some(s => s.skillId === skillId)) skills.push({ skillId, ranks, misc: 0 });
  });
  return {
    ...char,
    classes,
    totalLevel: classes.reduce((sum, e) => sum + e.level, 0),
    skills,
    abilityIncreases: abilityIncrease ? [...char.abilityIncreases, { [abilityIncrease]: 1 }] : char.abilityIncreases,
    feats: [...char.feats, ...feats],
  };
}

// ── Saving throws ────────────────────────────────────────────────────────────
function goodSave(level: number): number { return 2 + Math.floor(level / 2); }
function poorSave(level: number): number { return Math.floor(level / 3); }

export function totalSave(
  save: 'fort' | 'ref' | 'will',
  classes: CharacterClassEntry[],
): number {
  let total = 0;
  classes.forEach(e => {
    const cls = getClass(e.classId);
    if (!cls) return;
    const prog = cls.saves[save];
    if (Array.isArray(prog)) {
      total += prog[e.level - 1] ?? 0;
    } else {
      total += prog === 'good' ? goodSave(e.level) : poorSave(e.level);
    }
  });
  // When multiclassing, the +2 bonus for a good save is counted once per base class
  // PF1e: simply sum the individual class saves (which already include the +2 for good saves)
  // but we should NOT double-count the initial +2; the standard approach is each class
  // contributes its own progression independently.
  return total;
}

// ── Hit points ────────────────────────────────────────────────────────────────
export function maxHP(char: Character, conScore: number): number {
  const conMod = abilityMod(conScore);
  const totalLevel = char.classes.reduce((s, e) => s + e.level, 0);
  const base = char.hitPointsRolled.reduce((s, r) => s + r, 0);
  return base + conMod * totalLevel;
}

// ── Initiative ────────────────────────────────────────────────────────────────
export function initiative(dexScore: number): number {
  return abilityMod(dexScore);
}

// ── Skill total ───────────────────────────────────────────────────────────────
export function skillTotal(
  skillId: string,
  ability: AbilityKey,
  abilityScore: number,
  ranks: number,
  isClassSkill: boolean,
  misc: number = 0,
): number {
  const base = abilityMod(abilityScore) + ranks + misc;
  const csBonus = isClassSkill && ranks > 0 ? 3 : 0;
  return base + csBonus;
}

// ── Spell slots ────────────────────────────────────────────────────────────────
/** Spell slots per day of a class at a class level (base from the progression, plus bonus spells from the ability score). */
export function computeSpellSlots(
  sc: ResolvedSpellcasting,
  classLevel: number,
  abilityScore: number,
): { level: number; base: number; bonus: number; total: number }[] {
  const slotTable = sc.slots[classLevel];
  if (!slotTable) return [];

  const bonusArr = getBonusSpells(abilityScore);
  const results = [];

  for (let sl = 0; sl <= 9; sl++) {
    const base = slotTable[sl] ?? -1;
    if (base < 0) continue;
    const bonus = sc.bonusSpellsFromAbility ? (bonusArr[sl] ?? 0) : 0;
    results.push({ level: sl, base, bonus, total: base + bonus });
  }
  return results;
}

// ── Ability increase levels ───────────────────────────────────────────────────
export function abilityIncreaseLevels(): number[] {
  return [4, 8, 12, 16, 20];
}

export function featLevels(): number[] {
  return [1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
}

// ── Spell DC ─────────────────────────────────────────────────────────────────
export function spellDC(spellLevel: number, abilityScore: number): number {
  return 10 + spellLevel + abilityMod(abilityScore);
}

// ── Spells known for spontaneous casters ─────────────────────────────────────
export function spellsKnownAtLevel(sc: ResolvedSpellcasting, classLevel: number): number[] {
  return sc.spellsKnown?.[classLevel] ?? [];
}
