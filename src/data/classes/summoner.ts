import type { ClassDefinition, ClassFeature, ClassOption } from '../../types';
import { BARD_SLOTS, BARD_KNOWN } from '../spellSlots';

const SUMMONER_SPELLS = ['id_summoner'];

const EIDOLON_BASE_FORMS: ClassOption[] = [
  { name: 'Acquatica', description: 'Taglia Media, velocità 6 m e nuotare 12 m, armatura naturale +4, morso 1d6; TS buoni Tempra e Riflessi. For 16, Des 12, Cos 13, Int 7, Sag 10, Car 11.' },
  { name: 'Bipede', description: 'Taglia Media, velocità 9 m, armatura naturale +2, 2 artigli 1d4; TS buoni Tempra e Volontà. For 16, Des 12, Cos 13, Int 7, Sag 10, Car 11.' },
  { name: 'Quadrupede', description: 'Taglia Media, velocità 12 m, armatura naturale +2, morso 1d6; TS buoni Tempra e Riflessi. For 14, Des 14, Cos 13, Int 7, Sag 10, Car 11.' },
  { name: 'Serpentiforme', description: 'Taglia Media, velocità 6 m e scalare 6 m, armatura naturale +2, morso 1d6 e colpo di coda 1d6; TS buoni Riflessi e Volontà. For 12, Des 16, Cos 13, Int 7, Sag 10, Car 11.' },
];

const summonMonster = (level: number, numeral: string): ClassFeature => ({
  level,
  name: `Evoca Mostri ${numeral}`,
  description: `La capacità magica di evocazione sale a Evoca Mostri ${numeral}.`,
  type: 'Sp',
});

export const SUMMONER: ClassDefinition = {
  id: 'summoner',
  name: 'Convocatore',
  description: 'Un incantatore arcano legato a un eidolon, un esterno che evoca e potenzia.',
  category: 'advanced',
  lore: {
    intro: 'Anche se molti di quelli che si dilettano di magia arcana diventano esperti nel richiamare mostri dai lontanissimi recessi dei piani, nessuno è più specializzato del convocatore. Questo professionista delle arti arcane sviluppa uno stretto Legame con un particolare esterno, noto come eidolon, che ottiene potere man mano che il convocatore diventa più competente nelle sue evocazioni. Col tempo, i due diventano legati, condividendo infine anche parte dell\'anima stessa. Ma questo potere ha un prezzo: gli incantesimi e le capacità del convocatore sono limitati a causa del tempo trascorso a potenziare il potere ed esplorare la natura del suo eidolon.',
    role: 'I convocatori trascorrono molto del loro tempo ad esplorare le arti arcane a fianco dei loro eidolon. Pur possedendo potere innato, contano molto sui loro compagni eidolon nelle situazioni pericolose. Anche se un convocatore ed il suo eidolon agiscono individualmente, il loro vero potere risiede in quello che possono portare a termine insieme.',
  },
  hitDie: 8,
  bab: 'three-quarters',
  saves: { fort: 'poor', ref: 'poor', will: 'good' },
  skillsPerLevel: 2,
  classSkills: ['craft_alchemy','craft_armor','craft_weapons','fly','handle_animal','knowledge_arcana','knowledge_dungeoneering','knowledge_engineering','knowledge_geography','knowledge_history','knowledge_local','knowledge_nature','knowledge_nobility','knowledge_planes','knowledge_religion','linguistics','profession','ride','spellcraft','use_magic_device'],
  armorProficiencies: ['light'],
  weaponProficiencies: { groups: ['simple'], weapons: [] },
  spellcasting: {
    type: 'spontaneous',
    ability: 'cha',
    school: 'arcane',
    progression: 'medium',
    slots: Object.fromEntries(BARD_SLOTS.map((s, i) => [i + 1, s])),
    spellsKnown: Object.fromEntries(BARD_KNOWN.map((s, i) => [i + 1, s])),
    spellList: SUMMONER_SPELLS,
    maxSpellLevel: 6,
    bonusSpellsFromAbility: true,
    armorAllowance: [{ fromLevel: 1, armor: 'light', shield: false }],
  },
  features: [
    { level: 1, name: 'Eidolon', description: 'Con un rituale di 1 minuto evoca il suo eidolon, un esterno legato a lui che avanza con il livello da convocatore e riceve punti evoluzione da ridistribuire a ogni livello.' },
    { level: 1, name: 'Forma Base dell\'Eidolon', description: 'Sceglie la forma base dell\'eidolon, di taglia Media o, in alternativa, Piccola.', choices: EIDOLON_BASE_FORMS.map(o => o.name), options: EIDOLON_BASE_FORMS, choiceType: 'class_list' },
    { level: 1, name: 'Legame Vitale', description: 'Può sacrificare propri PF per impedire che i danni rimandino l\'eidolon sul suo piano. L\'eidolon perde PF oltre i 30 m di distanza e viene rimandato indietro oltre i 3 km.', type: 'Su' },
    { level: 1, name: 'Evoca Mostri I', description: '(3 + mod CAR) volte al giorno lancia Evoca Mostri I con un\'azione standard, con durata 1 minuto per livello, solo quando l\'eidolon non è evocato.', type: 'Sp' },
    { level: 1, name: 'Trucchetti', description: 'Conosce trucchetti, che può lanciare senza consumare slot.' },
    { level: 2, name: 'Sensi del Legame', description: 'Con un\'azione standard condivide i sensi dell\'eidolon sullo stesso piano, per un numero di round al giorno pari al livello.', type: 'Su' },
    summonMonster(3, 'II'),
    { level: 4, name: 'Scudo Alleato', description: 'Entro la portata dell\'eidolon riceve +2 di scudo alla CA e +2 di circostanza ai tiri salvezza.', type: 'Ex' },
    summonMonster(5, 'III'),
    { level: 6, name: 'Richiamo del Creatore', description: 'Con un\'azione standard richiama l\'eidolon al proprio fianco, come con Porta Dimensionale. 1 volta al giorno, più 1 ogni quattro livelli oltre il 6°.', type: 'Su' },
    summonMonster(7, 'IV'),
    { level: 8, name: 'Trasposizione', description: 'Può usare Richiamo del Creatore per scambiare di posizione con l\'eidolon.', type: 'Su' },
    summonMonster(9, 'V'),
    { level: 10, name: 'Aspetto', description: 'Può prendere per sé fino a 2 punti evoluzione dell\'eidolon, esclusi quelli per aumentare le caratteristiche.', type: 'Su' },
    summonMonster(11, 'VI'),
    { level: 12, name: 'Scudo Alleato Superiore', description: 'Gli alleati entro la portata dell\'eidolon ricevono +2 di scudo alla CA e +2 di circostanza ai tiri salvezza; per il convocatore i bonus salgono a +4.', type: 'Su' },
    summonMonster(13, 'VII'),
    { level: 14, name: 'Per la Vita', description: 'Finché l\'eidolon ha almeno 1 PF, i danni che porterebbero il convocatore sotto 0 PF vengono trasferiti all\'eidolon.', type: 'Su' },
    summonMonster(15, 'VIII'),
    { level: 16, name: 'Fondere Forme', description: 'Con un\'azione di round completo si fonde con l\'eidolon, restando protetto da danni ed effetti, per un numero di round al giorno pari al livello.', type: 'Su' },
    summonMonster(17, 'IX'),
    { level: 18, name: 'Aspetto Superiore', description: 'Come Aspetto, ma fino a 6 punti evoluzione; l\'eidolon perde 1 punto ogni 2 (o frazione) forniti al convocatore.', type: 'Su' },
    { level: 19, name: 'Portale', description: 'La capacità di evocazione può essere usata come Portale (spendendone le componenti) o come Evoca Mostri IX.', type: 'Sp' },
    { level: 20, name: 'Doppio Eidolon', description: 'Con un\'azione standard assume l\'aspetto e le capacità dell\'eidolon, per un numero di minuti al giorno pari al livello, mantenendo i privilegi di classe.', type: 'Su' },
  ],
};
