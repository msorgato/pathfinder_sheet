import type { ClassFeature } from '../../types';
import { optionsFor } from '../../utils/classOptions';

interface Props {
  /** The features chosen together from the same options; one for a single choice. */
  slots: ClassFeature[];
  /** Chosen option by feature name, empty when cleared. */
  choices: Record<string, string>;
  onChoose: (featureName: string, option: string) => void;
  /** Options already picked at earlier levels: shown, not selectable. */
  taken?: Set<string>;
  /** Choices of earlier levels, for options that depend on them. */
  earlier?: Record<string, string>;
}

/** A single list of options; with several slots, as many different options are picked. */
export function ClassFeatureOptions({ slots, choices, onChoose, taken, earlier }: Props) {
  const { group, name } = slots[0];
  const options = optionsFor(slots[0], { ...earlier, ...choices });
  const explained = options.some(o => o.description);
  const many = slots.length > 1;
  const free = slots.find(f => !choices[f.name]);
  const toggle = (option: string) => {
    const holder = slots.find(f => choices[f.name] === option);
    if (!many) onChoose(name, option);
    else if (holder) onChoose(holder.name, '');
    else if (free) onChoose(free.name, option);
  };

  return (
    <div>
      {many && (
        <p className="class-option-count" role="status">
          {slots.filter(f => choices[f.name]).length} di {slots.length} scelti
        </p>
      )}
      {options.length === 0 && slots[0].optionsFrom && (
        <p className="class-option-note">Scegli prima: {slots[0].optionsFrom}.</p>
      )}
      <div className={`grid gap-2 ${explained ? 'grid-cols-1' : 'grid-cols-2'}`} role="group" aria-label={group?.name ?? name}>
        {options.map(({ name: option, description }) => {
          const selected = slots.some(f => choices[f.name] === option);
          const owned = !!taken?.has(option);
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              disabled={owned || (many && !selected && !free)}
              onClick={() => toggle(option)}
              className="pf-panel class-option p-2 text-left text-sm transition-all"
            >
              <span className={description ? 'font-semibold' : undefined}>{option}</span>
              {owned && <span className="class-option-note"> (già presa)</span>}
              {description && <span className="class-option-note block">{description}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
