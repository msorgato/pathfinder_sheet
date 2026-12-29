import type { AbilityKey, AbilityScores, Alignment, Character, ClassFeature, KnownSpell } from '../types';
import { getClass, isBuiltinClass } from '../data/classes';
import { findDeity } from './domains';
import { optionsFor } from './classOptions';

/** What the creation wizard collects. */
export interface CharacterDraftInput {
  raceId: string;
  racialBonus: Partial<Record<AbilityKey, number>>;
  classId: string;
  abilityScores: AbilityScores;
  skillRanks: Record<string, number>;
  feats: string[];
  /** Bonus combat feats granted by the class. */
  bonusFeats: string[];
  /** Choices of the 1st-level class features, by feature name. */
  classChoices: Record<string, string>;
  knownSpells: KnownSpell[];
  details: {
    name?: string;
    playerName?: string;
    alignment?: Alignment;
    deity?: string;
    gender?: string;
    age?: string;
    height?: string;
    weight?: string;
    hair?: string;
    eyes?: string;
    background?: string;
  };
}

/** How many bonus combat feats the class grants at 1st level. */
export function bonusFeatSlots(classId: string): number {
  return getClass(classId)?.features.filter(f => f.level === 1 && 'choiceType' in f && f.choiceType === 'combat_feat').length ?? 0;
}

/** Features of 1st level that ask to pick from a list; bonus feats are chosen with the other feats. */
export function classChoiceFeatures(classId: string): ClassFeature[] {
  const cls = getClass(classId);
  if (!cls || !isBuiltinClass(cls)) return [];
  return cls.features.filter(f => f.level === 1 && f.choiceType === 'class_list');
}

/** Whether the class has choices asked in the step «Scelte di classe». */
export function hasChoiceStep(classId: string): boolean {
  return classChoiceFeatures(classId).some(f => f.step === 'classChoices');
}

/** The 1st-level character being created: what gets saved, and what prerequisites are checked against. */
export function buildCharacterDraft(input: CharacterDraftInput) {
  const cls = getClass(input.classId);
  const { details } = input;
  const deityWeaponId = cls && isBuiltinClass(cls) && cls.weaponProficiencies.deityWeapon
    ? findDeity(details.deity)?.favoredWeaponId
    : undefined;
  // Filtered: the class may have changed after the choice
  const classFeatureChoices = classChoiceFeatures(input.classId)
    .filter(f => optionsFor(f, input.classChoices).some(o => o.name === input.classChoices[f.name]))
    .map(f => ({ featureName: f.name, choice: input.classChoices[f.name] }));
  return {
    id: undefined,
    name: details.name ?? 'Senza nome',
    playerName: details.playerName,
    race: input.raceId,
    racialAbilityBonus: input.racialBonus,
    alignment: (details.alignment ?? 'TN') as Alignment,
    deity: details.deity?.trim() || undefined,
    ...(deityWeaponId && { deityWeaponId }),
    gender: details.gender,
    age: details.age ? Number(details.age) : undefined,
    height: details.height,
    weight: details.weight,
    hair: details.hair,
    eyes: details.eyes,
    background: details.background,
    baseAbilityScores: input.abilityScores,
    abilityIncreases: [],
    classes: [{ classId: input.classId, level: 1, favoredClassBonus: [] }],
    totalLevel: 1,
    hitPointsRolled: [cls?.hitDie ?? 6],
    skills: Object.entries(input.skillRanks)
      .filter(([, r]) => r > 0)
      .map(([skillId, ranks]) => ({ skillId, ranks, misc: 0 })),
    // Sliced: the class may have changed after the bonus feat was chosen
    feats: [...input.feats, ...input.bonusFeats.slice(0, bonusFeatSlots(input.classId))],
    knownSpells: input.knownSpells,
    ...(classFeatureChoices.length > 0 && { classFeatureChoices }),
    preparedSpells: [],
    spellSlots: [],
    equipment: [],
    copper: 0, silver: 0, gold: 0, platinum: 0,
    experience: 0,
    notes: '',
  } satisfies Partial<Record<keyof Character, unknown>>;
}
