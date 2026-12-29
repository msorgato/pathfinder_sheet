// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

vi.mock('../lib/firebase', () => ({ auth: { currentUser: null }, db: {} }));
vi.mock('../lib/firestoreSync', () => ({ saveCharacter: vi.fn(), deleteCharacterDoc: vi.fn(), loadCharacters: vi.fn() }));

import type { Character } from '../types';
import { Step2_Class } from '../components/wizard/Step2_Class';
import { Step_ClassChoices } from '../components/wizard/Step_ClassChoices';
import { LevelUpWizard } from '../components/levelup/LevelUpWizard';
import { buildCharacterDraft, type CharacterDraftInput } from '../utils/characterDraft';
import { useCharacterStore } from '../store/characterStore';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let host: HTMLElement;
function mount(ui: React.ReactNode) {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  act(() => root!.render(ui));
}
function unmount() {
  act(() => root?.unmount());
  root = undefined;
  document.body.innerHTML = '';
}
afterEach(unmount);

const click = (el: Element) => act(() => { (el as HTMLElement).click(); });
const button = (text: string) => [...host.querySelectorAll('button')].find(b => b.textContent!.trim().startsWith(text))!;
const reason = () => host.querySelector('.step-blocked')?.textContent?.replace('ℹ ', '') ?? null;
const option = (feature: string, name: string) => [...host.querySelectorAll<HTMLButtonElement>(`[role="group"][aria-label="${feature}"] button`)]
  .find(b => b.textContent === name)!;
const groups = () => [...host.querySelectorAll('[role="group"]')].map(g => g.getAttribute('aria-label'));

const step = (classId: string, choices: Record<string, string> = {}, onSelect = vi.fn()) => (
  <Step2_Class classChoices={choices} selectedClassId={classId} onSelect={onSelect} onNext={() => {}} onBack={() => {}} />
);

describe('class choices in character creation', () => {
  it('cleric: nothing to choose in the class step', () => {
    mount(step('cleric'));
    expect(groups()).toEqual([]);
    expect(button('Avanti').disabled).toBe(false);
  });

  it('cleric: one list, two domains to pick', () => {
    const onSelect = vi.fn();
    mount(<Step_ClassChoices classId="cleric" classChoices={{}} deity={undefined} onSelect={onSelect} onNext={() => {}} onBack={() => {}} />);
    expect(groups()).toEqual(['Domini']);
    expect(host.textContent).toContain('Domini: scegline 2');
    expect(host.textContent).not.toContain('Dominio (');
    expect(reason()).toBe('Scegli ancora 2 domini.');
    click(option('Domini', 'Fuoco'));
    expect(reason()).toBe('Scegli ancora 1 dominio.');
    expect(button('Avanti').disabled).toBe(true);
    click(option('Domini', 'Acqua'));
    expect(reason()).toBeNull();
    expect(host.querySelector('.class-option-count')!.textContent).toBe('2 di 2 scelti');
    expect(option('Domini', 'Aria').disabled).toBe(true);
    // A picked domain can be given up for another one
    click(option('Domini', 'Fuoco'));
    expect(reason()).toBe('Scegli ancora 1 dominio.');
    click(option('Domini', 'Aria'));
    click(button('Avanti'));
    expect(onSelect).toHaveBeenCalledWith({ 'Dominio (1°)': 'Aria', 'Dominio (2°)': 'Acqua' }, undefined);
  });

  it('wizard asks for the school, and shows the choice made when coming back', () => {
    mount(step('wizard'));
    expect(groups()).toEqual(['Scuola Arcana']);
    expect(reason()).toBe('Fai la tua scelta per «Scuola Arcana».');
    unmount();
    mount(step('wizard', { 'Scuola Arcana': 'Evocazione' }));
    expect(option('Scuola Arcana', 'Evocazione').getAttribute('aria-pressed')).toBe('true');
    expect(reason()).toBeNull();
  });

  it.each(['rogue', 'fighter'])('%s asks for nothing', classId => {
    mount(step(classId));
    expect(groups()).toEqual([]);
    expect(button('Avanti').disabled).toBe(false);
  });
});

describe('saved class choices', () => {
  const input: CharacterDraftInput = {
    raceId: 'human', racialBonus: {}, classId: 'cleric',
    abilityScores: { str: 10, dex: 10, con: 10, int: 10, wis: 14, cha: 10 },
    skillRanks: {}, feats: [], bonusFeats: [], knownSpells: [], details: { name: 'Kyra' },
    classChoices: { 'Dominio (1°)': 'Fuoco', 'Dominio (2°)': 'Acqua', 'Scuola Arcana': 'Evocazione' },
  };

  it('keeps those of the selected class and saves them with the character', () => {
    useCharacterStore.setState({ characters: [], wizardDraft: null });
    useCharacterStore.getState().setWizardDraft(buildCharacterDraft(input));
    useCharacterStore.getState().commitWizardDraft();
    expect(useCharacterStore.getState().characters[0].classFeatureChoices).toEqual([
      { featureName: 'Dominio (1°)', choice: 'Fuoco' }, { featureName: 'Dominio (2°)', choice: 'Acqua' },
    ]);
  });

  it('drops them when the class changes', () => {
    expect(buildCharacterDraft({ ...input, classId: 'fighter' })).not.toHaveProperty('classFeatureChoices');
  });
});

describe('class choices at level-up', () => {
  it('multiclassing into cleric: two different domains are saved', () => {
    const char = {
      id: 'c1', name: 'Valeros', race: 'human', racialAbilityBonus: {}, alignment: 'NG',
      baseAbilityScores: { str: 12, dex: 14, con: 12, int: 10, wis: 14, cha: 10 }, abilityIncreases: [],
      classes: [{ classId: 'fighter', level: 1, favoredClassBonus: [] }], totalLevel: 1,
      hitPointsRolled: [10], currentHp: 10, tempHp: 0, nonLethalDamage: 0, skills: [], feats: [], traits: [],
      knownSpells: [], preparedSpells: [], spellSlots: [], weaponAttacks: [], equipment: [],
      copper: 0, silver: 0, gold: 0, platinum: 0, experience: 0, notes: '',
    } as unknown as Character;
    useCharacterStore.setState({ characters: [char], activeId: 'c1' });
    mount(<LevelUpWizard char={char} onClose={() => {}} />);
    click([...host.querySelectorAll('.feat-section-toggle')][0]);
    click([...host.querySelectorAll('.class-card')].find(b => b.textContent!.startsWith('Chierico'))!);
    click(button('Avanti'));
    expect(groups()).toEqual(['Domini']);
    click(option('Domini', 'Fuoco'));
    click(option('Domini', 'Acqua'));
    click(button('Avanti'));
    click(button('Massimo'));
    click(button('Avanti'));
    const plus = () => [...host.querySelectorAll('button')].find(b => b.textContent === '+' && !b.disabled);
    while (button('Avanti').disabled && plus()) click(plus()!);
    click(button('Avanti'));
    click([...host.querySelectorAll('button')].filter(b => !b.disabled).pop()!);
    expect(useCharacterStore.getState().characters[0].classFeatureChoices).toEqual([
      { featureName: 'Dominio (1°)', choice: 'Fuoco' }, { featureName: 'Dominio (2°)', choice: 'Acqua' },
    ]);
  });
});
