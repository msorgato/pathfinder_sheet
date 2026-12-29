// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

vi.mock('../lib/firebase', () => ({ auth: { currentUser: null }, db: {} }));
const { mockFeats } = vi.hoisted(() => ({ mockFeats: [] as unknown[] }));
vi.mock('../store/dataStore', async importActual => ({
  ...(await importActual<typeof import('../store/dataStore')>()),
  useMergedFeats: () => mockFeats,
  useMergedSpells: () => [],
}));
vi.mock('../lib/firestoreSync', () => ({ saveCharacter: vi.fn(), deleteCharacterDoc: vi.fn(), loadCharacters: vi.fn() }));

import type { Character } from '../types';
import { LevelUpWizard } from '../components/levelup/LevelUpWizard';
import { useCharacterStore } from '../store/characterStore';
import { projectLevelUp, permanentAbilityScores, totalBAB } from '../utils/calculations';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const fighter = (level: number, over: Partial<Character> = {}): Character => ({
  id: 'c1', name: 'Valeros', race: 'human', racialAbilityBonus: {}, alignment: 'NG',
  baseAbilityScores: { str: 12, dex: 14, con: 12, int: 10, wis: 10, cha: 10 }, abilityIncreases: [],
  classes: [{ classId: 'fighter', level, favoredClassBonus: [] }], totalLevel: level,
  hitPointsRolled: [10], currentHp: 10, tempHp: 0, nonLethalDamage: 0,
  skills: [{ skillId: 'acrobatics', ranks: 4, misc: 0 }], feats: [], traits: [],
  knownSpells: [], preparedSpells: [], spellSlots: [], weaponAttacks: [], equipment: [],
  copper: 0, silver: 0, gold: 0, platinum: 0, experience: 0, notes: '',
  ...over,
} as unknown as Character);

describe('projectLevelUp', () => {
  it('adds the class level, ranks, ability increase and feats without touching the character', () => {
    const before = fighter(5);
    const snapshot = structuredClone(before);
    const after = projectLevelUp(before, {
      classId: 'fighter', skillRanksDelta: { acrobatics: 1, climb: 1 }, abilityIncrease: 'str', feats: ['schivare'],
    });
    expect([after.totalLevel, totalBAB(after.classes)]).toEqual([6, 6]);
    expect(after.skills.map(s => [s.skillId, s.ranks])).toEqual([['acrobatics', 5], ['climb', 1]]);
    expect(permanentAbilityScores(after).str).toBe(13);
    expect(after.feats).toEqual(['schivare']);
    expect(before).toEqual(snapshot);
  });

  it('adds a new class when multiclassing', () => {
    const after = projectLevelUp(fighter(5), { classId: 'rogue' });
    expect(after.classes.map(c => [c.classId, c.level])).toEqual([['fighter', 5], ['rogue', 1]]);
    expect(after.totalLevel).toBe(6);
  });
});

mockFeats.push(
  { id: 'attacco_poderoso', name: 'Attacco Poderoso', description: '', benefit: 'b', type: 'Combat', prerequisites: 'Forza 13' },
  { id: 'schivare', name: 'Schivare', description: '', benefit: 'b', type: 'Combat' },
  { id: 'mobilita', name: 'Mobilità', description: '', benefit: 'b', type: 'Combat', prerequisites: 'Schivare' },
  { id: 'stile_gru', name: 'Stile della Gru', description: '', benefit: 'b', type: 'Combat', subtype: 'Style' },
  { id: 'critico', name: 'Critico Lacerante', description: '', benefit: 'b', type: 'Combat', subtype: 'Critical' },
  { id: 'squadra', name: 'Fiancheggiare', description: '', benefit: 'b', type: 'Combat', subtype: 'Teamwork' },
  { id: 'allerta', name: 'Allerta', description: '', benefit: 'b', type: 'General' },
);

let root: Root | undefined;
let host: HTMLElement;

function mount(char: Character) {
  useCharacterStore.setState({ characters: [char], activeId: char.id });
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  act(() => root!.render(<LevelUpWizard char={char} onClose={() => {}} />));
}
afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  document.body.innerHTML = '';
});

const click = (el: Element) => act(() => { (el as HTMLElement).click(); });
const button = (text: string) => [...host.querySelectorAll('button')].find(b => b.textContent!.trim().startsWith(text))!;
const next = () => click(button('Avanti'));
const heading = () => host.querySelector('h3')!.textContent!;
const sections = () => [...host.querySelectorAll('.feat-section-name')].map(e => e.textContent);
const openSection = (name: string) => {
  const toggle = [...host.querySelectorAll('.feat-section-toggle')]
    .find(h => h.querySelector('.feat-section-name')!.textContent === name)!;
  if (toggle.getAttribute('aria-expanded') !== 'true') click(toggle);
};
const card = (name: string) => [...host.querySelectorAll<HTMLElement>('.feat-card')]
  .find(c => c.querySelector('.feat-card-name')!.textContent === name);

/** Class, maximum hit points and every skill rank. */
function passFirstSteps() {
  next();
  click(button('Massimo'));
  next();
  const plus = () => [...host.querySelectorAll('button')].find(b => b.textContent === '+' && !b.disabled);
  while (button('Avanti').disabled && plus()) click(plus()!);
  next();
}

const reason = () => host.querySelector('[role="status"].step-blocked')?.textContent?.replace('ℹ ', '') ?? null;

describe('LevelUpWizard messages', () => {
  it('says what is missing at every step, until it is done', () => {
    mount(fighter(3));
    expect(reason()).toBeNull();
    next();
    expect(reason()).toBe('Tira il dado, inserisci il risultato o scegli il massimo.');
    click(button('Massimo'));
    expect(reason()).toBeNull();
    next();
    expect(reason()).toMatch(/^Assegna ancora \d+ grad[oi] di abilità\.$/);
    const plus = () => [...host.querySelectorAll('button')].find(b => b.textContent === '+' && !b.disabled);
    while (button('Avanti').disabled && plus()) click(plus()!);
    expect(reason()).toBeNull();
    next();
    expect(reason()).toBe('Scegli la caratteristica da aumentare.');
    click(button('FOR'));
    next();
    expect(reason()).toBe('Fai la tua scelta per «Talento Bonus».');
  });
});

describe('LevelUpWizard feats', () => {
  it('asks for the ability increase before the bonus feat, which can rely on it', () => {
    mount(fighter(3));
    passFirstSteps();
    expect(heading()).toContain('Aumento Caratteristica');
    click(button('FOR'));
    next();
    expect(heading()).toContain('Scelte Capacità di Classe');
    openSection('Combattimento');
    expect(card('Attacco Poderoso')!.tagName).toBe('BUTTON');
    click(card('Attacco Poderoso')!);
    next();
    click(button('✓ Conferma'));
    const saved = useCharacterStore.getState().characters[0];
    expect(saved.abilityIncreases).toEqual([{ str: 1 }]);
    expect(saved.feats).toEqual(['attacco_poderoso']);
  });

  it('offers only combat feats as bonus, and counts it for the level feat', () => {
    mount(fighter(2, { classes: [{ classId: 'fighter', level: 1, favoredClassBonus: [] }, { classId: 'rogue', level: 1, favoredClassBonus: [] }] }));
    passFirstSteps();
    expect(heading()).toContain('Scelte Capacità di Classe');
    expect(sections()).toEqual(['Combattimento', 'Stile', 'Critico', 'Squadra']);
    openSection('Combattimento');
    click(card('Schivare')!);
    next();
    expect(heading()).toContain('Scegli un Talento');
    expect(sections()).toContain('Generali');
    openSection('Combattimento');
    expect(card('Schivare')).toBeUndefined();
    expect(card('Mobilità')!.tagName).toBe('BUTTON');
    click(card('Mobilità')!);
    expect(button('Avanti').disabled).toBe(false);

    // Changing the bonus feat leaves the level feat without its prerequisite
    click(button('← Indietro'));
    openSection('Stile');
    click(card('Stile della Gru')!);
    next();
    expect(host.querySelector('.feat-selected')!.textContent).toContain('Manca: Schivare');
    expect(button('Avanti').disabled).toBe(true);
    expect(reason()).toBe('Mobilità: Manca: Schivare');
  });
});
