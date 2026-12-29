import type { ClassFeature } from '../types';
import { optionsFor } from './classOptions';

/** Features of a level by choice: those of the same group are chosen together, each of the others alone. */
export function choiceSlots<T extends ClassFeature>(features: T[]): T[][] {
  const slots = new Map<string, T[]>();
  features.forEach(f => {
    const key = f.group?.name ?? f.name;
    slots.set(key, [...(slots.get(key) ?? []), f]);
  });
  return [...slots.values()];
}

/** What to list as features: a group appears once, under its own name. */
export function collapseGroups<T extends Pick<ClassFeature, 'level' | 'name' | 'description' | 'group'>>(features: T[]): T[] {
  const seen = new Set<string>();
  return features.flatMap(f => {
    if (!f.group) return [f];
    const key = `${f.level}|${f.group.name}`;
    if (seen.has(key)) return [];
    seen.add(key);
    return [{ ...f, name: f.group.name, description: f.group.description }];
  });
}

/** Message for the first choice still missing; null when every one is made. */
export function missingChoice(
  features: ClassFeature[], choices: Record<string, string>, earlier: Record<string, string> = {},
): string | null {
  // A dependent choice is lost when the one it depends on changes
  const isMissing = (f: ClassFeature) => !choices[f.name]
    || (!!f.optionsFrom && !optionsFor(f, { ...earlier, ...choices }).some(o => o.name === choices[f.name]));
  const slot = choiceSlots(features).find(s => s.some(isMissing));
  if (!slot) return null;
  const { group, name } = slot[0];
  if (!group) return `Fai la tua scelta per «${name}».`;
  const left = slot.filter(isMissing).length;
  return `Scegli ancora ${left} ${left === 1 ? group.one : group.many}.`;
}
