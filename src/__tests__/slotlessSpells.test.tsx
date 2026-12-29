// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

vi.mock('../lib/firebase', () => ({ auth: { currentUser: null }, db: {} }));
vi.mock('../lib/firestoreSync', () => ({ saveCharacter: vi.fn(), deleteCharacterDoc: vi.fn(), loadCharacters: vi.fn() }));
const spell = { id: 'x', name: 'Spada Sacra', school: 'Evocation', levels: { bard: 4, paladin: 4 }, castingTime: '1 azione standard', range: 'contatto', description: 'd' };
vi.mock('../store/dataStore', async importActual => ({
  ...(await importActual<typeof import('../store/dataStore')>()),
  useMergedSpells: () => [spell],
}));

import type { Character } from '../types';
import { SpellsPanel } from '../components/sheet/SpellsPanel';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const caster = (classId: string, level: number) => ({
  id: 'c1', name: 'Seelah', race: 'human', racialAbilityBonus: {}, alignment: 'LG',
  baseAbilityScores: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 18 }, abilityIncreases: [],
  classes: [{ classId, level, favoredClassBonus: [] }], totalLevel: level,
  hitPointsRolled: [10], currentHp: 10, tempHp: 0, nonLethalDamage: 0, skills: [], feats: [], traits: [],
  knownSpells: [{ spellId: 'x', classId, spellLevel: 4 }],
  preparedSpells: [{ spellId: 'x', classId, spellLevel: 4, slot: 1, used: false }],
  spellSlots: [], weaponAttacks: [], equipment: [],
} as unknown as Character);

let root: Root | undefined;
let host: HTMLElement;
function mount(char: Character) {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  act(() => root!.render(<SpellsPanel char={char} />));
}
afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  document.body.innerHTML = '';
});

const slotless = () => host.querySelector('.spell-slotless');

describe('prepared spells of a level without slots', () => {
  it('12th-level paladin: listed in a card of their own, with nothing to press, and kept', () => {
    const char = caster('paladin', 12);
    const before = structuredClone(char);
    mount(char);
    expect(slotless()!.textContent).toBe('4° Livellonessuno slotSpada Sacra');
    expect(slotless()!.querySelector('button')).toBeNull();
    expect(char).toEqual(before);
  });

  it('13th-level paladin: the level has its slot again, so no such card', () => {
    mount(caster('paladin', 13));
    expect(slotless()).toBeNull();
    expect(host.textContent).toContain('4° Livello');
    expect(host.textContent).toContain('Spada Sacra');
  });

  it('9th-level bard: the known 4th-level spell stays listed', () => {
    const char = { ...caster('bard', 9), preparedSpells: [] };
    mount(char);
    act(() => { [...host.querySelectorAll('button')].find(b => b.textContent === 'Conosciuti')!.click(); });
    expect(host.textContent).toContain('Spada Sacra');
  });
});
