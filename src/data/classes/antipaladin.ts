import type { ClassDefinition, ClassOption } from '../../types';
import { PALADIN_SLOTS } from '../spellSlots';

const ANTIPALADIN_SPELLS = ['id_antipaladin'];

const CRUELTIES: ClassOption[] = [
  { name: 'Affaticato', description: 'Il bersaglio è affaticato.' },
  { name: 'Infermo', description: 'Il bersaglio è infermo per 1 round per livello da antipaladino.' },
  { name: 'Scosso', description: 'Il bersaglio è scosso per 1 round per livello da antipaladino.' },
  { name: 'Barcollante', description: 'Il bersaglio è barcollante per 1 round ogni due livelli da antipaladino.', minLevel: 6 },
  { name: 'Frastornato', description: 'Il bersaglio è frastornato per 1 round.', minLevel: 6 },
  { name: 'Malato', description: 'Il bersaglio contrae una malattia, come per l\'incantesimo Contagio lanciato con il livello da antipaladino come livello dell\'incantatore.', minLevel: 6 },
  { name: 'Avvelenato', description: 'Il bersaglio viene avvelenato, come per l\'incantesimo Veleno lanciato con il livello da antipaladino come livello dell\'incantatore.', minLevel: 9 },
  { name: 'Esausto', description: 'Il bersaglio è esausto. Richiede la crudeltà Affaticato.', minLevel: 9 },
  { name: 'Maledetto', description: 'Il bersaglio viene maledetto, come per l\'incantesimo Scagliare Maledizione lanciato con il livello da antipaladino come livello dell\'incantatore.', minLevel: 9 },
  { name: 'Nauseato', description: 'Il bersaglio è nauseato per 1 round ogni tre livelli da antipaladino. Richiede la crudeltà Infermo.', minLevel: 9 },
  { name: 'Spaventato', description: 'Il bersaglio è spaventato per 1 round ogni due livelli da antipaladino. Richiede la crudeltà Scosso.', minLevel: 9 },
  { name: 'Accecato', description: 'Il bersaglio viene accecato per 1 round per livello da antipaladino.', minLevel: 12 },
  { name: 'Assordato', description: 'Il bersaglio viene assordato per 1 round per livello da antipaladino.', minLevel: 12 },
  { name: 'Paralizzato', description: 'Il bersaglio è paralizzato per 1 round.', minLevel: 12 },
  { name: 'Stordito', description: 'Il bersaglio è stordito per 1 round ogni quattro livelli da antipaladino.', minLevel: 12 },
];

const FIENDISH_BOONS: ClassOption[] = [
  { name: 'Arma immonda', description: 'Con un\'azione standard invoca nella propria arma uno spirito immondo per 1 minuto per livello: +1 di potenziamento, +1 ogni tre livelli oltre il 5° (massimo +6), convertibile in capacità speciali. Usabile 1 volta al giorno, più 1 ogni quattro livelli oltre il 5°.' },
  { name: 'Servitore immondo', description: 'Ottiene un servitore permanente come con Evoca Mostri III (caotico e malvagio, oppure animale immondo), che migliora di un livello di incantesimo al 7° e ogni due livelli successivi, fino a Evoca Mostri IX. Può invocarlo al proprio fianco 1 volta al giorno, più 1 ogni quattro livelli oltre il 5°.' },
];

const cruelty = (level: number, ordinal: string) => ({
  level,
  name: `Crudeltà (${ordinal})`,
  description: 'Aggiunge un effetto al Tocco di Corruzione che infligge danni: se ne applica uno per tocco, con TS su Tempra (CD 10 + ½ livello + mod CAR) per evitarlo. La scelta non può essere cambiata.',
  type: 'Su' as const,
  choices: CRUELTIES.map(o => o.name),
  options: CRUELTIES,
  choiceType: 'class_list' as const,
});

export const ANTIPALADIN: ClassDefinition = {
  id: 'antipaladin',
  name: 'Antipaladino',
  description: 'Un campione corrotto del male, antitesi del paladino, che porta distruzione con poteri oscuri.',
  category: 'alternative',
  incompatibleWith: ['paladin'],
  lore: {
    intro: 'Sebbene sia un evento raro, a volte i paladini si allontanano dalla strada della rettitudine. Gran parte di questi sacri combattenti ribelli cerca la redenzione per i propri misfatti, riottenendo i poteri attraverso la pietà, la carità e la potente magia. Ma ce ne sono altri, quei pochi corrotti e deviati, che propendono attivamente al male, affidandosi a quegli oscuri poteri che una volta combattevano per vendicarsi dei loro ex fratelli. Si dice che coloro che più in alto salgono più duramente cadono, e di questo gli antipaladini sono la prova vivente: accecati dal loro orgoglio e dal loro odio verso la gloria dei loro dimenticati patroni. Gli antipaladini divengono l\'antitesi di ciò che erano una volta. Contraggono patti con gli immondi, spezzano le vite degli innocenti, e qualsiasi cosa è subordinata al loro potere personale e alla loro ricchezza. Campioni del male, spesso guidano armate di creature malvagie e collaborano con altri criminali per portare distruzione verso ciò che c\'è di sacro e tirannia verso i deboli. Non c\'è da sorprendersi che i paladini non si fermino davanti a nulla pur di eliminare questi nefasti antieroi.',
    role: 'Gli antipaladini sono criminali della peggior specie. Sono incuranti delle vite altrui e cercano attivamente di portare morte e distruzione nelle società organizzate. Viaggiano raramente con coloro che non possono assoggettare, a meno che non facciano parte di un piano per portare distruzione dall\'interno.',
  },
  hitDie: 10,
  bab: 'full',
  saves: { fort: 'good', ref: 'poor', will: 'good' },
  skillsPerLevel: 2,
  classSkills: ['bluff','craft_alchemy','craft_armor','craft_weapons','disguise','handle_animal','intimidate','knowledge_religion','profession','ride','sense_motive','spellcraft','stealth'],
  armorProficiencies: ['light', 'medium', 'heavy', 'shield'],
  weaponProficiencies: { groups: ['simple', 'martial'], weapons: [] },
  spellcasting: {
    type: 'prepared',
    ability: 'cha',
    school: 'divine',
    progression: 'reduced',
    slots: Object.fromEntries(PALADIN_SLOTS.map((s, i) => [i + 1, s])),
    spellList: ANTIPALADIN_SPELLS,
    maxSpellLevel: 4,
    bonusSpellsFromAbility: true,
  },
  features: [
    { level: 1, name: 'Aura di Male', description: 'Emana un\'aura di male di potere pari al livello da antipaladino. Punire il Male di un paladino gli infligge 2 danni per livello da paladino al primo attacco andato a segno.', type: 'Ex' },
    { level: 1, name: 'Individuazione del Bene', description: 'A volontà, come l\'incantesimo omonimo. Con un\'azione di movimento può concentrarsi su un singolo individuo o oggetto entro 18 m per determinare se è buono.', type: 'Sp' },
    { level: 1, name: 'Punire il Bene (1/giorno)', description: '+CAR ai tiri per colpire e alla CA (deviazione) contro un bersaglio buono, + livello ai danni, superando ogni RD. Contro esterni buoni, draghi buoni e chierici o paladini buoni il primo attacco a segno aggiunge 2× livello.', type: 'Su' },
    { level: 2, name: 'Resistenza Sacrilega', description: 'Aggiunge il modificatore di Carisma a tutti i tiri salvezza.', type: 'Su' },
    { level: 2, name: 'Tocco di Corruzione', description: '(½ livello + mod CAR) volte al giorno, con un attacco di contatto infligge 1d6 danni ogni due livelli, oppure cura della stessa quantità un non morto.', type: 'Su' },
    { level: 3, name: 'Aura di Codardia', description: 'I nemici entro 3 m subiscono −4 ai TS contro paura e chi è immune alla paura perde l\'immunità.', type: 'Su' },
    { level: 3, name: 'Portatore di Pestilenza', description: 'Non subisce danni o penalità dalle malattie, ma può contrarle e contagiare gli altri.', type: 'Ex' },
    cruelty(3, '1a'),
    { level: 4, name: 'Punire il Bene (2/giorno)', description: 'Usa Punire il Bene due volte al giorno.', type: 'Su' },
    { level: 4, name: 'Incanalare Energia Negativa', description: 'Incanala energia negativa come un chierico del suo livello, spendendo due usi del Tocco di Corruzione. Si basa sul Carisma.', type: 'Su' },
    { level: 5, name: 'Dono Immondo', description: 'Riceve un dono dai suoi oscuri patroni in una di due forme. La scelta non può essere cambiata.', type: 'Sp', choices: FIENDISH_BOONS.map(o => o.name), options: FIENDISH_BOONS, choiceType: 'class_list' },
    cruelty(6, '2a'),
    { level: 7, name: 'Punire il Bene (3/giorno)', description: 'Usa Punire il Bene tre volte al giorno.', type: 'Su' },
    { level: 8, name: 'Aura di Disperazione', description: 'I nemici entro 3 m subiscono −2 a tutti i tiri salvezza; non si somma alla penalità di Aura di Codardia.', type: 'Su' },
    cruelty(9, '3a'),
    { level: 10, name: 'Punire il Bene (4/giorno)', description: 'Usa Punire il Bene quattro volte al giorno.', type: 'Su' },
    { level: 11, name: 'Aura di Vendetta', description: 'Spendendo due usi di Punire il Bene conferisce la capacità agli alleati entro 3 m, con i propri bonus, per 1 minuto. Le creature buone non ne beneficiano.', type: 'Su' },
    cruelty(12, '4a'),
    { level: 13, name: 'Punire il Bene (5/giorno)', description: 'Usa Punire il Bene cinque volte al giorno.', type: 'Su' },
    { level: 14, name: 'Aura di Peccato', description: 'Le sue armi, e ogni attacco contro nemici entro 3 m da lui, contano come malvagi per superare la RD.', type: 'Su' },
    cruelty(15, '5a'),
    { level: 16, name: 'Punire il Bene (6/giorno)', description: 'Usa Punire il Bene sei volte al giorno.', type: 'Su' },
    { level: 17, name: 'Aura di Depravazione', description: 'Ottiene RD 5/bene; i nemici entro 3 m subiscono −4 ai TS contro effetti di compulsione.', type: 'Su' },
    cruelty(18, '6a'),
    { level: 19, name: 'Punire il Bene (7/giorno)', description: 'Usa Punire il Bene sette volte al giorno.', type: 'Su' },
    { level: 20, name: 'Campione Sacrilego', description: 'La RD diventa 10/bene e Punire il Bene può esiliare gli esterni buoni colpiti, terminando subito dopo. Incanalare Energia Negativa e Tocco di Corruzione usati per danneggiare infliggono il massimo dei danni.', type: 'Su' },
  ],
};
