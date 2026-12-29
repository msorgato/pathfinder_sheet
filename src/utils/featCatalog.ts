import type { Character, FeatDefinition, FeatType } from '../types';
import { checkPrerequisites } from './prerequisiteChecker';
import { ownedFeats } from './domains';

/** Order of the sections in the feat picker. */
export const FEAT_SECTION_ORDER: FeatType[] = [
  'Combat', 'Style', 'Critical', 'Teamwork', 'General', 'Metamagic', 'Item Creation', 'Channeling',
  'Grit', 'Panache', 'Gaze', 'Heroic', 'Alignment', 'Monster', 'Story', 'Mythic',
];

/** The app does not track mythic tiers, so every mythic feat asks to be checked. */
export const MYTHIC_TERM = 'personaggio mitico';

export type FeatStatus = 'available' | 'verify' | 'unavailable';

export interface EvaluatedFeat {
  feat: FeatDefinition;
  status: FeatStatus;
  unmetTerms: string[];
  unverifiedTerms: string[];
  /** Name, original name and benefit, lowercased and without accents. */
  searchText: string;
}

export interface FeatSection {
  type: FeatType;
  feats: EvaluatedFeat[];
  /** Feats of the section that can be chosen, among those matching the search. */
  available: number;
  total: number;
}

export interface FeatGroups {
  sections: FeatSection[];
  /** Matches hidden by the "only available" filter. */
  hidden: number;
}

export const normalizeText = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export const sectionType = (feat: FeatDefinition): FeatType => feat.subtype ?? feat.type;

export function evaluateFeat(feat: FeatDefinition, char: Character, allFeats: FeatDefinition[]): EvaluatedFeat {
  const result = checkPrerequisites(feat, char, allFeats);
  const unverifiedTerms = feat.type === 'Mythic' || feat.subtype === 'Mythic'
    ? [MYTHIC_TERM, ...result.unverifiedTerms.filter(t => t.toLowerCase() !== MYTHIC_TERM)]
    : result.unverifiedTerms;
  return {
    feat,
    status: !result.met ? 'unavailable' : unverifiedTerms.length > 0 ? 'verify' : 'available',
    unmetTerms: result.unmetTerms,
    unverifiedTerms,
    searchText: normalizeText([feat.name, feat.originalName, feat.benefit].filter(Boolean).join('\n')),
  };
}

export function evaluateFeats(feats: FeatDefinition[], char: Character, allFeats: FeatDefinition[] = feats): EvaluatedFeat[] {
  return feats.map(f => evaluateFeat(f, char, allFeats));
}

const collator = new Intl.Collator('it');

export function groupFeats(
  evaluated: EvaluatedFeat[],
  { query = '', onlyAvailable = false }: { query?: string; onlyAvailable?: boolean } = {},
): FeatGroups {
  const q = normalizeText(query.trim());
  const byType = new Map<FeatType, EvaluatedFeat[]>();
  let hidden = 0;
  for (const e of evaluated) {
    if (q && !e.searchText.includes(q)) continue;
    if (onlyAvailable && e.status === 'unavailable') { hidden++; continue; }
    const type = sectionType(e.feat);
    const list = byType.get(type);
    if (list) list.push(e);
    else byType.set(type, [e]);
  }

  // Types outside the known order (old custom data) go last
  const order = [...FEAT_SECTION_ORDER, ...[...byType.keys()].filter(t => !FEAT_SECTION_ORDER.includes(t))];
  const sections = order.flatMap(type => {
    const feats = byType.get(type);
    if (!feats) return [];
    const blocked = (e: EvaluatedFeat) => Number(e.status === 'unavailable');
    feats.sort((a, b) => blocked(a) - blocked(b) || collator.compare(a.feat.name, b.feat.name));
    return [{ type, feats, available: feats.filter(e => !blocked(e)).length, total: feats.length }];
  });
  return { sections, hidden };
}

/**
 * Why each selected feat can no longer be chosen (null if it still can).
 * `char.feats` holds the feats owned apart from this selection.
 */
export function checkSelection(selected: string[], char: Character, allFeats: FeatDefinition[]): (string | null)[] {
  return selected.map((id, i) => {
    const feat = allFeats.find(f => f.id === id);
    if (!feat) return null;
    const owned = [...ownedFeats(char), ...selected.filter((_, j) => j !== i)];
    if (!feat.repeatable && owned.includes(id)) return 'Già scelto';
    const { met, unmetTerms } = checkPrerequisites(feat, { ...char, feats: owned }, allFeats);
    return met ? null : `Manca: ${unmetTerms.join(', ')}`;
  });
}
