import type { ClassCategory, ClassLore } from '../types';
import { isBuiltinClass, type AnyClassDefinition } from '../data/classes';

export type ClassSectionId = ClassCategory | 'custom';

/** Sections of the class selector, in the order they are shown. */
const CLASS_SECTIONS: [ClassSectionId, string][] = [
  ['base', 'Base'], ['advanced', 'Avanzate'], ['alternative', 'Alternative'], ['hybrid', 'Ibride'],
  ['occult', 'Occulte'], ['unchained', 'Rivisitate'], ['custom', 'Personalizzate'],
];

export interface ClassSection {
  id: ClassSectionId;
  label: string;
  classes: AnyClassDefinition[];
}

export const classSectionOf = (cls: AnyClassDefinition): ClassSectionId =>
  isBuiltinClass(cls) ? cls.category : 'custom';

/** Classes by section, sorted by name, without empty sections and without the excluded classes. */
export function groupClasses(classes: AnyClassDefinition[], excludedIds: string[] = []): ClassSection[] {
  return CLASS_SECTIONS
    .map(([id, label]) => ({
      id, label,
      classes: classes
        .filter(c => classSectionOf(c) === id && !excludedIds.includes(c.id))
        .sort((a, b) => a.name.localeCompare(b.name, 'it')),
    }))
    .filter(s => s.classes.length > 0);
}

/** What to show as the description of a class; null when it has no text at all. */
export function classLore(cls: AnyClassDefinition): ClassLore | null {
  if (isBuiltinClass(cls) && cls.lore) return cls.lore;
  const intro = cls.description?.trim();
  return intro ? { intro } : null;
}

const BAB_LABEL: Record<string, string> = { full: 'Pieno', 'three-quarters': '¾', half: '½' };

export const babLabel = (bab: AnyClassDefinition['bab']): string =>
  Array.isArray(bab) ? 'Pers.' : BAB_LABEL[bab] ?? '?';
