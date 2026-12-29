/**
 * Concentration check DCs, with the names and order of the manual. A row with `base` depends only on the
 * spell level; a row with `formula` needs a value that the sheet does not know.
 */
export interface ConcentrationDC {
  id: string;
  label: string;
  base?: number;
  /** Times the spell level counts (default 1). */
  multiplier?: number;
  formula?: (spellLevel: number) => string;
}

export const INJURY_ID = 'injury';
const INJURY_BASE = 10;

export const CONCENTRATION_DCS: ConcentrationDC[] = [
  { id: 'defensive', label: 'Lanciare sulla difensiva', base: 15, multiplier: 2 },
  { id: INJURY_ID, label: 'Ferimento', formula: l => `10 + danni subiti + ${l}` },
  { id: 'continuous_damage', label: 'Danni continuati', formula: l => `10 + ½ danni subiti + ${l}` },
  { id: 'distracting_spell', label: 'Distratto da un incantesimo', formula: l => `CD dell'incantesimo che non danneggia + ${l}` },
  { id: 'grappled', label: 'In Lotta o Immobilizzato', formula: l => `10 + BMC dell'aggressore + ${l}` },
  { id: 'vigorous_motion', label: 'Movimento vigoroso', base: 10 },
  { id: 'violent_motion', label: 'Movimento violento', base: 15 },
  { id: 'extreme_motion', label: 'Movimento estremamente violento', base: 20 },
  { id: 'wind_rain', label: 'Vento con pioggia o nevischio', base: 5 },
  { id: 'wind_hail', label: 'Vento con grandine e detriti', base: 10 },
  { id: 'spell_weather', label: 'Disturbato da un incantesimo', formula: () => 'Vedi incantesimo' },
  { id: 'entangled', label: 'Intralciato', base: 15 },
];

/** DC of a row for a spell level: a number when it can be computed, otherwise the formula to apply. */
export function concentrationDC(row: ConcentrationDC, spellLevel: number, damage = 0): number | string {
  if (row.id === INJURY_ID && damage > 0) return INJURY_BASE + damage + spellLevel;
  if (row.base !== undefined) return row.base + (row.multiplier ?? 1) * spellLevel;
  return row.formula!(spellLevel);
}
