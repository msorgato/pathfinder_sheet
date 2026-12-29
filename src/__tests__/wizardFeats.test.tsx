// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';

vi.mock('../lib/firebase', () => ({ auth: { currentUser: null }, db: {} }));
const { mockFeats } = vi.hoisted(() => ({ mockFeats: [] as unknown[] }));
vi.mock('../store/dataStore', async importActual => ({
  ...(await importActual<typeof import('../store/dataStore')>()),
  useMergedFeats: () => mockFeats,
}));
vi.mock('../lib/firestoreSync', () => ({ saveCharacter: vi.fn(), deleteCharacterDoc: vi.fn(), loadCharacters: vi.fn() }));

import { Step5_Feats } from '../components/wizard/Step5_Feats';
import { buildCharacterDraft, type CharacterDraftInput } from '../utils/characterDraft';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

mockFeats.push(
  { id: 'allerta', name: 'Allerta', description: '', benefit: 'b', type: 'Combat' },
  { id: 'schivare', name: 'Schivare', description: '', benefit: 'b', type: 'Combat' },
  { id: 'mobilita', name: 'Mobilità', description: '', benefit: 'b', type: 'Combat', prerequisites: 'Schivare, Destrezza 15' },
);

const input: CharacterDraftInput = {
  raceId: 'human', racialBonus: { dex: 2 }, classId: 'fighter',
  abilityScores: { str: 10, dex: 13, con: 10, int: 10, wis: 10, cha: 10 },
  skillRanks: { acrobatics: 1, climb: 0 }, feats: [], bonusFeats: [], classChoices: {}, knownSpells: [], details: { name: 'Valeros' },
};

describe('buildCharacterDraft', () => {
  // The whole object: it is what finishing the wizard saves
  it('holds race, racial bonus, 1st-level class and skill ranks', () => {
    expect(buildCharacterDraft(input)).toStrictEqual({
      id: undefined, name: 'Valeros', playerName: undefined, race: 'human', racialAbilityBonus: { dex: 2 },
      alignment: 'TN', deity: undefined, gender: undefined, age: undefined, height: undefined,
      weight: undefined, hair: undefined, eyes: undefined, background: undefined,
      baseAbilityScores: input.abilityScores, abilityIncreases: [],
      classes: [{ classId: 'fighter', level: 1, favoredClassBonus: [] }], totalLevel: 1, hitPointsRolled: [10],
      skills: [{ skillId: 'acrobatics', ranks: 1, misc: 0 }],
      feats: [], knownSpells: [], preparedSpells: [], spellSlots: [], equipment: [],
      copper: 0, silver: 0, gold: 0, platinum: 0, experience: 0, notes: '',
    });
  });
});

let root: Root | undefined;
let host: HTMLElement;

function Harness({ classId = 'rogue' }: { classId?: string }) {
  const [feats, setFeats] = useState<string[]>([]);
  const [bonusFeats, setBonus] = useState<string[]>([]);
  return (
    <Step5_Feats
      raceId="human" character={buildCharacterDraft({ ...input, classId, feats, bonusFeats })}
      selectedFeats={feats} onChange={setFeats} bonusFeats={bonusFeats} onBonusChange={setBonus}
      onNext={() => {}} onBack={() => {}}
    />
  );
}
afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  document.body.innerHTML = '';
});

const click = (el: Element) => act(() => { (el as HTMLElement).click(); });
const card = (name: string) => [...host.querySelectorAll<HTMLElement>('.feat-card')]
  .find(c => c.querySelector('.feat-card-name')!.textContent === name)!;
const next = () => [...host.querySelectorAll('button')].find(b => b.textContent === 'Avanti →')!;

const reason = () => host.querySelector('.step-blocked')?.textContent?.replace('ℹ ', '') ?? null;

const group = (i: number) => host.querySelectorAll<HTMLElement>('.feat-picker')[i];
const cardIn = (i: number, name: string) => [...group(i).querySelectorAll<HTMLElement>('.feat-card')]
  .find(c => c.querySelector('.feat-card-name')!.textContent === name);

describe('fighter bonus feat at creation', () => {
  it('is saved with the others, and dropped if the class changes', () => {
    const chosen = { ...input, feats: ['allerta'], bonusFeats: ['schivare'] };
    expect(buildCharacterDraft(chosen).feats).toEqual(['allerta', 'schivare']);
    expect(buildCharacterDraft({ ...chosen, classId: 'rogue' }).feats).toEqual(['allerta']);
  });

  it('a human fighter chooses three feats', () => {
    host = document.body.appendChild(document.createElement('div'));
    root = createRoot(host);
    act(() => root!.render(<Harness classId="fighter" />));
    expect(host.textContent).toContain('Talenti da scegliere: 3');
    expect(reason()).toBe('Scegli ancora 1 talento bonus da combattimento.');

    click(cardIn(0, 'Schivare')!);
    expect(reason()).toBe('Scegli ancora 2 talenti.');
    expect(cardIn(1, 'Schivare')).toBeUndefined(); // not offered twice
    click(cardIn(1, 'Mobilità')!); // relies on the bonus feat
    click(cardIn(1, 'Allerta')!);
    expect(reason()).toBeNull();
    expect(host.textContent).toContain('3/3');

    click(group(0).querySelector('button[aria-label="Rimuovi Schivare"]')!);
    expect(reason()).toBe('Mobilità: Manca: Schivare');
  });
});

describe('Step5_Feats', () => {
  it('checks the character being created and blocks an invalid selection', () => {
    host = document.body.appendChild(document.createElement('div'));
    root = createRoot(host);
    act(() => root!.render(<Harness />));
    expect(next().disabled).toBe(true);
    expect(reason()).toBe('Scegli ancora 2 talenti.');

    // A single section is open at first
    expect(card('Mobilità').textContent).toContain('Manca: Schivare');
    expect(card('Mobilità').textContent).not.toContain('Manca: Schivare, Destrezza'); // 13 + 2 meets 15
    click(card('Schivare'));
    expect(reason()).toBe('Scegli ancora 1 talento.');
    expect(next().disabled).toBe(true);
    click(card('Mobilità'));
    expect(next().disabled).toBe(false);
    expect(reason()).toBeNull();

    click(host.querySelector('button[aria-label="Rimuovi Schivare"]')!);
    expect(host.querySelector('.feat-selected')!.textContent).toContain('Manca: Schivare');
    expect(next().disabled).toBe(true);
    expect(reason()).toBe('Mobilità: Manca: Schivare');
  });
});
