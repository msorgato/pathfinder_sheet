// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';

vi.mock('../lib/firebase', () => ({ auth: { currentUser: null }, db: {} }));
vi.mock('../lib/firestoreSync', () => ({ saveCharacter: vi.fn(), deleteCharacterDoc: vi.fn(), loadCharacters: vi.fn() }));

import type { Character, CustomClassDefinition } from '../types';
import { CLASSES, type AnyClassDefinition } from '../data/classes';
import { classLore, groupClasses } from '../utils/classCatalog';
import { ClassPicker } from '../components/classes/ClassPicker';
import { Step2_Class } from '../components/wizard/Step2_Class';
import { LevelUpWizard } from '../components/levelup/LevelUpWizard';
import { useDataStore } from '../store/dataStore';
import { useCharacterStore } from '../store/characterStore';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const custom = (id: string, name: string, description = ''): CustomClassDefinition => ({
  id, name, description, hitDie: 8, status: 'published', armorProficiencies: [], weaponProficiencies: '',
  skillsPerLevel: 4, classSkills: [], bab: Array(20).fill(0),
  saves: { fort: Array(20).fill(0), ref: Array(20).fill(0), will: Array(20).fill(0) },
  features: [], createdAt: 0, updatedAt: 0,
});
const TESSITORE = custom('c-tess', 'Tessitore', 'Intreccia <b>fili</b> di magia.');
const ALFIERE = custom('c-alf', 'Alfiere');
const ALL: AnyClassDefinition[] = [...CLASSES, TESSITORE, ALFIERE];

describe('class catalogue', () => {
  it('every built-in class has a category, an introduction and a role in plain text', () => {
    CLASSES.forEach(c => {
      expect(['base', 'advanced', 'alternative'], c.id).toContain(c.category);
      expect(c.lore!.intro.length, c.id).toBeGreaterThan(200);
      expect(c.lore!.role!.length, c.id).toBeGreaterThan(100);
      const text = c.lore!.intro + c.lore!.role;
      expect(text, c.id).not.toMatch(/<|&\w+;|\u00ad|\u200b|\uFFFD|\{| {2}| [.,;:]/);
      expect(text, c.id).not.toMatch(/Ruolo ?:|Allineamento ?:|Dado Vita ?:|Nota ?:/);
    });
  });

  it('groups by type in a fixed order, sorted by name, without empty sections or excluded classes', () => {
    const hybrid = { ...CLASSES[0], id: 'x', name: 'Zeta', category: 'hybrid' as const };
    const advanced = { ...CLASSES[0], id: 'y', name: 'Alfa', category: 'advanced' as const };
    const sections = groupClasses([TESSITORE, hybrid, ALFIERE, ...CLASSES, advanced], ['fighter']);
    expect(sections.map(s => s.label)).toEqual(['Base', 'Avanzate', 'Alternative', 'Ibride', 'Personalizzate']);
    const base = sections[0].classes.map(c => c.name);
    expect(base).toEqual([...base].sort((a, b) => a.localeCompare(b, 'it')));
    expect(base).toHaveLength(CLASSES.filter(c => c.category === 'base').length - 1);
    expect(base).not.toContain('Guerriero');
    expect(sections[4].classes.map(c => c.name)).toEqual(['Alfiere', 'Tessitore']);
  });

  it('falls back to the short description', () => {
    expect(classLore({ ...CLASSES[0], lore: undefined })).toEqual({ intro: CLASSES[0].description });
    expect(classLore(ALFIERE)).toBeNull();
  });
});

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
afterEach(() => {
  unmount();
  useDataStore.setState({ publishedCustomClasses: [] });
});

const click = (el: Element) => act(() => { (el as HTMLElement).click(); });
const toggles = () => [...host.querySelectorAll<HTMLElement>('.feat-section-toggle')];
const sectionName = (t: Element) => t.querySelector('.feat-section-name')!.textContent!;
const openSections = () => toggles().filter(t => t.getAttribute('aria-expanded') === 'true').map(sectionName);
const toggle = (name: string) => click(toggles().find(t => sectionName(t) === name)!);
const card = (name: string) => [...host.querySelectorAll<HTMLElement>('.class-card')]
  .find(c => c.querySelector('.class-card-name')!.textContent === name)!;
const select = (name: string) => click(card(name));
const description = () => host.querySelector('.class-lore')?.textContent ?? null;
const selected = () => [...host.querySelectorAll('.class-card[aria-pressed="true"] .class-card-name')].map(e => e.textContent);
const button = (text: string) => [...host.querySelectorAll('button')].find(b => b.textContent!.trim().startsWith(text))!;

function Picker({ initial = '', owned }: { initial?: string; owned?: { classId: string; level: number }[] }) {
  const [id, setId] = useState(initial);
  return <ClassPicker classes={ALL} selectedId={id} onSelect={setId} owned={owned} />;
}

describe('ClassPicker', () => {
  it('opens "Base" when nothing is selected; sections open independently and show their count', () => {
    mount(<Picker />);
    expect(openSections()).toEqual(['Base']);
    expect(toggles().map(t => t.querySelector('.feat-section-count')!.textContent)).toEqual(['11 classi', '10 classi', '3 classi', '2 classi']);
    toggle('Personalizzate');
    expect(openSections()).toEqual(['Base', 'Personalizzate']);
    toggle('Base');
    expect(openSections()).toEqual(['Personalizzate']);
  });

  it('opens the section of the selected class on entry, and leaves sections alone when selecting', () => {
    mount(<Picker initial="c-tess" />);
    expect(openSections()).toEqual(['Personalizzate']);
    expect(selected()).toEqual(['Tessitore']);
    toggle('Base');
    select('Mago');
    expect(selected()).toEqual(['Mago']);
    expect(openSections()).toEqual(['Base', 'Personalizzate']);
  });

  it('only chooses: no description inside the selector', () => {
    mount(<Picker initial="fighter" />);
    select('Mago');
    expect(description()).toBeNull();
    expect(card('Mago').textContent).toBe('Magod6BAB ½✨');
  });

  it('puts the classes of the character first and out of the closed sections', () => {
    mount(<Picker initial="fighter" owned={[{ classId: 'fighter', level: 3 }, { classId: 'rogue', level: 1 }]} />);
    expect(openSections()).toEqual([]);
    expect([...host.querySelectorAll('.class-card')].map(b => b.textContent)).toEqual(['GuerrieroLV 3 → 4', 'LadroLV 1 → 2']);
    toggle('Base');
    expect(host.querySelectorAll('.class-card')).toHaveLength(2 + 9);
  });
});

describe('class step of the wizards', () => {
  it('creation: the chosen class is passed on and found again going back', () => {
    useDataStore.setState({ publishedCustomClasses: [TESSITORE] });
    const onSelect = vi.fn();
    const onNext = vi.fn();
    mount(<Step2_Class classChoices={{}} selectedClassId="" onSelect={onSelect} onNext={onNext} onBack={() => {}} />);
    toggle('Personalizzate');
    select('Tessitore');
    click(button('Avanti'));
    expect(onSelect).toHaveBeenCalledWith('c-tess', {});
    expect(onNext).toHaveBeenCalledOnce();
    unmount();
    mount(<Step2_Class classChoices={{}} selectedClassId="c-tess" onSelect={onSelect} onNext={onNext} onBack={() => {}} />);
    expect(openSections()).toEqual(['Personalizzate']);
    expect(selected()).toEqual(['Tessitore']);
  });

  it('creation: the detail box describes the selected class, custom ones included', () => {
    useDataStore.setState({ publishedCustomClasses: [TESSITORE, ALFIERE] });
    mount(<Step2_Class classChoices={{}} selectedClassId="wizard" onSelect={() => {}} onNext={() => {}} onBack={() => {}} />);
    expect(description()).toContain('Oltre il velo del mondo');
    expect(description()).toContain('Ruolo: Mentre i maghi generici');
    toggle('Personalizzate');
    select('Tessitore');
    expect(description()).toBe('Intreccia <b>fili</b> di magia.');
    select('Alfiere');
    expect(description()).toBeNull();
  });

  it('level-up: a new class is saved with the character', () => {
    const char = {
      id: 'c1', name: 'Valeros', race: 'human', racialAbilityBonus: {}, alignment: 'NG',
      baseAbilityScores: { str: 12, dex: 14, con: 12, int: 10, wis: 10, cha: 10 }, abilityIncreases: [],
      classes: [{ classId: 'fighter', level: 1, favoredClassBonus: [] }], totalLevel: 1,
      hitPointsRolled: [10], currentHp: 10, tempHp: 0, nonLethalDamage: 0, skills: [], feats: [], traits: [],
      knownSpells: [], preparedSpells: [], spellSlots: [], weaponAttacks: [], equipment: [],
      copper: 0, silver: 0, gold: 0, platinum: 0, experience: 0, notes: '',
    } as unknown as Character;
    useCharacterStore.setState({ characters: [char], activeId: 'c1' });
    mount(<LevelUpWizard char={char} onClose={() => {}} />);
    expect(selected()).toEqual(['Guerriero']);
    const intro = () => description()!.slice(0, 40);
    const fighter = intro();
    toggle('Base');
    select('Ladro');
    expect(intro()).not.toBe(fighter);
    click(button('Avanti'));
    click(button('Massimo'));
    click(button('Avanti'));
    const plus = () => [...host.querySelectorAll('button')].find(b => b.textContent === '+' && !b.disabled);
    while (button('Avanti').disabled && plus()) click(plus()!);
    click(button('Avanti'));
    const last = [...host.querySelectorAll('button')].filter(b => !b.disabled).pop()!;
    click(last);
    expect(useCharacterStore.getState().characters[0].classes.map(c => [c.classId, c.level])).toEqual([['fighter', 1], ['rogue', 1]]);
  });
});
