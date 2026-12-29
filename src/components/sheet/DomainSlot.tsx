import type { PreparedSpell } from '../../types';
import { useCharacterStore } from '../../store/characterStore';

interface Props {
  charId: string;
  classId: string;
  spellLevel: number;
  /** The domain spells of this level. */
  options: { name: string; id?: string; domain: string }[];
  /** What the domain slot of this level holds, if anything. */
  prepared?: PreparedSpell;
}

const NAMED = 'domain:';

/** A spell the catalogue does not have is kept by its name. */
const domainSpellId = (spell: { name: string; id?: string }) => spell.id ?? `${NAMED}${spell.name}`;

export function DomainSlot({ charId, classId, spellLevel, options, prepared }: Props) {
  const { prepareSpell, unprepareSpell, markPreparedSpellUsed } = useCharacterStore();
  if (options.length === 0 && !prepared) return null;
  const preparedName = prepared && (options.find(o => domainSpellId(o) === prepared.spellId)?.name
    ?? prepared.spellId.replace(NAMED, ''));

  return (
    <div className="domain-slot">
      <div className="domain-slot-label">Slot di dominio</div>
      {prepared ? (
        <div className="flex gap-1">
          <button
            type="button" className={`domain-slot-spell${prepared.used ? ' is-used' : ''}`}
            title={prepared.used ? 'Click per recuperare lo slot' : 'Click per usare lo slot'}
            onClick={() => markPreparedSpellUsed(charId, prepared.slot, classId, spellLevel)}
          >
            <span>{preparedName}</span>
            {prepared.used && <span className="ml-auto shrink-0">↩ recupera</span>}
          </button>
          <button
            type="button" className="domain-slot-remove" aria-label={`Togli ${preparedName} dallo slot di dominio`}
            onClick={() => unprepareSpell(charId, prepared.slot, classId, spellLevel)}
          >✕</button>
        </div>
      ) : (
        <div className="flex gap-1 flex-wrap">
          {options.map(o => (
            <button
              key={`${o.domain}-${o.name}`} type="button" className="pf-btn pf-btn-ghost text-xs px-2 py-0.5"
              title={`Dominio ${o.domain}`}
              onClick={() => prepareSpell(charId, { spellId: domainSpellId(o), classId, spellLevel, slot: Date.now(), used: false, domain: true })}
            >
              Prepara {o.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
