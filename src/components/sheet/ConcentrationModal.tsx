import { useState } from 'react';
import { CONCENTRATION_DCS, INJURY_ID, concentrationDC } from '../../data/concentrationDCs';
import { modStr } from '../../utils/calculations';
import { concentrationBonus, minSpellLevel, type ResolvedSpellcasting } from '../../utils/spellcasting';
import { SheetModal } from '../ui/SheetModal';
import type { RollRequest } from './DiceRoller';

interface Props {
  className: string;
  classLevel: number;
  spellcasting: ResolvedSpellcasting;
  abilityMod: number;
  negativeLevels: number;
  onClose: () => void;
  onQuickRoll?: (req: RollRequest) => void;
}

/** On-request consultation for concentration checks: bonus, quick roll and DC table. Nothing is saved. */
export function ConcentrationModal({
  className, classLevel, spellcasting, abilityMod, negativeLevels, onClose, onQuickRoll,
}: Props) {
  const [spellLevel, setSpellLevel] = useState(1);
  const [damage, setDamage] = useState('');
  const { total, parts } = concentrationBonus(spellcasting, classLevel, abilityMod, negativeLevels);
  const min = minSpellLevel(spellcasting);
  const levels = Array.from({ length: spellcasting.maxSpellLevel - min + 1 }, (_, i) => min + i);
  const damageTaken = Math.max(0, Math.floor(Number(damage) || 0));

  const roll = () => {
    onQuickRoll?.({ label: `Concentrazione (${className})`, numDice: 1, dieType: 20, modifier: total, parts });
    onClose();
  };

  return (
    <SheetModal title={`Concentrazione (${className})`} onClose={onClose} maxWidth={480}>
      <table className="breakdown-table">
        <tbody>
          {parts.map(p => (
            <tr key={p.label} className={p.value < 0 ? 'is-debuffed' : undefined}>
              <td>{p.label}</td>
              <td>{modStr(p.value)}</td>
            </tr>
          ))}
          <tr className="breakdown-total"><td>Bonus di concentrazione</td><td>{modStr(total)}</td></tr>
        </tbody>
      </table>

      {onQuickRoll && (
        <button type="button" className="pf-btn pf-btn-outline text-sm px-4 py-2 mt-3 w-full" onClick={roll}>
          {/* the button's display font draws "1d20" as "ID20" */}
          Tira <span style={{ fontFamily: 'var(--font-body)', textTransform: 'none' }}>1d20{modStr(total)}</span>
        </button>
      )}

      <div className="flex items-center justify-between gap-2 mt-4 mb-1">
        <div className="label-rune-soft">CD della prova</div>
        <label className="text-sm flex items-center gap-2" style={{ color: 'var(--ink-soft)' }}>
          Livello incantesimo
          <select className="pf-input" style={{ width: 'auto' }} value={spellLevel} onChange={e => setSpellLevel(Number(e.target.value))}>
            {levels.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        </label>
      </div>
      <table className="breakdown-table">
        <tbody>
          {CONCENTRATION_DCS.map(row => (
            <tr key={row.id}>
              <td>
                {row.label}
                {row.id === INJURY_ID && (
                  <label className="flex items-center gap-2 mt-1 text-xs">
                    Danni subiti
                    <input
                      type="number" min={0} inputMode="numeric" className="pf-input" style={{ width: 72 }}
                      value={damage} onChange={e => setDamage(e.target.value)}
                    />
                  </label>
                )}
              </td>
              {/* formulas are long: let them wrap, unlike the figures of the breakdown */}
              <td style={{ whiteSpace: 'normal' }}>{concentrationDC(row, spellLevel, damageTaken)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </SheetModal>
  );
}
