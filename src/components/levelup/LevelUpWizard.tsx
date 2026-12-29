import { useState } from 'react';
import { CLASSES } from '../../data/classes';
import { ClassPicker } from '../classes/ClassPicker';
import { ClassDescription } from '../classes/ClassDescription';
import { DeityDomainChoices } from '../classes/DeityDomainChoices';
import { chosenDomains, findDeity, getDomain, isDomainFeature } from '../../utils/domains';
import { ClassFeatureOptions } from '../classes/ClassFeatureOptions';
import { choiceSlots, collapseGroups, missingChoice } from '../../utils/classChoices';
import { choicesByFeature, chosenOptions, incompatibility, takenOptions } from '../../utils/classOptions';
import { useDataStore } from '../../store/dataStore';
import { SKILLS } from '../../data/skills';
import { useMergedFeats, useMergedSpells } from '../../store/dataStore';
import { getClass } from '../../data/classes';
import { resolveSpellcasting, spellLevelFor } from '../../utils/spellcasting';
import { getRace } from '../../data/races';
import {
  permanentAbilityScores, abilityMod, featLevels, abilityIncreaseLevels, computeSpellSlots, projectLevelUp,
} from '../../utils/calculations';
import { useCharacterStore } from '../../store/characterStore';
import type { Character, AbilityKey, KnownSpell, ClassFeatureChoice, ClassFeature, CustomClassFeature, SpellDefinition } from '../../types';

function isBuiltinFeature(f: ClassFeature | CustomClassFeature): f is ClassFeature {
  return 'choiceType' in f;
}
import { checkSelection } from '../../utils/featCatalog';
import { FeatPicker } from '../feats/FeatPicker';

const ABILITY_LABELS: Record<AbilityKey, string> = {
  str: 'FOR', dex: 'DES', con: 'COS', int: 'INT', wis: 'SAG', cha: 'CAR',
};

const SCHOOL_COLORS: Record<string, string> = {
  Evocation: 'var(--theme-hp-low)', Conjuration: '#60a5fa', Abjuration: '#818cf8',
  Divination: '#c084fc', Enchantment: '#ec4899', Illusion: '#14b8a6',
  Necromancy: '#22c55e', Transmutation: '#f59e0b', Universal: 'var(--theme-text-neutral)',
};

interface Props {
  char: Character;
  onClose: () => void;
}

export function LevelUpWizard({ char, onClose }: Props) {
  const { levelUp } = useCharacterStore();
  const FEATS = useMergedFeats();
  const mergedSpells = useMergedSpells();
  const nextLevel = char.totalLevel + 1;
  const scores = permanentAbilityScores(char);

  const [step, setStep] = useState<'class' | 'classchoices' | 'hp' | 'skills' | 'classfeature' | 'feat' | 'ability' | 'spells' | 'confirm'>('class');
  const [selectedClassId, setSelectedClassId] = useState(char.classes[0]?.classId ?? '');
  const [hpRoll, setHpRoll] = useState<number | null>(null);
  const [useMax, setUseMax] = useState(false);
  const [skillRanksDelta, setSkillRanksDelta] = useState<Record<string, number>>({});
  const [selectedFeat, setSelectedFeat] = useState('');
  const [abilityIncrease, setAbilityIncrease] = useState<AbilityKey | null>(null);
  const [newSpellIds, setNewSpellIds] = useState<string[]>([]);
  const [spellSearch, setSpellSearch] = useState('');
  const [spellFilterLevel, setSpellFilterLevel] = useState<number | 'all'>('all');
  const [classFeatureChoices, setClassFeatureChoices] = useState<Record<string, string>>({});
  const [deity, setDeity] = useState<string | undefined>(char.deity);

  const publishedCustomClasses = useDataStore(s => s.publishedCustomClasses);
  const allClasses = [...CLASSES, ...publishedCustomClasses];

  const blockedClasses = Object.fromEntries(allClasses
    .filter(c => !char.classes.some(e => e.classId === c.id))
    .flatMap(c => { const why = incompatibility(char.classes, c.id); return why ? [[c.id, why]] : []; }));

  const needsFeat = featLevels().includes(nextLevel);
  const needsAbility = abilityIncreaseLevels().includes(nextLevel);

  const selectedCls = getClass(selectedClassId);
  // Custom classes included: the detail box describes whatever the selector offers
  const pickedCls = allClasses.find(c => c.id === selectedClassId);
  // Built-in or custom class: how it casts, if it does
  const spellcasting = resolveSpellcasting(selectedCls) ?? undefined;
  const levelOf = (spell: SpellDefinition) => (spellcasting ? spellLevelFor(spellcasting, spell) : undefined);
  const maxHpRoll = selectedCls?.hitDie ?? 6;
  const isSpellbookCaster = !!spellcasting?.usesSpellbook;

  const race = getRace(char.race);
  const intMod = abilityMod(scores.int);
  const bonusFromRace = race?.bonusSkillRanks ?? 0;
  const skillPointsThisLevel = Math.max(1, (selectedCls?.skillsPerLevel ?? 2) + intMod + bonusFromRace);

  const existingSkillRanks = Object.fromEntries(
    char.skills.map(s => [s.skillId, s.ranks]),
  );
  const deltaSpent = Object.values(skillRanksDelta).reduce((s, v) => s + v, 0);
  const deltaLeft = skillPointsThisLevel - deltaSpent;

  // Those of the domains and of the chosen options count too, both already owned and being chosen
  const levelledClasses = char.classes.some(e => e.classId === selectedClassId)
    ? char.classes.map(e => (e.classId === selectedClassId ? { ...e, level: e.level + 1 } : e))
    : [...char.classes, { classId: selectedClassId, level: 1, favoredClassBonus: [] }];
  const chosenSoFar = [
    ...(char.classFeatureChoices ?? []),
    ...Object.entries(classFeatureChoices).map(([featureName, choice]) => ({ featureName, choice })),
  ];
  const classSkillSet = new Set([
    ...(selectedCls?.classSkills ?? []),
    ...chosenOptions({ classes: levelledClasses, classFeatureChoices: chosenSoFar }, selectedClassId).flatMap(o => o.classSkills ?? []),
    ...chosenDomains(char).flatMap(c => c.domain?.classSkills ?? []),
    ...(selectedClassId === 'cleric'
      ? Object.entries(classFeatureChoices).flatMap(([name, choice]) => (isDomainFeature(name) ? getDomain(choice)?.classSkills ?? [] : []))
      : []),
  ]);

  const newFeatures = selectedCls?.features.filter(f => {
    const entry = char.classes.find(e => e.classId === selectedClassId);
    const newClassLevel = (entry?.level ?? 0) + 1;
    return f.level === newClassLevel;
  }) ?? [];

  const newFeaturesNeedingChoices = newFeatures.filter(isBuiltinFeature).filter(f => !!f.choiceType);
  const stepFeatures = newFeaturesNeedingChoices.filter(f => f.step === 'classChoices');
  const otherFeatures = newFeaturesNeedingChoices.filter(f => f.step !== 'classChoices');

  // Spells available to learn at this level-up
  const newClassLevel = (char.classes.find(e => e.classId === selectedClassId)?.level ?? 0) + 1;
  const abilityScore = spellcasting ? scores[spellcasting.ability] : 10;
  const accessibleLevels = isSpellbookCaster
    ? computeSpellSlots(spellcasting!, newClassLevel, abilityScore).map(s => s.level)
    : [];
  const accessibleSet = new Set(accessibleLevels);
  const alreadyKnownIds = new Set(
    char.knownSpells.filter(ks => ks.classId === selectedClassId).map(ks => ks.spellId),
  );
  const learnableSpells = isSpellbookCaster
    ? mergedSpells.filter(s => {
        const lv = levelOf(s);
        return lv !== undefined && accessibleSet.has(lv) && !alreadyKnownIds.has(s.id);
      })
    : [];
  const spellsPerLevelUp = spellcasting?.spellbook.perLevelUp ?? 0;
  const maxToLearn = Math.min(spellsPerLevelUp, learnableSpells.length);

  const filteredLearnableSpells = learnableSpells
    .filter(s => {
      if (spellFilterLevel !== 'all' && levelOf(s) !== spellFilterLevel) return false;
      const q = spellSearch.toLowerCase();
      return !q || s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q);
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const steps = [
    'class',
    // Before the skills: the domains can add class skills
    stepFeatures.length > 0 ? 'classchoices' : null,
    'hp', 'skills',
    // Before the feats, as in the rules: the increase can meet their prerequisites
    needsAbility ? 'ability' : null,
    otherFeatures.length > 0 ? 'classfeature' : null,
    needsFeat ? 'feat' : null,
    isSpellbookCaster ? 'spells' : null,
    'confirm',
  ].filter(Boolean) as string[];
  // Bonus combat feats chosen in this level, by feature
  const combatFeatures = newFeaturesNeedingChoices.filter(f => f.choiceType === 'combat_feat');
  const bonusFeatIds = (features: typeof combatFeatures) =>
    features.map(f => classFeatureChoices[f.name]).filter(Boolean);
  /** The character after this level, with the bonus feats of the given features. */
  const featOwner = (features: typeof combatFeatures) => projectLevelUp(char, {
    classId: selectedClassId, skillRanksDelta, abilityIncrease, feats: bonusFeatIds(features),
  });

  const stepIdx = steps.indexOf(step);
  const isLast = step === 'confirm';

  const goNext = () => {
    const next = steps[stepIdx + 1];
    if (next) setStep(next as typeof step);
  };
  const goBack = () => {
    const prev = steps[stepIdx - 1];
    if (prev) setStep(prev as typeof step);
  };

  /** What is still missing or wrong in this step; null when the user can go on. */
  const blockReason = (): string | null => {
    const featProblem = (featId: string, owner: Character) => {
      const problem = checkSelection([featId], owner, FEATS)[0];
      return problem ? `${FEATS.find(f => f.id === featId)?.name}: ${problem}` : null;
    };
    const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

    if (step === 'class') return selectedClassId ? blockedClasses[selectedClassId] ?? null : 'Scegli la classe da aumentare.';
    if (step === 'hp') return hpRoll !== null ? null : 'Tira il dado, inserisci il risultato o scegli il massimo.';
    if (step === 'skills') {
      if (deltaLeft > 0) return `Assegna ancora ${plural(deltaLeft, 'grado', 'gradi')} di abilità.`;
      if (deltaLeft < 0) return `Togli ${plural(-deltaLeft, 'grado', 'gradi')} di abilità: ne hai assegnati troppi.`;
    }
    if (step === 'ability') return abilityIncrease ? null : 'Scegli la caratteristica da aumentare.';
    if (step === 'classchoices') {
      if (deity !== undefined && !deity.trim()) return 'Scrivi il nome della divinità.';
      return missingChoice(stepFeatures, classFeatureChoices);
    }
    if (step === 'classfeature') {
      const missing = missingChoice(otherFeatures, classFeatureChoices, choicesByFeature(char));
      if (missing) return missing;
      for (const [i, f] of combatFeatures.entries()) {
        const reason = featProblem(classFeatureChoices[f.name], featOwner(combatFeatures.slice(0, i)));
        if (reason) return reason;
      }
    }
    if (step === 'feat') return selectedFeat ? featProblem(selectedFeat, featOwner(combatFeatures)) : 'Scegli un talento.';
    if (step === 'spells') {
      const left = maxToLearn - newSpellIds.length;
      if (left > 0) return `Scegli ancora ${plural(left, 'incantesimo', 'incantesimi')}.`;
      if (left < 0) return `Togli ${plural(-left, 'incantesimo', 'incantesimi')}: ne hai scelti troppi.`;
    }
    return null;
  };
  const blocked = blockReason();

  const commit = () => {
    if (!selectedCls) return;
    const hpValue = useMax ? maxHpRoll : (hpRoll ?? 1);
    const finalRanks: Record<string, number> = {};
    Object.entries(skillRanksDelta).forEach(([skillId, delta]) => {
      finalRanks[skillId] = (existingSkillRanks[skillId] ?? 0) + delta;
    });
    const spellsToAdd: KnownSpell[] = newSpellIds.map(spellId => ({
      spellId,
      classId: selectedClassId,
      spellLevel: (() => { const sp = mergedSpells.find(s => s.id === spellId); return sp ? levelOf(sp) ?? 0 : 0; })(),
    }));

    const bonusFeats: string[] = [];
    const featureChoicesToStore: ClassFeatureChoice[] = [];
    newFeaturesNeedingChoices.forEach(feature => {
      const choice = classFeatureChoices[feature.name];
      if (!choice) return;
      if (feature.choiceType === 'combat_feat') {
        bonusFeats.push(choice);
      } else {
        featureChoicesToStore.push({ featureName: feature.name, choice });
      }
    });

    levelUp(
      char.id,
      selectedClassId,
      hpValue,
      finalRanks,
      selectedFeat || undefined,
      abilityIncrease ?? undefined,
      spellsToAdd.length > 0 ? spellsToAdd : undefined,
      featureChoicesToStore.length > 0 ? featureChoicesToStore : undefined,
      bonusFeats.length > 0 ? bonusFeats : undefined,
      stepFeatures.length > 0
        ? { name: deity?.trim(), weaponId: findDeity(deity)?.favoredWeaponId }
        : undefined,
    );
    onClose();
  };

  const toggleNewSpell = (spellId: string) => {
    setNewSpellIds(prev => {
      if (prev.includes(spellId)) return prev.filter(id => id !== spellId);
      if (prev.length >= maxToLearn) return prev;
      return [...prev, spellId];
    });
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50 p-4"
      style={{ background: 'rgba(0,0,0,0.85)' }}
    >
      <div
        className="w-full max-w-lg rounded-xl shadow-2xl flex flex-col"
        style={{ background: 'var(--theme-bg-panel-2)', border: '2px solid var(--theme-accent)', maxHeight: '90vh' }}
      >
        {/* Header */}
        <div className="pf-header shrink-0 px-6 py-4 rounded-t-xl flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--theme-text)' }}>
              ⬆ Level Up → {nextLevel}
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--theme-accent)' }}>
              Passo {stepIdx + 1} di {steps.length}
            </p>
          </div>
          <button onClick={onClose} className="text-2xl" style={{ color: 'var(--theme-accent)' }}>✕</button>
        </div>

        {/* Progress */}
        <div className="shrink-0 px-6 pt-3 pb-1">
          <div className="flex gap-1">
            {steps.map((s, i) => (
              <div
                key={s}
                className="flex-1 h-1 rounded-full"
                style={{ background: i <= stepIdx ? 'var(--theme-accent)' : 'var(--line-mid)' }}
              />
            ))}
          </div>
        </div>

        {/* Content */}
        <div key={step} className="flex-1 overflow-y-auto px-6 py-4 space-y-4">

          {/* STEP: CLASS */}
          {step === 'class' && (
            <div>
              <h3 className="font-bold mb-3" style={{ fontSize: 17, color: 'var(--theme-accent)' }}>
                Scegli la classe da aumentare
              </h3>
              <ClassPicker classes={allClasses} selectedId={selectedClassId} onSelect={setSelectedClassId} owned={char.classes} blocked={blockedClasses} />

              {pickedCls && (
                <div className="mt-4 pf-panel p-4">
                  <h4 className="font-bold" style={{ color: 'var(--theme-accent)' }}>{pickedCls.name}</h4>
                  <ClassDescription cls={pickedCls} />
                </div>
              )}

              {newFeatures.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--theme-border-strong)' }}>
                    Nuove capacità:
                  </p>
                  {collapseGroups(newFeatures).map(f => (
                    <div key={f.name} className="text-xs pf-panel p-2 mb-1">
                      <span className="font-semibold" style={{ color: 'var(--theme-accent)' }}>{f.name}: </span>
                      <span style={{ color: 'var(--theme-text-muted)' }}>{f.description}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* STEP: CLASS CHOICES */}
          {step === 'classchoices' && (
            <div>
              <h3 className="font-bold mb-3" style={{ fontSize: 17, color: 'var(--theme-accent)' }}>Scelte di classe</h3>
              <DeityDomainChoices
                slots={stepFeatures}
                choices={classFeatureChoices}
                onChoose={(name, option) => setClassFeatureChoices(prev => ({ ...prev, [name]: option }))}
                deity={deity}
                onDeity={setDeity}
              />
            </div>
          )}

          {/* STEP: HP */}
          {step === 'hp' && selectedCls && (
            <div>
              <h3 className="font-bold mb-3" style={{ fontSize: 17, color: 'var(--theme-accent)' }}>
                Tira i Punti Ferita (d{maxHpRoll})
              </h3>
              <div className="flex gap-3 mb-4">
                <button
                  onClick={() => { setUseMax(false); setHpRoll(null); }}
                  className="pf-btn flex-1"
                  style={{ background: !useMax ? 'var(--theme-bg-panel)' : 'var(--theme-bg)', border: `1px solid ${!useMax ? 'var(--theme-accent)' : 'var(--theme-ghost-border)'}`, color: !useMax ? 'var(--theme-accent)' : 'var(--theme-text-neutral)' }}
                >Tiro Dado</button>
                <button
                  onClick={() => { setUseMax(true); setHpRoll(maxHpRoll); }}
                  className="pf-btn flex-1"
                  style={{ background: useMax ? 'var(--theme-bg-panel)' : 'var(--theme-bg)', border: `1px solid ${useMax ? 'var(--theme-accent)' : 'var(--theme-ghost-border)'}`, color: useMax ? 'var(--theme-accent)' : 'var(--theme-text-neutral)' }}
                >Massimo ({maxHpRoll})</button>
              </div>
              {!useMax && (
                <div className="flex gap-3 items-center">
                  <button
                    className="pf-btn pf-btn-gold px-5"
                    onClick={() => setHpRoll(Math.ceil(Math.random() * maxHpRoll))}
                  >
                    🎲 Tira d{maxHpRoll}
                  </button>
                  <span className="text-3xl font-bold" style={{ color: hpRoll ? 'var(--theme-accent)' : 'var(--theme-text-faint)' }}>
                    {hpRoll ?? '?'}
                  </span>
                  <input
                    type="number"
                    className="pf-input w-20 text-center"
                    value={hpRoll ?? ''}
                    min={1} max={maxHpRoll}
                    onChange={e => setHpRoll(Number(e.target.value))}
                    placeholder="Manuale"
                  />
                </div>
              )}
              {useMax && (
                <p className="text-sm" style={{ color: 'var(--theme-hp-high)' }}>✓ Massimo: +{maxHpRoll} PF</p>
              )}
              <p className="text-xs mt-3" style={{ color: 'var(--theme-text-faint)' }}>
                Il modificatore di Costituzione ({abilityMod(scores.con) >= 0 ? '+' : ''}{abilityMod(scores.con)}) viene aggiunto automaticamente.
              </p>
            </div>
          )}

          {/* STEP: SKILLS */}
          {step === 'skills' && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold" style={{ fontSize: 17, color: 'var(--theme-accent)' }}>Gradi di Abilità</h3>
                <span
                  className="text-xl font-bold"
                  style={{ color: deltaLeft === 0 ? 'var(--theme-hp-high)' : deltaLeft < 0 ? 'var(--theme-hp-low)' : 'var(--theme-accent)' }}
                >
                  {deltaLeft} rimasti
                </span>
              </div>
              <p className="text-xs mb-3" style={{ color: 'var(--theme-text-faint)' }}>
                {skillPointsThisLevel} punti ({selectedCls?.skillsPerLevel ?? 2} classe + INT {abilityMod(scores.int) >= 0 ? '+' : ''}{abilityMod(scores.int)})
                {bonusFromRace > 0 ? ` +${bonusFromRace} razza` : ''}
              </p>
              <div className="space-y-1 max-h-64 overflow-y-auto">
                {[...SKILLS].sort((a, b) => a.name.localeCompare(b.name)).map(sk => {
                  const currentRank = existingSkillRanks[sk.id] ?? 0;
                  const delta = skillRanksDelta[sk.id] ?? 0;
                  const finalRank = currentRank + delta;
                  const isClass = classSkillSet.has(sk.id);
                  return (
                    <div key={sk.id} className="flex items-center gap-2 px-2 py-1 rounded"
                      style={{ background: delta > 0 ? 'rgba(200,164,67,0.06)' : 'transparent' }}
                    >
                      <span className="w-4 text-xs" style={{ color: 'var(--theme-hp-high)' }}>{isClass ? '✓' : ''}</span>
                      <span className="flex-1 text-sm" style={{ color: delta > 0 ? 'var(--theme-text)' : 'var(--theme-text-neutral)' }}>
                        {sk.name}
                      </span>
                      <span className="text-xs w-12 text-right" style={{ color: 'var(--theme-text-faint)' }}>
                        gradi: {finalRank}/{nextLevel}
                      </span>
                      <div className="flex gap-1">
                        <button
                          className="w-6 h-6 rounded flex items-center justify-center text-sm"
                          style={{ background: 'var(--theme-bg)', border: '1px solid var(--theme-ghost-border)', color: 'var(--theme-accent)' }}
                          onClick={() => {
                            if (delta > 0) setSkillRanksDelta(d => ({ ...d, [sk.id]: delta - 1 }));
                          }}
                          disabled={delta === 0}
                        >−</button>
                        <button
                          className="w-6 h-6 rounded flex items-center justify-center text-sm"
                          style={{ background: 'var(--theme-bg)', border: '1px solid var(--theme-ghost-border)', color: 'var(--theme-accent)' }}
                          onClick={() => {
                            if (deltaLeft > 0 && finalRank < nextLevel) {
                              setSkillRanksDelta(d => ({ ...d, [sk.id]: delta + 1 }));
                            }
                          }}
                          disabled={deltaLeft === 0 || finalRank >= nextLevel}
                        >+</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP: CLASS FEATURE CHOICES */}
          {step === 'classfeature' && (
            <div className="space-y-6">
              <h3 className="font-bold" style={{ fontSize: 17, color: 'var(--theme-accent)' }}>
                Scelte Capacità di Classe
              </h3>
              {choiceSlots(otherFeatures).map(slots => {
                const feature = slots[0];
                return (
                <div key={feature.name}>
                  <p className="font-semibold mb-1" style={{ color: 'var(--theme-text)' }}>
                    {feature.group ? `${feature.group.name}: scegline ${slots.length}` : feature.name}
                  </p>
                  <p className="text-xs mb-3" style={{ color: 'var(--theme-text-muted)' }}>{feature.group?.description ?? feature.description}</p>

                  {feature.choiceType === 'combat_feat' && (
                    <FeatPicker
                      feats={FEATS.filter(f => f.type === 'Combat')}
                      allFeats={FEATS}
                      char={featOwner(combatFeatures.slice(0, combatFeatures.indexOf(feature)))}
                      selected={classFeatureChoices[feature.name] ? [classFeatureChoices[feature.name]] : []}
                      max={1}
                      replaceWhenFull
                      onChange={([id]) => setClassFeatureChoices(prev => ({ ...prev, [feature.name]: id }))}
                    />
                  )}

                  {feature.choiceType === 'class_list' && (
                    <ClassFeatureOptions
                      slots={slots}
                      choices={classFeatureChoices}
                      onChoose={(name, option) => setClassFeatureChoices(prev => ({ ...prev, [name]: option }))}
                      taken={takenOptions(char, selectedClassId)}
                      earlier={choicesByFeature(char)}
                    />
                  )}
                </div>
                );
              })}
            </div>
          )}

          {/* STEP: FEAT */}
          {step === 'feat' && needsFeat && (
            <div>
              <h3 className="font-bold mb-3" style={{ fontSize: 17, color: 'var(--theme-accent)' }}>
                Scegli un Talento (livello {nextLevel})
              </h3>
              <FeatPicker
                feats={FEATS}
                allFeats={FEATS}
                char={featOwner(combatFeatures)}
                selected={selectedFeat ? [selectedFeat] : []}
                max={1}
                replaceWhenFull
                onChange={([id]) => setSelectedFeat(id)}
              />
            </div>
          )}

          {/* STEP: ABILITY */}
          {step === 'ability' && needsAbility && (
            <div>
              <h3 className="font-bold mb-3" style={{ fontSize: 17, color: 'var(--theme-accent)' }}>
                Aumento Caratteristica (livello {nextLevel})
              </h3>
              <p className="text-sm mb-4" style={{ color: 'var(--theme-text-muted)' }}>
                Ai livelli 4, 8, 12, 16, 20 puoi aumentare una caratteristica di +1.
              </p>
              <div className="grid grid-cols-3 gap-3">
                {(['str', 'dex', 'con', 'int', 'wis', 'cha'] as AbilityKey[]).map(key => (
                  <button
                    key={key}
                    onClick={() => setAbilityIncrease(key)}
                    className="stat-box py-3 transition-all cursor-pointer"
                    style={{ borderColor: abilityIncrease === key ? 'var(--theme-accent)' : 'var(--theme-ghost-border)' }}
                  >
                    <div className="text-xs font-bold uppercase" style={{ color: 'var(--theme-border-strong)' }}>
                      {ABILITY_LABELS[key]}
                    </div>
                    <div className="text-xl font-bold" style={{ color: 'var(--theme-text)' }}>{scores[key]}</div>
                    {abilityIncrease === key && (
                      <div className="text-xs" style={{ color: 'var(--theme-hp-high)' }}>→ {scores[key] + 1}</div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP: SPELLS (spellbook casters only) */}
          {step === 'spells' && isSpellbookCaster && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-bold" style={{ fontSize: 17, color: 'var(--theme-accent)' }}>
                  Nuovi Incantesimi nel Libro
                </h3>
                <span
                  className="text-sm font-bold"
                  style={{ color: newSpellIds.length === maxToLearn ? 'var(--theme-hp-high)' : 'var(--theme-accent)' }}
                >
                  {newSpellIds.length} / {maxToLearn}
                </span>
              </div>
              <p className="text-xs mb-3" style={{ color: 'var(--theme-text-faint)' }}>
                Scegli {maxToLearn} incantesim{maxToLearn === 1 ? 'o' : 'i'} da aggiungere al libro di magie.
                Puoi prepararli dalla scheda personaggio.
              </p>

              {/* Level filter */}
              <div className="flex gap-1 flex-wrap mb-2">
                <button
                  onClick={() => setSpellFilterLevel('all')}
                  className="px-3 py-1 rounded text-xs font-semibold"
                  style={{ background: spellFilterLevel === 'all' ? 'var(--theme-accent)' : 'var(--theme-bg-panel)', color: spellFilterLevel === 'all' ? 'var(--theme-bg)' : 'var(--theme-text)', border: '1px solid var(--theme-border)' }}
                >
                  Tutti
                </button>
                {accessibleLevels.map(lv => (
                  <button
                    key={lv}
                    onClick={() => setSpellFilterLevel(lv)}
                    className="px-3 py-1 rounded text-xs font-semibold"
                    style={{ background: spellFilterLevel === lv ? 'var(--theme-accent)' : 'var(--theme-bg-panel)', color: spellFilterLevel === lv ? 'var(--theme-bg)' : 'var(--theme-text)', border: '1px solid var(--theme-border)' }}
                  >
                    {lv === 0 ? 'Trucch.' : `${lv}°`}
                  </button>
                ))}
              </div>

              <input
                className="pf-input mb-2"
                placeholder="Cerca incantesimo..."
                value={spellSearch}
                onChange={e => setSpellSearch(e.target.value)}
              />

              {learnableSpells.length === 0 ? (
                <p className="text-sm text-center py-4" style={{ color: 'var(--theme-text-faint)' }}>
                  Hai già imparato tutti gli incantesimi accessibili.
                </p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {filteredLearnableSpells.map(spell => {
                    const spellLevel = levelOf(spell) ?? 0;
                    const isSelected = newSpellIds.includes(spell.id);
                    const isDisabled = !isSelected && newSpellIds.length >= maxToLearn;
                    return (
                      <button
                        key={spell.id}
                        onClick={() => toggleNewSpell(spell.id)}
                        disabled={isDisabled}
                        className="w-full text-left pf-panel p-3 transition-all"
                        style={{
                          borderColor: isSelected ? 'var(--theme-accent)' : 'var(--theme-border)',
                          opacity: isDisabled ? 0.4 : 1,
                          boxShadow: isSelected ? '0 0 6px rgba(200,164,67,0.2)' : 'none',
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="text-xs px-1 rounded font-bold shrink-0"
                            style={{ background: (SCHOOL_COLORS[spell.school] ?? '#9ca3af') + '33', color: SCHOOL_COLORS[spell.school] ?? '#9ca3af' }}
                          >
                            {spellLevel === 0 ? 'Trucch.' : `${spellLevel}°`}
                          </span>
                          <span className="font-semibold" style={{ fontSize: 15, color: isSelected ? 'var(--theme-accent)' : 'var(--theme-text)' }}>
                            {spell.name}
                          </span>
                          {isSelected && <span className="ml-auto" style={{ fontSize: 12, color: 'var(--theme-hp-high)' }}>✓ selezionato</span>}
                        </div>
                        <div style={{ fontSize: 13, marginTop: 2, color: 'var(--theme-text-neutral)' }}>{spell.description}</div>
                      </button>
                    );
                  })}
                  {filteredLearnableSpells.length === 0 && learnableSpells.length > 0 && (
                    <p className="text-sm text-center py-2" style={{ color: 'var(--theme-text-faint)' }}>Nessun risultato.</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* STEP: CONFIRM */}
          {step === 'confirm' && (
            <div className="space-y-3">
              <h3 className="font-bold" style={{ fontSize: 17, color: 'var(--theme-accent)' }}>Conferma Level Up</h3>
              <div className="pf-panel p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span style={{ color: 'var(--theme-text-muted)' }}>Classe:</span>
                  <span style={{ color: 'var(--theme-accent)' }}>{getClass(selectedClassId)?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--theme-text-muted)' }}>Livello totale:</span>
                  <span style={{ color: 'var(--theme-accent)' }}>{char.totalLevel} → {nextLevel}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--theme-text-muted)' }}>PF guadagnati:</span>
                  <span style={{ color: 'var(--theme-hp-high)' }}>
                    +{(useMax ? maxHpRoll : hpRoll) ?? 0} (+{abilityMod(scores.con)} COS)
                    = +{((useMax ? maxHpRoll : hpRoll) ?? 0) + abilityMod(scores.con)}
                  </span>
                </div>
                {choiceSlots(newFeaturesNeedingChoices).map(slots => {
                  const feature = slots[0];
                  const picked = slots.map(f => classFeatureChoices[f.name]).filter(Boolean);
                  if (picked.length === 0) return null;
                  const label = feature.choiceType === 'combat_feat'
                    ? FEATS.find(f => f.id === picked[0])?.name ?? picked[0]
                    : picked.join(', ');
                  return (
                    <div key={feature.name} className="flex justify-between">
                      <span style={{ color: 'var(--theme-text-muted)' }}>{feature.group?.name ?? feature.name}:</span>
                      <span style={{ color: '#9b7fd4' }}>{label}</span>
                    </div>
                  );
                })}
                {selectedFeat && (
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--theme-text-muted)' }}>Talento:</span>
                    <span style={{ color: '#9b7fd4' }}>{FEATS.find(f => f.id === selectedFeat)?.name}</span>
                  </div>
                )}
                {abilityIncrease && (
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--theme-text-muted)' }}>Caratteristica:</span>
                    <span style={{ color: 'var(--theme-accent)' }}>
                      {ABILITY_LABELS[abilityIncrease]} {scores[abilityIncrease]} → {scores[abilityIncrease] + 1}
                    </span>
                  </div>
                )}
                {newSpellIds.length > 0 && (
                  <div>
                    <span style={{ color: 'var(--theme-text-muted)' }}>Nuovi incantesimi:</span>
                    {newSpellIds.map(id => {
                      const spell = mergedSpells.find(s => s.id === id);
                      return (
                        <div key={id} className="ml-2 text-xs" style={{ color: '#9b7fd4' }}>
                          + {spell?.name ?? id}
                        </div>
                      );
                    })}
                  </div>
                )}
                {Object.entries(skillRanksDelta).filter(([, v]) => v > 0).map(([id, v]) => {
                  const sk = SKILLS.find(s => s.id === id);
                  return (
                    <div key={id} className="flex justify-between">
                      <span style={{ color: 'var(--theme-text-muted)' }}>+{v} {sk?.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {blocked && (
          <p id="level-up-blocked" role="status" className="step-blocked">
            <span aria-hidden="true">ℹ </span>{blocked}
          </p>
        )}
        <div className="shrink-0 px-6 py-4 flex justify-between gap-3" style={{ borderTop: '1px solid var(--theme-ghost-border)' }}>
          <button className="pf-btn pf-btn-ghost" onClick={stepIdx > 0 ? goBack : onClose}>
            {stepIdx > 0 ? '← Indietro' : 'Annulla'}
          </button>
          {isLast ? (
            <button className="pf-btn pf-btn-gold" onClick={commit}>
              ✓ Conferma Level Up
            </button>
          ) : (
            <button
              className="pf-btn pf-btn-gold"
              onClick={goNext}
              disabled={!!blocked}
              aria-describedby={blocked ? 'level-up-blocked' : undefined}
            >
              Avanti →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
