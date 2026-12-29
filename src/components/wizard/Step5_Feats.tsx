import { useMemo } from 'react';
import { useMergedFeats } from '../../store/dataStore';
import { getRace } from '../../data/races';
import type { Character } from '../../types';
import { bonusFeatSlots, type buildCharacterDraft } from '../../utils/characterDraft';
import { checkSelection } from '../../utils/featCatalog';
import { FeatPicker } from '../feats/FeatPicker';
import { WizardLayout } from './WizardLayout';

interface Props {
  raceId: string;
  /** Character being created, against which prerequisites are checked. */
  character: ReturnType<typeof buildCharacterDraft>;
  selectedFeats: string[];
  onChange: (feats: string[]) => void;
  /** Bonus combat feats granted by the class. */
  bonusFeats: string[];
  onBonusChange: (feats: string[]) => void;
  onNext: () => void;
  onBack: () => void;
}

export function Step5_Feats({
  raceId, character, selectedFeats, onChange, bonusFeats, onBonusChange, onNext, onBack,
}: Props) {
  const FEATS = useMergedFeats();

  const race = getRace(raceId);
  const bonusFeat = race?.bonusFeat ? 1 : 0;
  const totalFeats = 1 + bonusFeat; // level 1 feat + racial bonus feat
  const classFeats = bonusFeatSlots(character.classes[0].classId);
  const selectedBonus = useMemo(() => bonusFeats.slice(0, classFeats), [bonusFeats, classFeats]);
  const chosen = selectedFeats.length + selectedBonus.length;
  const total = totalFeats + classFeats;
  const extras = [bonusFeat && '1 bonus razza', classFeats && `${classFeats} bonus di classe`].filter(Boolean);

  // Each list counts as owned for the other one
  const owner = useMemo(() => ({ ...character, feats: selectedBonus }) as unknown as Character, [character, selectedBonus]);
  const bonusOwner = useMemo(() => ({ ...character, feats: selectedFeats }) as unknown as Character, [character, selectedFeats]);

  const blockReason = () => {
    const count = (n: number) => `${n} ${n === 1 ? 'talento' : 'talenti'}`;
    const extra = selectedFeats.length - totalFeats;
    if (extra > 0) return `Rimuovi ${count(extra)}: ne hai scelti troppi.`;
    // An invalid choice comes first: it has to be changed, not just completed
    for (const [ids, owned] of [[selectedBonus, bonusOwner], [selectedFeats, owner]] as const) {
      const problems = checkSelection(ids, owned, FEATS);
      const i = problems.findIndex(Boolean);
      if (i >= 0) return `${FEATS.find(f => f.id === ids[i])?.name}: ${problems[i]}`;
    }
    const bonusLeft = classFeats - selectedBonus.length;
    if (bonusLeft > 0) return `Scegli ancora ${count(bonusLeft)} bonus da combattimento.`;
    return extra < 0 ? `Scegli ancora ${count(-extra)}.` : null;
  };

  return (
    <WizardLayout
      step={5} totalSteps={7}
      title="Scegli i Talenti"
      onBack={onBack} onNext={onNext}
      blockReason={blockReason()}
    >
      <div className="pf-panel p-3 mb-4 flex items-center justify-between">
        <span className="text-sm" style={{ color: 'var(--theme-text-muted)' }}>
          Talenti da scegliere: {total}
          {extras.length > 0 && <span style={{ color: 'var(--theme-accent)' }}> (incluso {extras.join(' e ')})</span>}
        </span>
        <span
          className="text-xl font-bold"
          style={{ color: chosen === total ? 'var(--theme-hp-high)' : 'var(--theme-accent)' }}
        >
          {chosen}/{total}
        </span>
      </div>

      {classFeats > 0 && (
        <section className="mb-6" aria-labelledby="bonus-feats-title">
          <h2 id="bonus-feats-title" className="label-rune mb-2">Talento bonus da combattimento</h2>
          <FeatPicker
            feats={FEATS.filter(f => f.type === 'Combat')}
            allFeats={FEATS}
            char={bonusOwner}
            selected={selectedBonus}
            max={classFeats}
            onChange={onBonusChange}
          />
        </section>
      )}

      <section aria-labelledby={classFeats > 0 ? 'level-feats-title' : undefined}>
        {classFeats > 0 && <h2 id="level-feats-title" className="label-rune mb-2">Talenti di 1° livello</h2>}
        <FeatPicker
          feats={FEATS}
          allFeats={FEATS}
          char={owner}
          selected={selectedFeats}
          max={totalFeats}
          onChange={onChange}
        />
      </section>
    </WizardLayout>
  );
}
