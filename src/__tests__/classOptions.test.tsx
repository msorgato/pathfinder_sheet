// @vitest-environment jsdom
import { describe, it, expect, vi, beforeAll, afterAll, afterEach } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import spellsJson from '../../public/data/spells.json';
import itemsJson from '../../public/data/items.json';

vi.mock('../lib/firebase', () => ({ auth: { currentUser: null }, db: {} }));
vi.mock('../lib/firestoreSync', () => ({ saveCharacter: vi.fn(), deleteCharacterDoc: vi.fn(), loadCharacters: vi.fn() }));

import type { Character, ClassDefinition, ClassOption, EquipmentItem, FeatDefinition, SpellDefinition } from '../types';
import { CLASSES } from '../data/classes';
import { WIZARD } from '../data/classes/wizard';
import { ClassFeatureOptions } from '../components/classes/ClassFeatureOptions';
import { Step2_Class } from '../components/wizard/Step2_Class';
import { LevelUpWizard } from '../components/levelup/LevelUpWizard';
import { SpellsPanel } from '../components/sheet/SpellsPanel';
import { Step6_Spells } from '../components/wizard/Step6_Spells';
import { useCharacterStore } from '../store/characterStore';
import { useDataStore } from '../store/dataStore';
import { choicesByFeature, grantedSpells, optionsFor, takenOptions } from '../utils/classOptions';
import { missingChoice } from '../utils/classChoices';
import { classChoiceFeatures } from '../utils/characterDraft';
import { computeSpellSlots, spellsKnownAtLevel } from '../utils/calculations';
import { classSpellList, resolveSpellcasting } from '../utils/spellcasting';
import { checkPrerequisites } from '../utils/prerequisiteChecker';
import { SKILLS } from '../data/skills';
import { deriveStats } from '../utils/derivedStats';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const spells = spellsJson.spells as unknown as SpellDefinition[];
const bonusSpell = spells.find(s => s.id === 'rimuovi_paura')!;

const PATHS: ClassOption[] = [
  { name: 'Lama', description: 'Combatte meglio.', bab: 'full', classSkills: ['stealth'] },
  { name: 'Velo', description: 'Conosce un incantesimo in più.', grantedSpells: [{ id: bonusSpell.id, classLevel: 3, spellLevel: 1 }] },
  { name: 'Eco', description: 'Si può riprendere.', repeatable: true },
  { name: 'Apice', description: 'Solo più avanti.', minLevel: 10 },
];
const PATH = (level: number, name: string) => ({
  level, name, description: '', choiceType: 'class_list' as const, options: PATHS, choices: PATHS.map(o => o.name),
});

/** A class that uses everything the model offers. */
const TESTER: ClassDefinition = {
  ...WIZARD,
  id: 'tester', name: 'Collaudatore', category: 'advanced', bab: 'half', classSkills: [],
  incompatibleWith: ['rogue'],
  spellcasting: {
    ...WIZARD.spellcasting!,
    spellbook: { startingFirstLevel: 2, perLevelUp: 1, cantrips: false },
    armorAllowance: [{ fromLevel: 1, armor: 'light', shield: false }, { fromLevel: 7, armor: 'medium', shield: false }],
  },
  features: [
    PATH(1, 'Via'), PATH(3, 'Seconda via'), PATH(10, 'Terza via'),
    { level: 3, name: 'Dono', description: '', choiceType: 'class_list', optionsFrom: 'Via', optionsBy: { Lama: [{ name: 'Filo', description: 'Taglia.' }], Velo: [{ name: 'Nebbia', description: 'Nasconde.' }] } },
  ],
};

beforeAll(() => {
  CLASSES.push(TESTER);
  useDataStore.setState({ builtinSpells: spells });
});
afterAll(() => { CLASSES.splice(CLASSES.indexOf(TESTER), 1); });

let root: Root | undefined;
let host: HTMLElement;
function mount(ui: React.ReactNode) {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  act(() => root!.render(ui));
}
afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  document.body.innerHTML = '';
});
const click = (el: Element) => act(() => { (el as HTMLElement).click(); });
const buttons = () => [...host.querySelectorAll('button')];
const button = (text: string) => buttons().find(b => b.textContent!.trim().startsWith(text))!;

const char = (classId: string, level: number, extra: Partial<Character> = {}) => ({
  id: 'c1', name: 'Prova', race: 'human', racialAbilityBonus: {}, alignment: 'NG',
  baseAbilityScores: { str: 10, dex: 10, con: 10, int: 14, wis: 10, cha: 14 }, abilityIncreases: [],
  classes: [{ classId, level, favoredClassBonus: [] }], totalLevel: level,
  hitPointsRolled: [6], currentHp: 6, tempHp: 0, nonLethalDamage: 0, skills: [], feats: [], traits: [],
  knownSpells: [], preparedSpells: [], spellSlots: [], weaponAttacks: [], equipment: [],
  copper: 0, silver: 0, gold: 0, platinum: 0, experience: 0, notes: '',
  ...extra,
} as unknown as Character);
const choose = (...pairs: [string, string][]) => ({ classFeatureChoices: pairs.map(([featureName, choice]) => ({ featureName, choice })) });

describe('options of a class feature', () => {
  const feature = (name: string) => TESTER.features.find(f => f.name === name)!;
  const names = (name: string, chosen: Record<string, string> = {}) => optionsFor(feature(name), chosen).map(o => o.name);

  it('respects the minimum level and the choice it depends on', () => {
    expect(names('Via')).toEqual(['Lama', 'Velo', 'Eco']);
    expect(names('Terza via')).toContain('Apice');
    expect(names('Dono', { Via: 'Velo' })).toEqual(['Nebbia']);
    expect(names('Dono')).toEqual([]);
  });

  it('what was picked is taken, unless repeatable', () => {
    expect([...takenOptions(choose(['Via', 'Velo'], ['Seconda via', 'Eco']), 'tester')]).toEqual(['Velo']);
  });

  it('also for the base classes', () => {
    expect([...takenOptions(choose(['Talento Ladro (1)', 'Finzione']), 'rogue')]).toEqual(['Finzione']);
  });

  it('are shown with their explanation, the taken ones not selectable', () => {
    mount(<ClassFeatureOptions slots={[feature('Seconda via')]} choices={{}} onChoose={() => {}} taken={new Set(['Lama'])} earlier={choicesByFeature(choose(['Via', 'Lama']))} />);
    expect(button('Lama').disabled).toBe(true);
    expect(button('Lama').textContent).toContain('già presa');
    expect(button('Velo').textContent).toContain('Conosce un incantesimo in più.');
  });
});

describe('effects of the chosen options', () => {
  it('BAB and class skills follow the choice, and go back with it', () => {
    const skills = [{ skillId: 'stealth', ranks: 1, misc: 0 }];
    const plain = deriveStats(char('tester', 4, { skills }));
    const blade = deriveStats(char('tester', 4, { skills, ...choose(['Via', 'Lama']) }));
    expect([plain.bab, blade.bab]).toEqual([2, 4]);
    expect(blade.skills.stealth.total - plain.skills.stealth.total).toBe(3);
  });

  it('granted spells appear among the known ones from their level, and cannot be removed', () => {
    const open = (level: number) => {
      const c = char('tester', level, choose(['Via', 'Velo']));
      useCharacterStore.setState({ characters: [c], activeId: 'c1' });
      mount(<SpellsPanel char={c} />);
      click(button('Libro'));
    };
    open(2);
    expect(host.textContent).not.toContain(bonusSpell.name);
    act(() => root!.unmount());
    open(3);
    expect(host.textContent).toContain(bonusSpell.name);
    expect(host.textContent).toContain('concesso');
    expect(host.querySelector('[title="Rimuovi dal libro"]')).toBeNull();
  });
});

describe('book of a new class', () => {
  const open = (classId: string, onChange = vi.fn()) => {
    mount(<Step6_Spells classId={classId} abilityScores={{ str: 10, dex: 10, con: 10, int: 14, wis: 10, cha: 10 }} knownSpells={[]} onChange={onChange} onNext={() => {}} onBack={() => {}} />);
    return onChange;
  };

  it('wizard: all cantrips and 3 + INT spells of 1st level', () => {
    const onChange = open('wizard');
    expect(host.textContent).toContain('0 / 5');
    expect(host.textContent).toContain('Trucchetti');
    expect(onChange).toHaveBeenCalled();
  });

  it('a class with its own rules and without cantrips', () => {
    const onChange = open('tester');
    expect(host.textContent).toContain('0 / 4');
    expect(host.textContent).not.toContain('Trucchetti');
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('arcane spell failure', () => {
  const armor = (kind: 'armor' | 'shield', category: string, arcaneFailure: number) => ({
    id: `${kind}-${category}`, name: category, kind, equipped: true, quantity: 1, weight: 1,
    armor: { category, bonus: 1, maxDex: null, checkPenalty: 0, arcaneFailure, metal: false },
  } as unknown as EquipmentItem);
  const risk = (classId: string, level: number, ...equipment: EquipmentItem[]) =>
    deriveStats(char(classId, level, { equipment })).spellFailureRisk;

  it('counts only what goes beyond what the class can wear', () => {
    expect(risk('tester', 1, armor('armor', 'light', 15))).toBe(0);
    expect(risk('tester', 1, armor('armor', 'light', 15), armor('shield', 'shield', 5))).toBe(5);
    expect(risk('tester', 1, armor('armor', 'medium', 25))).toBe(25);
    expect(risk('tester', 7, armor('armor', 'medium', 25))).toBe(0);
  });

  it('bard wears light armor and shield, wizard nothing', () => {
    expect(risk('bard', 1, armor('armor', 'light', 10), armor('shield', 'shield', 5))).toBe(0);
    expect(risk('bard', 1, armor('armor', 'medium', 25))).toBe(25);
    expect(risk('wizard', 1, armor('armor', 'light', 10))).toBe(10);
  });
});

describe('classes that exclude each other', () => {
  it('level-up does not offer the other one and says why', () => {
    const c = char('rogue', 1);
    useCharacterStore.setState({ characters: [c], activeId: 'c1' });
    mount(<LevelUpWizard char={c} onClose={() => {}} />);
    click([...host.querySelectorAll('.feat-section-toggle')].find(b => b.textContent!.includes('Avanzate'))!);
    const card = [...host.querySelectorAll<HTMLButtonElement>('.class-card')].find(b => b.textContent!.startsWith('Collaudatore'))!;
    expect(card.disabled).toBe(true);
    expect(card.textContent).toContain('Collaudatore e Ladro non si possono avere insieme.');
  });
});

describe('advanced and alternative classes without extra pages', () => {
  const ADDED = ['cavalier', 'summoner', 'antipaladin', 'ninja', 'samurai'];
  const cls = (id: string) => CLASSES.find(c => c.id === id) as ClassDefinition;

  it('have 20 levels, a category, a lore and real skills and spell lists', () => {
    const skillIds = SKILLS.map(s => s.id);
    ADDED.forEach(id => {
      const c = cls(id);
      expect(['advanced', 'alternative'], id).toContain(c.category);
      expect(c.lore?.intro, id).toBeTruthy();
      expect(Math.max(...c.features.map(f => f.level)), id).toBeGreaterThanOrEqual(19);
      [...c.classSkills, ...c.features.flatMap(f => (f.options ?? []).flatMap(o => o.classSkills ?? []))]
        .forEach(s => expect(skillIds, `${id}: ${s}`).toContain(s));
      c.features.filter(f => f.options).forEach(f => {
        expect(f.choices, `${id}: ${f.name}`).toEqual(f.options!.map(o => o.name));
        f.options!.forEach(o => expect(o.description, `${id}: ${o.name}`).toBeTruthy());
      });
    });
  });

  it('cavalier and samurai: full BAB, and the order adds class skills', () => {
    const order = cls('cavalier').features.find(f => f.name === 'Ordine')!;
    const drago = order.options!.find(o => o.name === 'Ordine del Drago')!;
    const samurai = cls('samurai').features.find(f => f.name === 'Ordine')!;
    expect(samurai.options).toEqual(expect.arrayContaining(order.options!));
    const skills = [{ skillId: 'perception', ranks: 1, misc: 0 }];
    const without = deriveStats(char('cavalier', 5, { skills }));
    const withOrder = deriveStats(char('cavalier', 5, { skills, ...choose(['Ordine', drago.name]) }));
    expect(without.bab).toBe(5);
    expect(withOrder.skills.perception.total - without.skills.perception.total).toBe(3);
  });

  it('creation asks the order and the eidolon form', () => {
    expect(classChoiceFeatures('cavalier').map(f => f.name)).toContain('Ordine');
    expect(classChoiceFeatures('summoner')).toHaveLength(1);
    expect(classChoiceFeatures('antipaladin')).toEqual([]);
    expect(classChoiceFeatures('ninja')).toEqual([]);
  });

  it('antipaladin cruelties and ninja master tricks respect the level', () => {
    const offered = (id: string, level: number) =>
      optionsFor(cls(id).features.find(f => f.level === level && f.options)!, {}).length;
    expect(offered('antipaladin', 3)).toBeLessThan(offered('antipaladin', 12));
    expect(offered('ninja', 2)).toBeLessThan(offered('ninja', 10));
  });

  it('spell tables of antipaladin and summoner', () => {
    expect(computeSpellSlots(resolveSpellcasting(cls('antipaladin'))!, 3, 14)).toEqual([]);
    const summoner = resolveSpellcasting(cls('summoner'))!;
    expect(spellsKnownAtLevel(summoner, 1)).toMatchObject({ 0: 4, 1: 2 });
    expect(classSpellList(summoner, spells).length).toBeGreaterThan(50);
    expect(classSpellList(resolveSpellcasting(cls('antipaladin'))!, spells).length).toBeGreaterThan(20);
  });

  it('are recognised in feat prerequisites', () => {
    const req = (prerequisites: string) => checkPrerequisites({ prerequisites } as FeatDefinition, char('cavalier', 5), []).met;
    expect([req('Cavaliere di 4° livello'), req('Cavaliere di 6° livello')]).toEqual([true, false]);
  });
});

describe('every built-in class', () => {
  const NEW = ['alchemist', 'antipaladin', 'cavalier', 'gunslinger', 'inquisitor', 'magus', 'ninja', 'oracle', 'samurai', 'shifter', 'summoner', 'vigilante', 'witch'];

  it('there are 24, with a category, a lore, features up to the last levels and spell lists with spells', () => {
    const spellIds = new Set(spells.map(s => s.id));
    const real = CLASSES.filter(c => c !== TESTER);
    expect(real).toHaveLength(24);
    expect(real.filter(c => c.category !== 'base').map(c => c.id).sort()).toEqual(NEW);
    real.forEach(c => {
      expect(c.lore?.intro, c.id).toBeTruthy();
      expect(Math.max(...c.features.map(f => f.level)), c.id).toBeGreaterThanOrEqual(19);
      const sc = resolveSpellcasting(c);
      if (sc) expect(classSpellList(sc, spells).length, c.id).toBeGreaterThan(20);
      c.features.flatMap(f => [...(f.options ?? []), ...Object.values(f.optionsBy ?? {}).flat()])
        .flatMap(o => o.grantedSpells ?? [])
        .forEach(g => expect(spellIds.has(g.id), `${c.id}: ${g.id}`).toBe(true));
    });
  });
});

describe('advanced classes with their own pages', () => {
  const ADDED = ['alchemist', 'witch', 'inquisitor', 'magus', 'shifter', 'oracle', 'gunslinger'];
  const cls = (id: string) => CLASSES.find(c => c.id === id) as ClassDefinition;
  const casting = (id: string) => resolveSpellcasting(cls(id))!;
  const feature = (id: string, name: string) => cls(id).features.find(f => f.name === name)!;
  const spellIds = new Set(spells.map(s => s.id));

  it('have lore, real skills, explained options and granted spells of the catalogue', () => {
    const skillIds = SKILLS.map(s => s.id);
    ADDED.forEach(id => {
      const c = cls(id);
      expect(c.category, id).toBe('advanced');
      expect(c.lore?.intro, id).toBeTruthy();
      c.classSkills.forEach(s => expect(skillIds, `${id}: ${s}`).toContain(s));
      c.features.flatMap(f => [...(f.options ?? []), ...Object.values(f.optionsBy ?? {}).flat()]).forEach(o => {
        expect(o.description, `${id}: ${o.name}`).toBeTruthy();
        o.classSkills?.forEach(s => expect(skillIds, `${id}: ${o.name} ${s}`).toContain(s));
        o.grantedSpells?.forEach(g => expect(spellIds.has(g.id), `${id}: ${o.name} ${g.id}`).toBe(true));
      });
    });
  });

  it('alchemist: no cantrips, 2 + INT formulas, 1 per level, extracts never fail', () => {
    const sc = casting('alchemist');
    expect(computeSpellSlots(sc, 1, 14).map(s => s.level)).toEqual([1]);
    expect(sc.spellbook).toEqual({ startingFirstLevel: 2, perLevelUp: 1, cantrips: false });
    const tower = { id: 't', name: 'Torre', kind: 'shield', equipped: true, quantity: 1, weight: 1, armor: { category: 'tower', bonus: 4, maxDex: 2, checkPenalty: -10, arcaneFailure: 50, metal: false } } as unknown as EquipmentItem;
    expect(deriveStats(char('alchemist', 1, { equipment: [tower] })).spellFailureRisk).toBe(0);
  });

  it('magus: its own slots, light armor at first and medium from 7th', () => {
    expect(computeSpellSlots(casting('magus'), 1, 10).map(s => [s.level, s.base])).toEqual([[0, 3], [1, 1]]);
    expect(deriveStats(char('magus', 6)).proficiencies.armor.has('medium')).toBe(false);
    expect(deriveStats(char('magus', 7)).proficiencies.armor.has('medium')).toBe(true);
  });

  it('witch: the patron grants spells from the 2nd level', () => {
    const patron = feature('witch', 'Patrono').options![0];
    const at = (level: number) => grantedSpells(char('witch', level, choose(['Patrono', patron.name])), 'witch');
    expect(at(1)).toEqual([]);
    expect(at(2).map(s => s.spellLevel)).toContain(1);
    expect(at(18).length).toBeGreaterThanOrEqual(9);
  });

  it('oracle: revelations follow the mystery, and mystery and cure grant spells', () => {
    const first = feature('oracle', 'Rivelazione (1)');
    const [a, b] = Object.keys(first.optionsBy!);
    const revelation = optionsFor(first, { Mistero: a })[0].name;
    expect(missingChoice([first], { [first.name]: revelation }, { Mistero: a })).toBeNull();
    expect(missingChoice([first], { [first.name]: revelation }, { Mistero: b })).not.toBeNull();
    const granted = (level: number) => grantedSpells(char('oracle', level, choose(['Mistero', a], ['Cura o Infliggi', 'Cura'])), 'oracle');
    expect(granted(1).map(s => s.spellLevel)).toEqual([1]);
    expect(granted(4).map(s => s.spellLevel).sort()).toEqual([1, 1, 2, 2]);
  });

  it('oracle: creation waits for mystery, curse, cure or inflict and a revelation', () => {
    const [mystery] = Object.keys(feature('oracle', 'Rivelazione (1)').optionsBy!);
    const onSelect = vi.fn();
    mount(<MemoryRouter><Step2_Class selectedClassId="oracle" classChoices={{}} onSelect={onSelect} onNext={() => {}} onBack={() => {}} /></MemoryRouter>);
    const pick = (group: string, name?: string) => click([...host.querySelectorAll<HTMLButtonElement>(`[role="group"][aria-label="${group}"] button`)]
      .find(b => !name || b.firstElementChild!.textContent === name)!);
    expect(host.textContent).toContain('Scegli prima: Mistero.');
    pick('Mistero', mystery);
    pick('Maledizione');
    pick('Cura o Infliggi');
    expect(button('Avanti').disabled).toBe(true);
    pick('Rivelazione (1)');
    expect(button('Avanti').disabled).toBe(false);
  });

  it('vigilante: the avenger has full BAB, and talents follow the specialization', () => {
    expect(classChoiceFeatures('vigilante').map(f => f.name)).toContain('Specializzazione');
    expect(deriveStats(char('vigilante', 4)).bab).toBe(3);
    expect(deriveStats(char('vigilante', 4, choose(['Specializzazione', 'Persecutore']))).bab).toBe(3);
    expect(deriveStats(char('vigilante', 4, choose(['Specializzazione', 'Vendicatore']))).bab).toBe(4);
    const talent = cls('vigilante').features.find(f => f.name === 'Dote da Vigilante (1)')!;
    const offered = (spec: string) => optionsFor(talent, { Specializzazione: spec }).map(o => o.name);
    expect(offered('Vendicatore')).not.toEqual(offered('Persecutore'));
    expect(offered('Vendicatore').length).toBeGreaterThan(10);
  });

  it('inquisitor: a domain or an inquisition, without domain class skills', () => {
    const options = feature('inquisitor', 'Dominio o Inquisizione').options!;
    expect(options.map(o => o.name)).toEqual(expect.arrayContaining(['Fuoco', 'Inganno']));
    expect(options.some(o => o.name.startsWith('Inquisizione'))).toBe(true);
    expect(options.every(o => !o.classSkills)).toBe(true);
    expect(classChoiceFeatures('inquisitor').map(f => f.name)).toEqual(['Dominio o Inquisizione']);
  });

  it('shifter: full BAB and aspects', () => {
    expect(deriveStats(char('shifter', 6)).bab).toBe(6);
    expect(cls('shifter').features.filter(f => f.name.startsWith('Aspetto (')).map(f => f.level)).toEqual([1, 5, 10, 15, 20]);
  });

  it('gunslinger: proficient with the three firearms of the catalogue', () => {
    const profs = deriveStats(char('gunslinger', 1)).proficiencies;
    ['pistola', 'moschetto', 'trombone'].forEach(id => {
      expect(itemsJson.items.find(i => i.id === id)?.weapon?.group, id).toBe('exotic');
      expect(profs.weapons.has(id), id).toBe(true);
    });
  });
});
