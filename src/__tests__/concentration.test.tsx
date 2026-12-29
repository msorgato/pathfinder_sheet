// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

vi.mock('../lib/firebase', () => ({ auth: { currentUser: null }, db: {} }));
const { mockSpells } = vi.hoisted(() => ({ mockSpells: [] as unknown[] }));
vi.mock('../store/dataStore', async importActual => ({
  ...(await importActual<typeof import('../store/dataStore')>()),
  useMergedSpells: () => mockSpells,
}));
vi.mock('../lib/firestoreSync', () => ({ saveCharacter: vi.fn(), deleteCharacterDoc: vi.fn(), loadCharacters: vi.fn() }));

import type { Character } from '../types';
import { SpellsPanel } from '../components/sheet/SpellsPanel';
import type { RollRequest } from '../components/sheet/DiceRoller';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const hero = (classes: Array<[string, number]>): Character => ({
  id: 'c1', name: 'Ezren', race: 'human', racialAbilityBonus: {}, alignment: 'N',
  baseAbilityScores: { str: 10, dex: 10, con: 10, int: 18, wis: 14, cha: 14 }, abilityIncreases: [],
  classes: classes.map(([classId, level]) => ({ classId, level, favoredClassBonus: [] })),
  totalLevel: classes.reduce((sum, [, l]) => sum + l, 0),
  hitPointsRolled: [6, 4, 4, 4, 4, 4, 4], currentHp: 30, tempHp: 0, nonLethalDamage: 0,
  skills: [], feats: [], traits: [], knownSpells: [], preparedSpells: [], spellSlots: [],
  weaponAttacks: [], equipment: [], copper: 0, silver: 0, gold: 0, platinum: 0, experience: 0,
  notes: '', background: '', conditions: [], effects: [],
} as unknown as Character);

let root: Root | undefined;
let host: HTMLElement;

function mount(char: Character, onQuickRoll?: (req: RollRequest) => void) {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  act(() => root!.render(<SpellsPanel char={char} onQuickRoll={onQuickRoll} />));
}
afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  document.body.innerHTML = '';
});

const click = (el: Element) => act(() => { (el as HTMLElement).click(); });
const buttons = () => [...host.querySelectorAll('button')];
const command = () => host.querySelector('button[aria-label="Concentrazione: informazioni sulla prova"]');
const dialog = () => host.querySelector('[role="dialog"]');
const open = () => click(command()!);
const rollButton = () => buttons().find(b => b.textContent?.startsWith('Tira '));

/** Sets a form value the way React notices it. */
function change(el: HTMLInputElement | HTMLSelectElement, value: string) {
  const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  act(() => {
    Object.getOwnPropertyDescriptor(proto, 'value')!.set!.call(el, value);
    el.dispatchEvent(new Event(el instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }));
  });
}
const levelSelect = () => dialog()!.querySelector('select')!;
const damageInput = () => dialog()!.querySelector('input')!;
const dcOf = (label: string) => {
  const row = [...dialog()!.querySelectorAll('tr')].find(tr => tr.cells[0].textContent?.startsWith(label));
  return row!.cells[1].textContent;
};

describe('concentration consultation', () => {
  it('shows only the command, with its info badge, until it is opened', () => {
    mount(hero([['wizard', 5]]));
    expect(command()!.querySelector('.info-badge')!.getAttribute('aria-hidden')).toBe('true');
    expect(dialog()).toBeNull();
    expect(host.textContent).not.toContain('Bonus di concentrazione');
    expect(host.textContent).not.toContain('Lanciare sulla difensiva');
  });

  it('opens from the badge and closes without leaving anything', () => {
    mount(hero([['wizard', 5]]));
    click(command()!.querySelector('.info-badge')!);
    expect(dialog()!.textContent).toContain('Bonus di concentrazione+9');
    click(dialog()!.querySelector('button[aria-label="Chiudi"]')!);
    expect(dialog()).toBeNull();
    expect(host.textContent).not.toContain('Bonus di concentrazione');
  });

  it('is not offered to a character without caster classes', () => {
    mount(hero([['fighter', 5]]));
    expect(command()).toBeNull();
  });

  it('follows the selected class', () => {
    mount(hero([['cleric', 4], ['wizard', 2]]));
    open();
    expect(dialog()!.textContent).toContain('Saggezza+2');
    expect(dialog()!.textContent).toContain('Bonus di concentrazione+6');
    click(dialog()!.querySelector('button[aria-label="Chiudi"]')!);
    click(buttons().find(b => b.textContent?.startsWith('Mago'))!);
    open();
    expect(dialog()!.textContent).toContain('Intelligenza+4');
    expect(dialog()!.textContent).toContain('Bonus di concentrazione+6');
  });

  it('counts ability damage and negative levels of the character', () => {
    mount({
      ...hero([['sorcerer', 5]]),
      baseAbilityScores: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 16 },
      abilityDamage: { cha: 4 }, negativeLevels: { temporary: 1, permanent: 1 },
    });
    open();
    expect(dialog()!.textContent).toContain('Carisma+1');
    expect(dialog()!.textContent).toContain('Livelli negativi-2');
    expect(dialog()!.textContent).toContain('Bonus di concentrazione+4');
  });

  it('rolls the bonus, closes and leaves the character untouched', () => {
    const onQuickRoll = vi.fn();
    const char = hero([['wizard', 5]]);
    const before = JSON.stringify(char);
    mount(char, onQuickRoll);
    open();
    click(rollButton()!);
    expect(onQuickRoll).toHaveBeenCalledWith({
      label: 'Concentrazione (Mago)', numDice: 1, dieType: 20, modifier: 9,
      parts: [{ label: 'Livello incantatore', value: 5 }, { label: 'Intelligenza', value: 4 }],
    });
    expect(dialog()).toBeNull();
    expect(JSON.stringify(char)).toBe(before);
  });

  it('has no roll command without quick rolls', () => {
    mount(hero([['wizard', 5]]));
    open();
    expect(rollButton()).toBeUndefined();
    expect(dcOf('Lanciare sulla difensiva')).toBe('17');
  });

  it('offers the spell levels of the class', () => {
    mount(hero([['paladin', 7]]));
    open();
    expect([...levelSelect().options].map(o => o.value)).toEqual(['1', '2', '3', '4']);
    change(levelSelect(), '3');
    expect(dcOf('Lanciare sulla difensiva')).toBe('21');
  });

  it('computes the injury DC from the damage, and forgets it when closed', () => {
    const char = hero([['wizard', 5]]);
    mount(char);
    open();
    expect(levelSelect().value).toBe('1');
    change(levelSelect(), '3');
    change(damageInput(), '12');
    expect(dcOf('Ferimento')).toBe('25');
    change(levelSelect(), '1');
    expect(dcOf('Ferimento')).toBe('23');
    change(damageInput(), '');
    expect(dcOf('Ferimento')).toBe('10 + danni subiti + 1');
    change(damageInput(), '12');
    change(levelSelect(), '3');
    expect(char.currentHp).toBe(30);
    click(dialog()!.querySelector('button[aria-label="Chiudi"]')!);
    open();
    expect(levelSelect().value).toBe('1');
    expect(damageInput().value).toBe('');
  });
});
