// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import spellsJson from '../../public/data/spells.json';
import itemsJson from '../../public/data/items.json';
import featsJson from '../../public/data/feats.json';

vi.mock('../lib/firebase', () => ({ auth: { currentUser: null }, db: {} }));
vi.mock('../lib/firestoreSync', () => ({ saveCharacter: vi.fn(), deleteCharacterDoc: vi.fn(), loadCharacters: vi.fn() }));

import type { Character } from '../types';
import { DOMAINS } from '../data/domains';
import { DEITIES } from '../data/deities';
import { SKILLS } from '../data/skills';
import { characterClassSkills, domainFeatIds, domainsFor, getDomain, ownedFeats } from '../utils/domains';
import { buildCharacterDraft, type CharacterDraftInput } from '../utils/characterDraft';
import { CharacterWizard } from '../pages/CharacterWizard';
import { Step7_Details } from '../components/wizard/Step7_Details';
import { LevelUpWizard } from '../components/levelup/LevelUpWizard';
import { FeaturesPanel } from '../components/sheet/FeaturesPanel';
import { SpellsPanel } from '../components/sheet/SpellsPanel';
import { DomainSlot } from '../components/sheet/DomainSlot';
import { useCharacterStore } from '../store/characterStore';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const cleric = (domains: string[], level = 1, extra: Partial<Character> = {}) => ({
  id: 'c1', name: 'Kyra', race: 'human', racialAbilityBonus: {}, alignment: 'NG',
  baseAbilityScores: { str: 12, dex: 10, con: 12, int: 10, wis: 16, cha: 12 }, abilityIncreases: [],
  classes: [{ classId: 'cleric', level, favoredClassBonus: [] }], totalLevel: level,
  hitPointsRolled: [8], currentHp: 8, tempHp: 0, nonLethalDamage: 0, skills: [], feats: [], traits: [],
  knownSpells: [], preparedSpells: [], spellSlots: [], weaponAttacks: [], equipment: [],
  copper: 0, silver: 0, gold: 0, platinum: 0, experience: 0, notes: '',
  classFeatureChoices: domains.map((choice, i) => ({ featureName: `Dominio (${i + 1}°)`, choice })),
  ...extra,
} as unknown as Character);

const input: CharacterDraftInput = {
  raceId: 'human', racialBonus: {}, classId: 'cleric',
  abilityScores: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  skillRanks: {}, feats: [], bonusFeats: [], classChoices: {}, knownSpells: [], details: {},
};

describe('deity and domain data', () => {
  const spellIds = new Set(spellsJson.spells.map(s => s.id));
  const featIds = new Set(featsJson.feats.map(f => f.id));
  const weaponIds = new Set(itemsJson.items.filter(i => i.kind === 'weapon').map(i => i.id));

  it('35 domains, each with powers and nine spells that exist in the catalogue', () => {
    expect(DOMAINS).toHaveLength(35);
    const unresolved: string[] = [];
    DOMAINS.forEach(d => {
      expect(d.powers.length, d.name).toBeGreaterThanOrEqual(2);
      expect(d.spells, d.name).toHaveLength(9);
      d.spells.forEach(s => (s.id ? expect(spellIds.has(s.id), s.name).toBe(true) : unresolved.push(s.name)));
      d.classSkills?.forEach(id => expect(SKILLS.map(s => s.id)).toContain(id));
      d.bonusFeats?.forEach(f => expect(featIds.has(f.featId), f.featId).toBe(true));
    });
    expect(unresolved).toEqual([]);
  });

  it('40 deities with domains of the list and weapons of the catalogue', () => {
    expect(DEITIES).toHaveLength(40);
    DEITIES.forEach(d => {
      expect(d.domains, d.name).toHaveLength(5);
      d.domains.forEach(name => expect(getDomain(name), `${d.name}: ${name}`).toBeDefined());
      if (d.favoredWeaponId) expect(weaponIds.has(d.favoredWeaponId), d.name).toBe(true);
    });
    expect(DEITIES.filter(d => !d.favoredWeaponId).map(d => d.name)).toEqual(['Asmodeus', 'Selkis']);
  });

  it('a listed deity filters the domains; none or another offers all of them', () => {
    expect(domainsFor('Sarenrae').map(d => d.name)).toEqual(['Bene', 'Fuoco', 'Gloria', 'Guarigione', 'Sole']);
    expect(domainsFor(undefined)).toHaveLength(35);
    expect(domainsFor('Nonno Rospo')).toHaveLength(35);
  });

  it('old names are read as the new ones', () => {
    expect(getDomain('Animali')!.name).toBe('Animale');
    expect(getDomain('Nobile')!.name).toBe('Nobiltà');
    expect(getDomain('Nebbia')).toBeUndefined();
  });

  it('the favored weapon of the deity is set, when the catalogue has it', () => {
    expect(buildCharacterDraft({ ...input, details: { deity: 'Sarenrae' } })).toMatchObject({ deity: 'Sarenrae', deityWeaponId: 'scimitarra' });
    expect(buildCharacterDraft({ ...input, details: { deity: 'Asmodeus' } })).not.toHaveProperty('deityWeaponId');
    expect(buildCharacterDraft({ ...input, classId: 'fighter', details: { deity: 'Sarenrae' } })).not.toHaveProperty('deityWeaponId');
  });

  it('class skills and bonus feats of the domains follow the choices and the level', () => {
    expect(characterClassSkills(cleric(['Inganno', 'Fuoco'])).has('stealth')).toBe(true);
    expect(characterClassSkills(cleric(['Fuoco', 'Sole'])).has('stealth')).toBe(false);
    expect(ownedFeats(cleric(['Rune', 'Fuoco'], 1, { feats: ['x'] }))).toEqual(['x', 'scrivere_pergamene']);
    expect(domainFeatIds(cleric(['Nobiltà', 'Fuoco'], 7))).toEqual([]);
    expect(domainFeatIds(cleric(['Nobile', 'Fuoco'], 8))).toEqual(['autorita']);
  });
});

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
const change = (el: HTMLInputElement | HTMLSelectElement, value: string) => act(() => {
  const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value')!.set!.call(el, value);
  el.dispatchEvent(new Event(el instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }));
});
const title = () => host.querySelector('.pf-header p')!.textContent;
const reason = () => host.querySelector('.step-blocked')?.textContent?.replace('ℹ ', '') ?? null;
const deitySelect = () => host.querySelector<HTMLSelectElement>('#deity-select')!;
const offered = () => [...host.querySelectorAll('.domain-pick')].map(b => b.textContent);
const domain = (name: string) => [...host.querySelectorAll('.domain-pick')].find(b => b.textContent === name)!;
const picked = () => [...host.querySelectorAll('.domain-pick[aria-pressed="true"]')].map(b => b.textContent);
const wizard = () => mount(<MemoryRouter><CharacterWizard /></MemoryRouter>);
const chooseClass = (name: string) => {
  click(button('Umano'));
  // The human picks which ability gets the bonus
  if (button('Avanti').disabled) click(button('FOR'));
  click(button('Avanti'));
  click([...host.querySelectorAll('.class-card')].find(c => c.querySelector('.class-card-name')!.textContent === name)!);
  click(button('Avanti'));
};

describe('step «Scelte di classe» in creation', () => {
  it('is not there for a class without it', () => {
    wizard();
    chooseClass('Ladro');
    expect(title()).not.toBe('Scelte di classe');
    expect(host.textContent).not.toContain('Scelte di classe');
  });

  it('cleric: deity filters the domains, details do not select, changing deity clears', () => {
    wizard();
    chooseClass('Chierico');
    expect(title()).toBe('Scelte di classe');
    expect(offered()).toHaveLength(35);
    change(deitySelect(), 'sarenrae');
    expect(offered()).toEqual(['Bene', 'Fuoco', 'Gloria', 'Guarigione', 'Sole']);

    click(host.querySelector('[aria-label="Dettagli: Fuoco"]')!);
    expect(host.querySelector('.domain-details')!.textContent).toContain('Dardo di Fuoco');
    expect(host.querySelectorAll('.domain-details li')).toHaveLength(9);
    expect(picked()).toEqual([]);

    click(domain('Fuoco'));
    expect(reason()).toBe('Scegli ancora 1 dominio.');
    click(domain('Sole'));
    expect(reason()).toBeNull();
    change(deitySelect(), 'torag');
    expect(picked()).toEqual([]);
    expect(button('Avanti').disabled).toBe(true);
  });

  it('keeps the choices going back and forth, and asks the name of another deity', () => {
    wizard();
    chooseClass('Chierico');
    change(deitySelect(), 'other');
    expect(reason()).toBe('Scrivi il nome della divinità.');
    change(host.querySelector<HTMLInputElement>('[aria-label="Nome della divinità"]')!, 'Nonno Rospo');
    click(domain('Acqua'));
    click(domain('Terra'));
    click(button('Avanti'));
    expect(title()).not.toBe('Scelte di classe');
    click(button('← Indietro'));
    expect(picked()).toEqual(['Acqua', 'Terra']);
    expect(deitySelect().value).toBe('other');
  });
});

describe('deity in the last step', () => {
  it('is filled in and read-only when it was chosen with the domains', () => {
    mount(<Step7_Details raceId="human" details={{ deity: 'Iomedae' }} deityChosen onChange={() => {}} onFinish={() => {}} onBack={() => {}} />);
    const field = host.querySelector<HTMLInputElement>('input[aria-label="Divinità"]')!;
    expect([field.value, field.readOnly]).toEqual(['Iomedae', true]);
  });
});

describe('first cleric level at level-up', () => {
  it('asks deity and domains, and saves them with the favored weapon', () => {
    const char = cleric([], 1, { classes: [{ classId: 'fighter', level: 1, favoredClassBonus: [] }] });
    useCharacterStore.setState({ characters: [char], activeId: 'c1' });
    mount(<LevelUpWizard char={char} onClose={() => {}} />);
    click(host.querySelectorAll('.feat-section-toggle')[0]);
    click([...host.querySelectorAll('.class-card')].find(b => b.textContent!.startsWith('Chierico'))!);
    click(button('Avanti'));
    expect(host.textContent).toContain('Scelte di classe');
    change(deitySelect(), 'sarenrae');
    click(domain('Fuoco'));
    click(domain('Sole'));
    click(button('Avanti'));
    click(button('Massimo'));
    click(button('Avanti'));
    const plus = () => buttons().find(b => b.textContent === '+' && !b.disabled);
    while (button('Avanti').disabled && plus()) click(plus()!);
    click(button('Avanti'));
    click(buttons().filter(b => !b.disabled).pop()!);
    expect(useCharacterStore.getState().characters[0]).toMatchObject({
      deity: 'Sarenrae', deityWeaponId: 'scimitarra',
      classFeatureChoices: [{ featureName: 'Dominio (1°)', choice: 'Fuoco' }, { featureName: 'Dominio (2°)', choice: 'Sole' }],
    });
  });
});

/** Renders the panel again with what the store holds, as the sheet does. */
function Live({ panel: Panel }: { panel: React.ComponentType<{ char: Character }> }) {
  const char = useCharacterStore(s => s.characters[0]);
  return <Panel char={char} />;
}
const open = (char: Character, panel: React.ComponentType<{ char: Character }>) => {
  useCharacterStore.setState({ characters: [char], activeId: char.id });
  mount(<Live panel={panel} />);
};
const saved = () => useCharacterStore.getState().characters[0];

describe('domains in the sheet', () => {
  it('shows only the powers already gained', () => {
    open(cleric(['Fuoco', 'Sole']), FeaturesPanel);
    expect(host.textContent).toContain('Domini: Fuoco, Sole');
    expect(host.textContent).toContain('Dardo di Fuoco');
    expect(host.textContent).not.toContain('Resistenza al Fuoco');
    expect(host.textContent).not.toContain('Scelte:');
  });

  it('an unknown domain is reported and can be replaced', () => {
    open(cleric(['Nebbia', 'Sole']), FeaturesPanel);
    expect(host.querySelector('[role="alert"]')!.textContent).toContain('«Nebbia»');
    const select = host.querySelector<HTMLSelectElement>('[aria-label="Sostituisci il dominio Nebbia"]')!;
    expect([...select.options].map(o => o.value)).not.toContain('Sole');
    change(select, 'Acqua');
    expect(saved().classFeatureChoices![0]).toEqual({ featureName: 'Dominio (1°)', choice: 'Acqua' });
    expect(host.querySelector('[role="alert"]')).toBeNull();
  });

  it('one domain slot per spell level, apart from the other slots and none for orisons', () => {
    open(cleric(['Fuoco', 'Sole']), SpellsPanel);
    const slots = () => host.querySelectorAll('.domain-slot');
    expect(slots()).toHaveLength(1);
    expect([...slots()[0].querySelectorAll('button')].map(b => b.textContent)).toEqual(['Prepara Mani Brucianti', 'Prepara Contrastare Elementi']);
    click(button('Prepara Mani Brucianti'));
    expect(saved().preparedSpells).toMatchObject([{ spellLevel: 1, domain: true, used: false }]);
    click(host.querySelector('.domain-slot-spell')!);
    expect(saved().preparedSpells[0].used).toBe(true);
    expect(saved().spellSlots).toEqual([]);
    click(button('♻ Recupera slot'));
    expect(saved().preparedSpells[0].used).toBe(false);
    click(host.querySelector('.domain-slot-remove')!);
    expect(saved().preparedSpells).toEqual([]);
  });

  it('a domain spell the catalogue does not have is prepared by its name', () => {
    useCharacterStore.setState({ characters: [cleric(['Fuoco', 'Sole'])] });
    const options = [{ name: 'Incantesimo Ignoto', domain: 'Sole' }];
    const Slot = () => {
      const prepared = useCharacterStore(s => s.characters[0].preparedSpells[0]);
      return <DomainSlot charId="c1" classId="cleric" spellLevel={1} options={options} prepared={prepared} />;
    };
    mount(<Slot />);
    click(button('Prepara Incantesimo Ignoto'));
    expect(saved().preparedSpells[0].spellId).toBe('domain:Incantesimo Ignoto');
    expect(host.querySelector('.domain-slot-spell')!.textContent).toBe('Incantesimo Ignoto');
  });
});
