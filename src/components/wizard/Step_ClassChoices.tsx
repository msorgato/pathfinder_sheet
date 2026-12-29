import { useState } from 'react';
import { WizardLayout } from './WizardLayout';
import { CLASS_CHOICES_STEP } from './wizardSteps';
import { DeityDomainChoices } from '../classes/DeityDomainChoices';
import { classChoiceFeatures } from '../../utils/characterDraft';
import { missingChoice } from '../../utils/classChoices';

interface Props {
  classId: string;
  classChoices: Record<string, string>;
  deity: string | undefined;
  onSelect: (classChoices: Record<string, string>, deity: string | undefined) => void;
  onNext: () => void;
  onBack: () => void;
}

export function Step_ClassChoices({ classId, classChoices, deity, onSelect, onNext, onBack }: Props) {
  const [choices, setChoices] = useState(classChoices);
  const [chosenDeity, setDeity] = useState(deity);
  const features = classChoiceFeatures(classId).filter(f => f.step === 'classChoices');

  const commit = (go: () => void) => () => { onSelect(choices, chosenDeity); go(); };
  const blockReason = chosenDeity !== undefined && !chosenDeity.trim()
    ? 'Scrivi il nome della divinità.'
    : missingChoice(features, choices);

  return (
    <WizardLayout
      step={CLASS_CHOICES_STEP} totalSteps={8}
      title="Scelte di classe"
      onBack={commit(onBack)} onNext={commit(onNext)}
      blockReason={blockReason}
    >
      <div className="pf-panel p-5">
        <DeityDomainChoices
          slots={features}
          choices={choices}
          onChoose={(name, option) => setChoices(prev => ({ ...prev, [name]: option }))}
          deity={chosenDeity}
          onDeity={setDeity}
        />
      </div>
    </WizardLayout>
  );
}
