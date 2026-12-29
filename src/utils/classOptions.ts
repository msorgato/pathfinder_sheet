import type { Character, CharacterClassEntry, ClassFeature, ClassOption, KnownSpell } from '../types';
import { CLASSES, getClass, isBuiltinClass } from '../data/classes';

type Choices = Pick<Character, 'classFeatureChoices'>;
type Owner = Choices & { classes: CharacterClassEntry[] };

/** Every option a feature can ever offer. */
const allOptions = (f: ClassFeature): ClassOption[] => f.options ?? Object.values(f.optionsBy ?? {}).flat();

/** The options offered by a feature at its level, given the choices made so far (by feature name). */
export function optionsFor(f: ClassFeature, chosen: Record<string, string>): ClassOption[] {
  const list: ClassOption[] = f.optionsFrom
    ? f.optionsBy?.[chosen[f.optionsFrom]] ?? []
    : f.options ?? (f.choices ?? []).map(name => ({ name, description: '' }));
  return list.filter(o => (o.minLevel ?? 0) <= f.level);
}

export const choicesByFeature = (char: Choices): Record<string, string> =>
  Object.fromEntries((char.classFeatureChoices ?? []).map(c => [c.featureName, c.choice]));

/** Options of the class already picked at earlier levels and not repeatable. */
export function takenOptions(char: Choices, classId: string): Set<string> {
  const cls = getClass(classId);
  if (!cls || !isBuiltinClass(cls)) return new Set();
  const features = cls.features.filter(f => f.choiceType === 'class_list');
  const names = new Set(features.map(f => f.name));
  const repeatable = new Set(features.flatMap(f => allOptions(f).filter(o => o.repeatable).map(o => o.name)));
  return new Set((char.classFeatureChoices ?? [])
    .filter(c => names.has(c.featureName) && !repeatable.has(c.choice))
    .map(c => c.choice));
}

/** The options the character has picked in a class, up to its level in it. */
export function chosenOptions(char: Owner, classId: string): ClassOption[] {
  const cls = getClass(classId);
  const entry = char.classes.find(e => e.classId === classId);
  if (!cls || !isBuiltinClass(cls) || !entry) return [];
  const picked = new Map<string, ClassOption>();
  cls.features.filter(f => f.level <= entry.level).forEach(f => {
    const options = allOptions(f);
    (char.classFeatureChoices ?? []).filter(c => c.featureName === f.name).forEach(c => {
      const option = options.find(o => o.name === c.choice);
      if (option) picked.set(`${f.name}|${option.name}`, option);
    });
  });
  return [...picked.values()];
}

/** Spells known thanks to a choice: not saved, and outside the limit of spells known. */
export function grantedSpells(char: Owner, classId: string): KnownSpell[] {
  const level = char.classes.find(e => e.classId === classId)?.level ?? 0;
  return chosenOptions(char, classId)
    .flatMap(o => o.grantedSpells ?? [])
    .filter(s => s.classLevel <= level)
    .map(s => ({ spellId: s.id, classId, spellLevel: s.spellLevel }));
}

/** Why the class cannot be added to the character; null when it can. */
export function incompatibility(classes: CharacterClassEntry[], classId: string): string | null {
  const cls = CLASSES.find(c => c.id === classId);
  if (!cls) return null;
  const other = classes
    .map(e => CLASSES.find(c => c.id === e.classId))
    .find(c => c && (cls.incompatibleWith?.includes(c.id) || c.incompatibleWith?.includes(cls.id)));
  return other ? `${cls.name} e ${other.name} non si possono avere insieme.` : null;
}
