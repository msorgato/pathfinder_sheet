import type { FeatDefinition, FeatType } from '../types';

/** Feat types in Italian, as named by the reference database. */
export const FEAT_TYPE_LABELS: Record<FeatType, string> = {
  Combat: 'Combattimento',
  General: 'Generali',
  Metamagic: 'Metamagia',
  'Item Creation': 'Creazione Oggetto',
  Teamwork: 'Squadra',
  Style: 'Stile',
  Critical: 'Critico',
  Grit: 'Grinta',
  Panache: 'Eleganza',
  Gaze: 'Occhiata',
  Channeling: 'Incanalare Energia',
  Heroic: 'Eroici',
  Alignment: 'Allineamento',
  Monster: 'Mostruosi',
  Mythic: 'Mitici',
  Story: 'Trama',
};

export const FEAT_TYPES = Object.keys(FEAT_TYPE_LABELS) as FeatType[];

/** "Combattimento, Stile"; an unknown type (old custom data) is shown as it is. */
export function featTypeLabel(feat: Pick<FeatDefinition, 'type' | 'subtype'>): string {
  return [feat.type, feat.subtype].filter((t): t is FeatType => !!t).map(t => FEAT_TYPE_LABELS[t] ?? t).join(', ');
}
