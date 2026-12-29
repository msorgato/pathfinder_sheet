import { chosenOptions } from './classOptions';
import type { Character, Deity, Domain } from '../types';
import { DOMAINS } from '../data/domains';
import { DEITIES } from '../data/deities';
import { getClass } from '../data/classes';

/** Names used before the domain list was taken from the rules. */
const OLD_NAMES: Record<string, string> = { Animali: 'Animale', Nobile: 'Nobiltà' };

export const getDomain = (name: string): Domain | undefined =>
  DOMAINS.find(d => d.name === (OLD_NAMES[name] ?? name));

export const findDeity = (name: string | undefined): Deity | undefined => {
  const wanted = name?.trim().toLowerCase();
  return wanted ? DEITIES.find(d => d.name.toLowerCase() === wanted) : undefined;
};

/** Domains offered: those of a listed deity, all of them with no deity or with one not in the list. */
export function domainsFor(deityName: string | undefined): Domain[] {
  const deity = findDeity(deityName);
  return deity ? DOMAINS.filter(d => deity.domains.includes(d.name)) : DOMAINS;
}

export const isDomainFeature = (featureName: string) => featureName.startsWith('Dominio (');

export interface ChosenDomain {
  featureName: string;
  /** Name as saved. */
  saved: string;
  /** Missing when the saved name is not a domain of the rules. */
  domain?: Domain;
}

type Owner = Pick<Character, 'classes' | 'classFeatureChoices'>;

export const clericLevel = (char: Pick<Character, 'classes'>) =>
  char.classes.find(e => e.classId === 'cleric')?.level ?? 0;

export function chosenDomains(char: Owner): ChosenDomain[] {
  if (!clericLevel(char)) return [];
  return (char.classFeatureChoices ?? [])
    .filter(c => isDomainFeature(c.featureName))
    .map(c => ({ featureName: c.featureName, saved: c.choice, domain: getDomain(c.choice) }));
}

/** Class skills of the classes, plus those granted by the domains. */
export function characterClassSkills(char: Owner): Set<string> {
  return new Set([
    ...char.classes.flatMap(e => getClass(e.classId)?.classSkills ?? []),
    ...char.classes.flatMap(e => chosenOptions(char, e.classId).flatMap(o => o.classSkills ?? [])),
    ...chosenDomains(char).flatMap(c => c.domain?.classSkills ?? []),
  ]);
}

/** Feats the domains grant at the current cleric level. Derived, never saved. */
export function domainFeatIds(char: Owner): string[] {
  const level = clericLevel(char);
  return chosenDomains(char).flatMap(c => (c.domain?.bonusFeats ?? []).filter(f => f.level <= level).map(f => f.featId));
}

/** The feats of the character, those granted by the domains included. */
export function ownedFeats(char: Owner & Pick<Character, 'feats'>): string[] {
  const own = char.feats ?? [];
  return [...own, ...domainFeatIds(char).filter(id => !own.includes(id))];
}
