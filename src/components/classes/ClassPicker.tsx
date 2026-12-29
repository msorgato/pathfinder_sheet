import { useState, type ReactNode } from 'react';
import { isBuiltinClass, type AnyClassDefinition } from '../../data/classes';
import { babLabel, classSectionOf, groupClasses, type ClassSectionId } from '../../utils/classCatalog';

interface Props {
  /** Every class that can be chosen, including those the character already has. */
  classes: AnyClassDefinition[];
  selectedId: string;
  onSelect: (classId: string) => void;
  /** Level-up: the classes of the character, shown first and left out of the sections. */
  owned?: { classId: string; level: number }[];
  /** Classes that cannot be chosen, with the reason shown on their card. */
  blocked?: Record<string, string>;
}

const castsSpells = (cls: AnyClassDefinition) =>
  isBuiltinClass(cls) ? !!cls.spellcasting : !!cls.spellcasting?.enabled;

interface CardProps {
  name: string;
  meta: ReactNode;
  selected: boolean;
  onSelect: () => void;
  blocked?: string;
}

function ClassCard({ name, meta, selected, onSelect, blocked }: CardProps) {
  return (
    <button type="button" className="class-card" aria-pressed={selected} disabled={!!blocked} onClick={onSelect}>
      <span className="class-card-name">{name}</span>
      <span className="class-card-meta">{meta}</span>
      {blocked && <span className="class-card-blocked">{blocked}</span>}
    </button>
  );
}

export function ClassPicker({ classes, selectedId, onSelect, owned, blocked }: Props) {
  // The section to open on entry follows the class selected at that moment, not later selections
  const [initialId] = useState(selectedId);
  const [toggled, setToggled] = useState<Partial<Record<ClassSectionId, boolean>>>({});

  const ownedIds = owned?.map(e => e.classId) ?? [];
  const sections = groupClasses(classes, ownedIds);
  const initial = ownedIds.includes(initialId) ? undefined : classes.find(c => c.id === initialId);
  const initialSection = initial ? classSectionOf(initial) : owned ? null : 'base';
  const isOpen = (id: ClassSectionId) => toggled[id] ?? id === initialSection;

  const card = (classId: string, cls: AnyClassDefinition | undefined, meta: ReactNode) => (
    <ClassCard
      key={classId}
      name={cls?.name ?? classId}
      meta={meta}
      selected={classId === selectedId}
      onSelect={() => onSelect(classId)}
      blocked={blocked?.[classId]}
    />
  );

  return (
    <div className="class-picker">
      {owned && (
        <div className="class-owned">
          {owned.map(e => card(e.classId, classes.find(c => c.id === e.classId), `LV ${e.level} → ${e.level + 1}`))}
        </div>
      )}
      {owned && sections.length > 0 && (
        <p className="class-picker-hint">Oppure aggiungi una nuova classe (multiclasse):</p>
      )}
      {sections.map(section => (
        <section key={section.id} className="feat-section">
          <button
            type="button" className="feat-section-toggle" aria-expanded={isOpen(section.id)}
            onClick={() => setToggled(t => ({ ...t, [section.id]: !isOpen(section.id) }))}
          >
            <span aria-hidden="true">{isOpen(section.id) ? '▾' : '▸'}</span>
            <span className="feat-section-name">{section.label}</span>
            <span className="feat-section-count">{section.classes.length} {section.classes.length === 1 ? 'classe' : 'classi'}</span>
          </button>
          {isOpen(section.id) && (
            <div className="class-grid">
              {section.classes.map(c => card(c.id, c, (
                <>
                  <span>d{c.hitDie}</span>
                  <span>BAB {babLabel(c.bab)}</span>
                  {castsSpells(c) && <span role="img" aria-label="Incantatore">✨</span>}
                </>
              )))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
