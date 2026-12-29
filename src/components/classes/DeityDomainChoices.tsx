import { useState } from 'react';
import type { ClassFeature, Domain } from '../../types';
import { DEITIES } from '../../data/deities';
import { domainsFor, findDeity } from '../../utils/domains';

interface Props {
  /** The domain features to fill, one for each domain. */
  slots: ClassFeature[];
  /** Chosen domain by feature name, empty when cleared. */
  choices: Record<string, string>;
  onChoose: (featureName: string, option: string) => void;
  /** Undefined with no deity; a name not in the list is another deity. */
  deity: string | undefined;
  onDeity: (deity: string | undefined) => void;
}

const PANTHEONS = [
  { id: 'golarion', label: 'Golarion' },
  { id: 'osirion', label: 'Antico Osirion' },
] as const;

const NONE = '';
const OTHER = 'other';

function DomainDetails({ domain }: { domain: Domain }) {
  return (
    <div className="domain-details">
      <p>{domain.intro}</p>
      {domain.powers.map(p => (
        <p key={p.name}><strong>{p.name}</strong> ({p.level === 8 || p.level === 11 ? "dall’" : "dal "}{p.level}° livello): {p.description}</p>
      ))}
      <p><strong>Incantesimi di dominio</strong></p>
      <ol>{domain.spells.map((s, i) => <li key={i}>{s.name}</li>)}</ol>
    </div>
  );
}

/** Deity, then the domains it grants: each can be read before being picked. */
export function DeityDomainChoices({ slots, choices, onChoose, deity, onDeity }: Props) {
  const [open, setOpen] = useState<string[]>([]);
  const listed = findDeity(deity);
  const selectValue = listed ? listed.id : deity === undefined ? NONE : OTHER;
  const free = slots.find(f => !choices[f.name]);

  const changeDeity = (name: string | undefined) => {
    const allowed = new Set(domainsFor(name).map(d => d.name));
    slots.forEach(f => { if (choices[f.name] && !allowed.has(choices[f.name])) onChoose(f.name, ''); });
    onDeity(name);
  };

  const toggle = (name: string) => {
    const holder = slots.find(f => choices[f.name] === name);
    if (holder) onChoose(holder.name, '');
    else if (free) onChoose(free.name, name);
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="font-semibold mb-1 block" style={{ color: 'var(--theme-accent)' }} htmlFor="deity-select">Divinità</label>
        <select
          id="deity-select" className="pf-input w-full" value={selectValue}
          onChange={e => changeDeity(
            e.target.value === NONE ? undefined
              : e.target.value === OTHER ? ''
                : DEITIES.find(d => d.id === e.target.value)?.name,
          )}
        >
          <option value={NONE}>Nessuna divinità</option>
          {PANTHEONS.map(p => (
            <optgroup key={p.id} label={p.label}>
              {DEITIES.filter(d => d.pantheon === p.id).map(d => <option key={d.id} value={d.id}>{d.name} ({d.alignment})</option>)}
            </optgroup>
          ))}
          <option value={OTHER}>Altra divinità</option>
        </select>
        {selectValue === OTHER && (
          <input
            className="pf-input w-full mt-2" aria-label="Nome della divinità" placeholder="Nome della divinità"
            value={deity ?? ''} onChange={e => changeDeity(e.target.value)}
          />
        )}
        {listed && <p className="class-option-count mt-1">Arma preferita: {listed.favoredWeapon}</p>}
      </div>

      <div>
        <p className="font-semibold mb-2" style={{ color: 'var(--theme-accent)' }}>Domini: scegline {slots.length}</p>
        <p className="class-option-count" role="status">
          {slots.filter(f => choices[f.name]).length} di {slots.length} scelti
        </p>
        <div className="domain-list" role="group" aria-label="Domini">
          {domainsFor(deity).map(domain => {
            const selected = slots.some(f => choices[f.name] === domain.name);
            const isOpen = open.includes(domain.name);
            return (
              <div key={domain.name} className={`domain-card${selected ? ' is-selected' : ''}${isOpen ? ' is-open' : ''}`}>
                <button
                  type="button" className="domain-pick" aria-pressed={selected} disabled={!selected && !free}
                  onClick={() => toggle(domain.name)}
                >{domain.name}</button>
                <button
                  type="button" className="domain-toggle" aria-expanded={isOpen} aria-label={`Dettagli: ${domain.name}`}
                  onClick={() => setOpen(o => (isOpen ? o.filter(n => n !== domain.name) : [...o, domain.name]))}
                ><span aria-hidden="true">{isOpen ? '▾' : '▸'}</span> Dettagli</button>
                {isOpen && <DomainDetails domain={domain} />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
