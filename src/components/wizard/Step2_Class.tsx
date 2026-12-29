import { useState } from 'react';
import { CLASSES, isBuiltinClass } from '../../data/classes';
import { useDataStore } from '../../store/dataStore';
import { WizardLayout } from './WizardLayout';
import { ClassPicker } from '../classes/ClassPicker';
import { ClassDescription } from '../classes/ClassDescription';
import { ClassFeatureOptions } from '../classes/ClassFeatureOptions';
import { classChoiceFeatures } from '../../utils/characterDraft';
import { choiceSlots, collapseGroups, missingChoice } from '../../utils/classChoices';
import type { ClassFeature } from '../../types';
import { babLabel } from '../../utils/classCatalog';
import { proficiencySummary } from '../../utils/proficiencies';

interface Props {
  selectedClassId: string;
  classChoices: Record<string, string>;
  onSelect: (classId: string, classChoices: Record<string, string>) => void;
  onNext: () => void;
  onBack: () => void;
}

export function Step2_Class({ selectedClassId, classChoices, onSelect, onNext, onBack }: Props) {
  const [classId, setClassId] = useState(selectedClassId);
  const [choices, setChoices] = useState(classChoices);
  const publishedCustomClasses = useDataStore(s => s.publishedCustomClasses);
  const allClasses = [...CLASSES, ...publishedCustomClasses];
  const cls = allClasses.find(c => c.id === classId);
  const items = useDataStore(s => s.builtinItems);
  const profs = cls ? proficiencySummary(cls, id => items.find(i => i.id === id)?.name ?? id) : null;

  const handleCommit = () => {
    onSelect(classId, choices);
    onNext();
  };

  // Those of the step «Scelte di classe» are asked there
  const choiceFeatures = classChoiceFeatures(classId).filter(f => f.step !== 'classChoices');
  const blockReason = !classId ? 'Scegli una classe.' : missingChoice(choiceFeatures, choices);

  return (
    <WizardLayout
      step={2} totalSteps={7}
      title="Scegli la tua Classe"
      onBack={onBack} onNext={handleCommit}
      blockReason={blockReason}
    >
      <div className="mb-5">
        <ClassPicker classes={allClasses} selectedId={classId} onSelect={setClassId} />
      </div>

      {cls && (
        <div className="pf-panel p-5 space-y-4">
          <div>
            <h2 className="text-lg font-bold" style={{ color: 'var(--theme-accent)' }}>{cls.name}</h2>
            <ClassDescription cls={cls} />
          </div>

          <div className="grid grid-cols-3 gap-3 text-center text-sm">
            {[
              ['Dado Vita', `d${cls.hitDie}`],
              ['BAB', babLabel(cls.bab)],
              ['Abilità/LV', String(cls.skillsPerLevel)],
            ].map(([label, val]) => (
              <div key={label} className="stat-box py-2">
                <div className="text-xs uppercase tracking-wider" style={{ color: 'var(--theme-border-strong)' }}>{label}</div>
                <div className="font-bold" style={{ color: 'var(--theme-text)' }}>{val}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3 text-center text-sm">
            {(['fort', 'ref', 'will'] as const).map(save => {
              const prog = cls.saves[save];
              const isArr = Array.isArray(prog);
              const isGood = !isArr && prog === 'good';
              return (
                <div key={save} className="stat-box py-2">
                  <div className="text-xs uppercase" style={{ color: 'var(--theme-border-strong)' }}>
                    {save === 'fort' ? 'Tempra' : save === 'ref' ? 'Riflessi' : 'Volontà'}
                  </div>
                  <div className="font-bold" style={{ color: isGood ? 'var(--theme-hp-high)' : 'var(--theme-text-neutral)' }}>
                    {isArr ? 'Pers.' : (isGood ? 'Alta' : 'Bassa')}
                  </div>
                </div>
              );
            })}
          </div>

          {isBuiltinClass(cls) && cls.spellcasting && (
            <div className="p-3 rounded text-sm" style={{ background: 'var(--theme-bg)', border: '1px solid #4b3080' }}>
              <div className="font-semibold mb-1" style={{ color: '#9b7fd4' }}>✨ Incantatore</div>
              <div style={{ color: 'var(--theme-text-muted)' }}>
                {cls.spellcasting.type === 'prepared' ? 'Preparato' : 'Spontaneo'} ·{' '}
                {cls.spellcasting.school === 'arcane' ? 'Arcano' : 'Divino'} ·{' '}
                Caratteristica:{' '}
                {cls.spellcasting.ability.toUpperCase()} ·{' '}
                Max livello {cls.spellcasting.maxSpellLevel}°
              </div>
            </div>
          )}
          {!isBuiltinClass(cls) && cls.spellcasting?.enabled && (
            <div className="p-3 rounded text-sm" style={{ background: 'var(--theme-bg)', border: '1px solid #4b3080' }}>
              <div className="font-semibold" style={{ color: '#9b7fd4' }}>✨ Incantatore</div>
              {cls.spellcasting.sourceList && (
                <div style={{ color: 'var(--theme-text-muted)' }}>Lista: {cls.spellcasting.sourceList}</div>
              )}
            </div>
          )}

          <div>
            <div className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--theme-border-strong)' }}>
              Capacità al 1° livello
            </div>
            <div className="space-y-1">
              {collapseGroups(cls.features.filter(f => f.level === 1) as ClassFeature[]).map((f, i) => (
                <div key={f.name + i} className="text-sm">
                  <span className="font-semibold" style={{ color: 'var(--theme-accent)' }}>{f.name}</span>
                  {f.type && <span className="ml-1 text-xs px-1 rounded" style={{ background: 'var(--theme-bg-panel)', color: 'var(--theme-text-neutral)' }}>{f.type}</span>}
                  <span style={{ color: 'var(--theme-text-muted)' }}>: {f.description}</span>
                </div>
              ))}
            </div>
          </div>

          {choiceSlots(choiceFeatures).map(slots => (
            <div key={slots[0].name}>
              <p className="font-semibold mb-2" style={{ color: 'var(--theme-accent)' }}>
                {slots[0].group ? `${slots[0].group.name}: scegline ${slots.length}` : `Scegli: ${slots[0].name}`}
              </p>
              <ClassFeatureOptions
                slots={slots}
                choices={choices}
                onChoose={(name, option) => setChoices(prev => ({ ...prev, [name]: option }))}
              />
            </div>
          ))}

          <div className="text-xs" style={{ color: 'var(--theme-text-faint)' }}>
            <strong>Competenze armature:</strong> {profs?.armor} ·{' '}
            <strong>Armi:</strong> {profs?.weapons}
          </div>
        </div>
      )}
    </WizardLayout>
  );
}
