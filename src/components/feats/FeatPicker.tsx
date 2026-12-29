import { memo, useCallback, useDeferredValue, useMemo, useState } from 'react';
import type { Character, FeatDefinition, FeatType } from '../../types';
import { FEAT_TYPE_LABELS } from '../../data/featLabels';
import { PLACEHOLDER } from '../../utils/prerequisiteChecker';
import { checkSelection, evaluateFeats, groupFeats, sectionType, type EvaluatedFeat } from '../../utils/featCatalog';
import { ownedFeats } from '../../utils/domains';

const PAGE = 50;

interface Props {
  /** Feats on offer. */
  feats: FeatDefinition[];
  /** Whole catalogue: prerequisites name feats that may not be on offer. */
  allFeats: FeatDefinition[];
  /** Character the prerequisites are checked against, without the current selection. */
  char: Character;
  selected: string[];
  max: number;
  onChange: (selected: string[]) => void;
  /** Choosing another feat replaces the oldest one, instead of asking to remove it first. */
  replaceWhenFull?: boolean;
}

export function FeatPicker({ feats, allFeats, char, selected, max, onChange, replaceWhenFull = false }: Props) {
  const [query, setQuery] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  // Sections opened or closed by hand, kept apart from the ones closed while searching
  const [manual, setManual] = useState<Partial<Record<FeatType, boolean>>>({});
  const [closedInSearch, setClosedInSearch] = useState<Partial<Record<FeatType, boolean>>>({});
  const [shown, setShown] = useState<Partial<Record<FeatType, number>>>({});
  const search = useDeferredValue(query).trim();

  const evaluated = useMemo(() => {
    const offered = feats.filter(f => f.repeatable || !ownedFeats(char).includes(f.id));
    // When the choice replaces the current one, a candidate cannot rely on it
    const counted = replaceWhenFull ? char : { ...char, feats: [...char.feats, ...selected] };
    return evaluateFeats(offered, counted, allFeats);
  }, [feats, allFeats, char, selected, replaceWhenFull]);

  const { sections, hidden } = useMemo(
    () => groupFeats(evaluated, { query: search, onlyAvailable }),
    [evaluated, search, onlyAvailable],
  );
  const singleSection = useMemo(() => new Set(evaluated.map(e => sectionType(e.feat))).size === 1, [evaluated]);
  const problems = useMemo(() => checkSelection(selected, char, allFeats), [selected, char, allFeats]);

  const isOpen = (type: FeatType) => (search ? !closedInSearch[type] : manual[type] ?? singleSection);
  const toggleSection = (type: FeatType) => {
    if (search) setClosedInSearch(c => ({ ...c, [type]: isOpen(type) }));
    else setManual(m => ({ ...m, [type]: !isOpen(type) }));
  };

  const changeQuery = (value: string) => {
    setQuery(value);
    setShown({});
    if (!value.trim()) setClosedInSearch({});
  };

  const full = selected.length >= max;
  // Stable while typing, so that the cards already shown are not rendered again
  const choose = useCallback((id: string) => {
    if (selected.includes(id)) {
      if (!replaceWhenFull) onChange(selected.filter(s => s !== id));
    } else if (!full) onChange([...selected, id]);
    else if (replaceWhenFull) onChange([...selected.slice(1), id]);
  }, [selected, full, replaceWhenFull, onChange]);

  return (
    <div className="feat-picker">
      {selected.length > 0 && (
        <section className="feat-selected" aria-label="Talenti selezionati">
          <div className="label-rune-soft">Selezionati</div>
          {selected.map((id, i) => {
            const feat = allFeats.find(f => f.id === id);
            if (!feat) return null;
            return (
              <div key={`${id}-${i}`} className={`feat-selected-row${problems[i] ? ' is-invalid' : ''}`}>
                <div>
                  <span className="feat-card-name">{feat.name}</span>
                  {problems[i] && <div className="feat-card-missing">{problems[i]}</div>}
                </div>
                {!replaceWhenFull && (
                  <button
                    type="button"
                    className="btn-ghost feat-remove"
                    aria-label={`Rimuovi ${feat.name}`}
                    onClick={() => onChange(selected.filter((_, j) => j !== i))}
                  >
                    ✕ rimuovi
                  </button>
                )}
              </div>
            );
          })}
        </section>
      )}

      <input
        type="search"
        className="pf-input"
        placeholder="Cerca talento..."
        aria-label="Cerca talento"
        value={query}
        onChange={e => changeQuery(e.target.value)}
      />
      <label className="feat-filter">
        <input
          type="checkbox"
          checked={onlyAvailable}
          onChange={e => { setOnlyAvailable(e.target.checked); setShown({}); }}
        />
        Solo disponibili
      </label>

      {sections.length === 0 && (
        <p className="feat-empty" role="status">
          {hidden === 0 ? 'Nessun talento trovato.'
            : hidden === 1 ? 'Nessun talento disponibile: 1 talento non disponibile nascosto.'
              : `Nessun talento disponibile: ${hidden} talenti non disponibili nascosti.`}
        </p>
      )}

      {sections.map(section => {
        const open = isOpen(section.type);
        const limit = shown[section.type] ?? PAGE;
        const left = section.feats.length - limit;
        return (
          <section key={section.type} className="feat-section">
            <button type="button" className="feat-section-toggle" aria-expanded={open} onClick={() => toggleSection(section.type)}>
              <span aria-hidden="true">{open ? '▾' : '▸'}</span>
              <span className="feat-section-name">{FEAT_TYPE_LABELS[section.type] ?? section.type}</span>
              <span className="feat-section-count">{section.available} disponibili su {section.total}</span>
            </button>
            {open && (
              <div className="feat-section-body">
                {section.feats.slice(0, limit).map(e => (
                  <FeatCard
                    key={e.feat.id}
                    entry={e}
                    selected={selected.includes(e.feat.id)}
                    blocked={full && !replaceWhenFull && !selected.includes(e.feat.id)}
                    onChoose={choose}
                  />
                ))}
                {left > 0 && (
                  <button
                    type="button"
                    className="pf-btn pf-btn-outline feat-more"
                    onClick={() => setShown(s => ({ ...s, [section.type]: limit + PAGE }))}
                  >
                    Mostra altri ({left} rimasti)
                  </button>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

interface CardProps {
  entry: EvaluatedFeat;
  selected: boolean;
  /** The number of feats to choose is already reached. */
  blocked: boolean;
  onChoose: (id: string) => void;
}

const FeatCard = memo(function FeatCard({ entry, selected, blocked, onChoose }: CardProps) {
  const { feat, status, unmetTerms, unverifiedTerms } = entry;
  const unavailable = status === 'unavailable';
  const body = (
    <>
      <span className="feat-card-head">
        <span className="feat-card-name">{feat.name}</span>
        {feat.repeatable && <span className="feat-tag">ripetibile</span>}
        {selected && <span className="feat-tag">✓ selezionato</span>}
        {unavailable && <span className="feat-tag">Non disponibile</span>}
      </span>
      {!PLACEHOLDER.test(feat.prerequisites ?? '') && <span className="feat-card-text">Prerequisiti: {feat.prerequisites}</span>}
      <span className="feat-card-text">{feat.benefit}</span>
      {unavailable && <span className="feat-card-missing">Manca: {unmetTerms.join(', ')}</span>}
      {status === 'verify' && <span className="feat-card-verify">Da verificare: {unverifiedTerms.join(', ')}</span>}
    </>
  );

  // Not a disabled button: the text saying what is missing has to stay readable
  if (unavailable) return <div className="feat-card is-unavailable">{body}</div>;
  return (
    <button
      type="button"
      className={`feat-card${selected ? ' is-selected' : ''}`}
      aria-pressed={selected}
      disabled={blocked}
      onClick={() => onChoose(feat.id)}
    >
      {body}
    </button>
  );
});
