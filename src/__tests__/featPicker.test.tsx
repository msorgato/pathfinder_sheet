// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { Character, FeatDefinition } from '../types';
import { FeatPicker } from '../components/feats/FeatPicker';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const feat = (name: string, over: Partial<FeatDefinition> = {}): FeatDefinition =>
  ({ id: name, name, description: '', benefit: `Beneficio di ${name}`, type: 'General', ...over });

const hero = (feats: string[] = []): Character => ({
  id: 'c', name: 'T', race: 'human', alignment: 'NG',
  baseAbilityScores: { str: 12, dex: 14, con: 12, int: 10, wis: 10, cha: 10 }, abilityIncreases: [],
  classes: [{ classId: 'fighter', level: 1, favoredClassBonus: [] }], totalLevel: 1,
  skills: [], feats,
} as unknown as Character);

const catalog = [
  feat('Schivare', { type: 'Combat' }),
  feat('Mobilità', { type: 'Combat', prerequisites: 'Schivare' }),
  feat('Affondo', { type: 'Combat', prerequisites: 'Forza 15' }),
  feat('Allerta'),
  feat('Furia Migliorata', { prerequisites: 'privilegio di classe Ira' }),
  feat('Incantesimi Estesi', { type: 'Metamagic' }),
];

let root: Root | undefined;
let host: HTMLElement;
let chosen: string[] = [];

interface Options { feats?: FeatDefinition[]; max?: number; replaceWhenFull?: boolean; owned?: string[]; initial?: string[] }

function Harness({ feats = catalog, max = 2, replaceWhenFull, owned = [], initial = [] }: Options) {
  const [selected, setSelected] = useState(initial);
  const [char] = useState(() => hero(owned));
  return (
    <FeatPicker
      feats={feats} allFeats={catalog.concat(feats)} char={char} selected={selected} max={max}
      replaceWhenFull={replaceWhenFull}
      onChange={next => { chosen = next; setSelected(next); }}
    />
  );
}

function mount(options: Options = {}) {
  chosen = options.initial ?? [];
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  act(() => root!.render(<Harness {...options} />));
}
afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  document.body.innerHTML = '';
});

const click = (el: Element) => act(() => { (el as HTMLElement).click(); });
const headers = () => [...host.querySelectorAll<HTMLButtonElement>('.feat-section-toggle')];
const header = (name: string) => headers().find(h => h.querySelector('.feat-section-name')!.textContent === name)!;
const sectionNames = () => headers().map(h => h.querySelector('.feat-section-name')!.textContent);
const openSections = () => headers().filter(h => h.getAttribute('aria-expanded') === 'true')
  .map(h => h.querySelector('.feat-section-name')!.textContent);
const cards = () => [...host.querySelectorAll<HTMLElement>('.feat-card')];
const cardNames = () => cards().map(c => c.querySelector('.feat-card-name')!.textContent);
const card = (name: string) => cards().find(c => c.querySelector('.feat-card-name')!.textContent === name)!;
const selectedArea = () => host.querySelector('.feat-selected');

function search(value: string) {
  const input = host.querySelector<HTMLInputElement>('input[type="search"]')!;
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
const filterAvailable = () => click(host.querySelector('input[type="checkbox"]')!);

describe('sections', () => {
  it('are closed at first and open independently', () => {
    mount();
    expect(sectionNames()).toEqual(['Combattimento', 'Generali', 'Metamagia']);
    expect(openSections()).toEqual([]);
    expect(cards()).toHaveLength(0);
    click(header('Metamagia'));
    expect(openSections()).toEqual(['Metamagia']);
    click(header('Generali'));
    expect(openSections()).toEqual(['Generali', 'Metamagia']);
    click(header('Metamagia'));
    expect(openSections()).toEqual(['Generali']);
  });

  it('show how many feats can be chosen out of all', () => {
    mount();
    expect(header('Combattimento').textContent).toContain('1 disponibili su 3');
  });

  it('a single section is open at first', () => {
    mount({ feats: [feat('Incantesimi Estesi', { type: 'Metamagic' })] });
    expect(openSections()).toEqual(['Metamagia']);
  });

  it('show 50 feats at first and then more', () => {
    mount({ feats: Array.from({ length: 120 }, (_, i) => feat(`Talento ${String(i).padStart(3, '0')}`)) });
    expect(cards()).toHaveLength(50);
    const more = () => host.querySelector('.feat-more')!;
    expect(more().textContent).toBe('Mostra altri (70 rimasti)');
    click(more());
    expect(cards()).toHaveLength(100);
    click(more());
    expect(cards()).toHaveLength(120);
    expect(more()).toBeNull();
  });

  it('do not list owned feats', () => {
    mount({ owned: ['Schivare'] });
    click(header('Combattimento'));
    expect(cardNames()).toEqual(['Mobilità', 'Affondo']);
  });
});

describe('search and filter', () => {
  it('opens the sections with matches, hides the others and then restores them', () => {
    mount();
    click(header('Metamagia'));
    search('beneficio di a');
    expect(sectionNames()).toEqual(['Combattimento', 'Generali']);
    expect(openSections()).toEqual(['Combattimento', 'Generali']);
    expect(cardNames()).toEqual(['Affondo', 'Allerta']);
    click(header('Generali'));
    expect(openSections()).toEqual(['Combattimento']);
    search('');
    expect(openSections()).toEqual(['Metamagia']);
  });

  it('says when nothing matches', () => {
    mount();
    search('zzz');
    expect(headers()).toHaveLength(0);
    expect(host.querySelector('[role="status"]')!.textContent).toBe('Nessun talento trovato.');
  });

  it('hides unavailable feats and says how many when nothing is left', () => {
    mount();
    filterAvailable();
    click(header('Combattimento'));
    expect(cardNames()).toEqual(['Schivare']);
    search('affondo');
    expect(host.querySelector('[role="status"]')!.textContent).toContain('1 talento non disponibile nascosto');
  });
});

describe('availability', () => {
  it('an unavailable feat says what is missing and cannot be selected', () => {
    mount();
    click(header('Combattimento'));
    const lunge = card('Affondo');
    expect(lunge.tagName).toBe('DIV');
    expect(lunge.textContent).toContain('Non disponibile');
    expect(lunge.textContent).toContain('Manca: Forza 15');
    click(lunge);
    expect(chosen).toEqual([]);
  });

  it('shows no prerequisite line for a placeholder', () => {
    mount({ feats: [feat('Lanciare Oggetti', { prerequisites: '-' })] });
    expect(card('Lanciare Oggetti').textContent).not.toContain('Prerequisiti');
  });

  it('a feat to verify can be selected', () => {
    mount();
    click(header('Generali'));
    expect(card('Furia Migliorata').textContent).toContain('Da verificare: privilegio di classe Ira');
    click(card('Furia Migliorata'));
    expect(chosen).toEqual(['Furia Migliorata']);
  });

  it('a selected feat counts for the others', () => {
    mount();
    click(header('Combattimento'));
    expect(card('Mobilità').tagName).toBe('DIV');
    click(card('Schivare'));
    expect(card('Mobilità').tagName).toBe('BUTTON');
  });
});

describe('selection', () => {
  it('stays visible during a search', () => {
    mount();
    click(header('Combattimento'));
    click(card('Schivare'));
    search('allerta');
    expect(selectedArea()!.textContent).toContain('Schivare');
  });

  it('at the maximum the other feats cannot be selected but keep their state', () => {
    mount({ max: 1, initial: ['Allerta'] });
    click(header('Combattimento'));
    expect((card('Schivare') as HTMLButtonElement).disabled).toBe(true);
    expect(card('Schivare').textContent).not.toContain('Non disponibile');
    expect(card('Affondo').textContent).toContain('Non disponibile');
    click(selectedArea()!.querySelector('button')!);
    expect(chosen).toEqual([]);
    expect((card('Schivare') as HTMLButtonElement).disabled).toBe(false);
  });

  it('can replace the choice, which the candidates cannot rely on', () => {
    mount({ max: 1, replaceWhenFull: true, initial: ['Schivare'] });
    click(header('Combattimento'));
    expect(card('Mobilità').tagName).toBe('DIV');
    expect(selectedArea()!.querySelector('button')).toBeNull();
    click(header('Generali'));
    click(card('Allerta'));
    expect(chosen).toEqual(['Allerta']);
  });

  it('marks a feat whose prerequisite was removed', () => {
    mount({ initial: ['Schivare', 'Mobilità'] });
    expect(selectedArea()!.textContent).not.toContain('Manca');
    click(host.querySelector('button[aria-label="Rimuovi Schivare"]')!);
    expect(selectedArea()!.textContent).toContain('Manca: Schivare');
  });
});
