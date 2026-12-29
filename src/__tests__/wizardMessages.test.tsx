// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

vi.mock('../lib/firebase', () => ({ auth: { currentUser: null }, db: {} }));
vi.mock('../lib/firestoreSync', () => ({ saveCharacter: vi.fn(), deleteCharacterDoc: vi.fn(), loadCharacters: vi.fn() }));

import { Step1_Race } from '../components/wizard/Step1_Race';
import { Step2_Class } from '../components/wizard/Step2_Class';
import { Step3_Abilities } from '../components/wizard/Step3_Abilities';
import { Step4_Skills } from '../components/wizard/Step4_Skills';
import { Step6_Spells } from '../components/wizard/Step6_Spells';
import { Step7_Details } from '../components/wizard/Step7_Details';
import type { AbilityScores } from '../types';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let host: HTMLElement;
function mount(ui: React.ReactNode) {
  act(() => root?.unmount());
  document.body.innerHTML = '';
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  act(() => root!.render(ui));
}
afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  document.body.innerHTML = '';
});

const reason = () => host.querySelector('.step-blocked')?.textContent?.replace('ℹ ', '') ?? null;
const button = (text: string) => [...host.querySelectorAll('button')].find(b => b.textContent!.includes(text))!;
const click = (text: string) => act(() => { button(text).click(); });
const noop = () => {};

const scores = (str: number): AbilityScores => ({ str, dex: 10, con: 10, int: 10, wis: 10, cha: 10 });

describe('character creation messages', () => {
  it('race: asks for the race, then for its ability bonus', () => {
    mount(<Step1_Race selectedRaceId="" selectableBonus={{}} onSelect={noop} onNext={noop} />);
    expect(reason()).toBe('Scegli una razza.');
    expect(button('Avanti').disabled).toBe(true);
    click('Umano');
    expect(reason()).toBe('Scegli la caratteristica a cui dare il +2.');
    click('FOR');
    expect(reason()).toBeNull();
    expect(button('Avanti').disabled).toBe(false);
  });

  it('class', () => {
    mount(<Step2_Class classChoices={{}} selectedClassId="" onSelect={noop} onNext={noop} onBack={noop} />);
    expect(reason()).toBe('Scegli una classe.');
  });

  it('ability scores: says how many points are left or exceeded', () => {
    mount(<Step3_Abilities scores={scores(10)} onChange={noop} onNext={noop} onBack={noop} />);
    expect(reason()).toBe('Spendi ancora 25 punti nelle caratteristiche.');
    mount(<Step3_Abilities scores={{ str: 18, dex: 16, con: 14, int: 10, wis: 10, cha: 10 }} onChange={noop} onNext={noop} onBack={noop} />);
    expect(reason()).toMatch(/^Recupera \d+ punti: hai superato il budget\.$/);
  });

  it('skills: every rank has to be assigned, no more', () => {
    const step = (skillRanks: Record<string, number>) => (
      <Step4_Skills classId="fighter" raceId="elf" abilityScores={scores(10)} skillRanks={skillRanks} onChange={noop} onNext={noop} onBack={noop} />
    );
    mount(step({}));
    expect(reason()).toBe('Assegna ancora 2 gradi di abilità.');
    mount(step({ climb: 1 }));
    expect(reason()).toBe('Assegna ancora 1 grado di abilità.');
    mount(step({ climb: 1, swim: 1 }));
    expect(reason()).toBeNull();
    mount(step({ climb: 1, swim: 1, ride: 1 }));
    expect(reason()).toBe('Togli 1 grado di abilità: ne hai assegnati troppi.');
  });

  it('skills: with no ranks left, no other box can be ticked, trained-only ones included', () => {
    mount(<Step4_Skills classId="fighter" raceId="elf" abilityScores={scores(10)} skillRanks={{ climb: 1, swim: 1 }} onChange={noop} onNext={noop} onBack={noop} />);
    const boxes = [...host.querySelectorAll<HTMLButtonElement>('.flex-1.overflow-y-auto button')];
    expect(boxes.filter(b => !b.disabled)).toHaveLength(2); // the two ticked ones, to untick them
  });

  it('spellbook: says how many 1st-level spells are left', () => {
    mount(<Step6_Spells classId="wizard" abilityScores={scores(10)} knownSpells={[]} onChange={noop} onNext={noop} onBack={noop} />);
    expect(reason()).toBe('Scegli ancora 3 incantesimi di 1° livello.');
  });

  it('details: asks for name and alignment', () => {
    const step = (details: Parameters<typeof Step7_Details>[0]['details']) =>
      <Step7_Details raceId="human" details={details} onChange={noop} onFinish={noop} onBack={noop} />;
    mount(step({}));
    expect(reason()).toBe("Inserisci il nome e scegli l'allineamento.");
    mount(step({ alignment: 'NG' }));
    expect(reason()).toBe('Inserisci il nome del personaggio.');
    mount(step({ name: 'Valeros' }));
    expect(reason()).toBe("Scegli l'allineamento.");
    mount(step({ name: 'Valeros', alignment: 'NG' }));
    expect(reason()).toBeNull();
  });
});
