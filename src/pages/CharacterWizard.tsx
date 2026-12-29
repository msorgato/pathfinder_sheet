import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCharacterStore } from '../store/characterStore';
import { characterClassSkills } from '../utils/domains';
import { buildCharacterDraft, hasChoiceStep, type CharacterDraftInput } from '../utils/characterDraft';
import { Step1_Race } from '../components/wizard/Step1_Race';
import { Step2_Class } from '../components/wizard/Step2_Class';
import { Step3_Abilities } from '../components/wizard/Step3_Abilities';
import { Step4_Skills } from '../components/wizard/Step4_Skills';
import { Step5_Feats } from '../components/wizard/Step5_Feats';
import { Step6_Spells } from '../components/wizard/Step6_Spells';
import { Step7_Details } from '../components/wizard/Step7_Details';
import { Step_ClassChoices } from '../components/wizard/Step_ClassChoices';
import { CLASS_CHOICES_STEP, ClassChoicesStepContext } from '../components/wizard/wizardSteps';

type StepId = 1 | 2 | typeof CLASS_CHOICES_STEP | 3 | 4 | 5 | 6 | 7;

interface WizardState extends CharacterDraftInput {
  step: StepId;
}

const defaultState: WizardState = {
  step: 1,
  raceId: '',
  racialBonus: {},
  classId: '',
  abilityScores: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  skillRanks: {},
  feats: [],
  bonusFeats: [],
  classChoices: {},
  knownSpells: [],
  details: {},
};

export function CharacterWizard() {
  const navigate = useNavigate();
  const { setActive } = useCharacterStore();
  const commitWizardDraft = useCharacterStore(s => s.commitWizardDraft);
  const setWizardDraft = useCharacterStore(s => s.setWizardDraft);

  const [state, setState] = useState<WizardState>(defaultState);

  const go = (step: StepId) => setState(s => ({ ...s, step }));

  const draft = useMemo(() => buildCharacterDraft(state), [state]);

  const finish = () => {
    setWizardDraft(draft);
    const id = commitWizardDraft();
    if (id) {
      setActive(id);
      navigate(`/character/${id}`);
    }
  };

  const { step } = state;
  const extraStep = hasChoiceStep(state.classId);

  const content = () => {
  if (step === 1) {
    return (
      <Step1_Race
        selectedRaceId={state.raceId}
        selectableBonus={state.racialBonus}
        onSelect={(raceId, bonus) => setState(s => ({ ...s, raceId, racialBonus: bonus }))}
        onNext={() => go(2)}
      />
    );
  }

  if (step === 2) {
    return (
      <Step2_Class
        selectedClassId={state.classId}
        classChoices={state.classChoices}
        onSelect={(classId, classChoices) => setState(s => ({ ...s, classId, classChoices }))}
        // The class has just been set: read it from the state, not from this render
        onNext={() => setState(s => ({ ...s, step: hasChoiceStep(s.classId) ? CLASS_CHOICES_STEP : 3 }))}
        onBack={() => go(1)}
      />
    );
  }

  if (step === CLASS_CHOICES_STEP) {
    return (
      <Step_ClassChoices
        classId={state.classId}
        classChoices={state.classChoices}
        deity={state.details.deity}
        onSelect={(classChoices, deity) => setState(s => ({ ...s, classChoices, details: { ...s.details, deity } }))}
        onNext={() => go(3)}
        onBack={() => go(2)}
      />
    );
  }

  if (step === 3) {
    return (
      <Step3_Abilities
        scores={state.abilityScores}
        onChange={scores => setState(s => ({ ...s, abilityScores: scores }))}
        onNext={() => go(4)}
        onBack={() => go(extraStep ? CLASS_CHOICES_STEP : 2)}
      />
    );
  }

  if (step === 4) {
    return (
      <Step4_Skills
        classId={state.classId}
        extraClassSkills={[...characterClassSkills(draft)]}
        raceId={state.raceId}
        abilityScores={state.abilityScores}
        skillRanks={state.skillRanks}
        onChange={skillRanks => setState(s => ({ ...s, skillRanks }))}
        onNext={() => go(5)}
        onBack={() => go(3)}
      />
    );
  }

  if (step === 5) {
    return (
      <Step5_Feats
        raceId={state.raceId}
        character={draft}
        selectedFeats={state.feats}
        onChange={feats => setState(s => ({ ...s, feats }))}
        bonusFeats={state.bonusFeats}
        onBonusChange={bonusFeats => setState(s => ({ ...s, bonusFeats }))}
        onNext={() => go(6)}
        onBack={() => go(4)}
      />
    );
  }

  if (step === 6) {
    return (
      <Step6_Spells
        classId={state.classId}
        abilityScores={state.abilityScores}
        knownSpells={state.knownSpells}
        onChange={knownSpells => setState(s => ({ ...s, knownSpells }))}
        onNext={() => go(7)}
        onBack={() => go(5)}
      />
    );
  }

  return (
    <Step7_Details
      raceId={state.raceId}
      details={state.details}
      deityChosen={extraStep}
      onChange={details => setState(s => ({ ...s, details }))}
      onFinish={finish}
      onBack={() => go(6)}
    />
  );
  };

  return <ClassChoicesStepContext.Provider value={extraStep}>{content()}</ClassChoicesStepContext.Provider>;
}
