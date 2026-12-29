import type { ClassDefinition } from '../../types';
import { SORCERER_SLOTS, SORCERER_KNOWN } from '../spellSlots';

const SORCERER_SPELLS = ['id_sorcerer'];

export const SORCERER: ClassDefinition = {
  id: 'sorcerer',
  name: 'Stregone',
  description: 'Un mago spontaneo con potere arcano nel sangue, derivante da un\'eredità magica.',
  category: 'base',
  lore: {
    intro: 'Discendenti di stirpi per loro natura magiche, prescelti dagli déi, progenie di mostri, pedine del destino e del fato, o semplicemente casi fortuiti della imprevedibilità della magia, gli stregoni traggono da se stessi la loro Forza arcana che rilasciano in modi che pochi mortali possono immaginare. Inorgogliti da una vita che minaccia sempre di essere consumata dai loro poteri innati, queste anime toccate dalla magia assecondano continuamente ed affinano le loro capacità misteriose, imparando gradualmente a sfruttare il loro retaggio e a ricercare con voluttà talenti arcani sempre maggiori. Diversi, come le loro capacità e stirpi magiche innate, sono i modi in cui questi incantatori scelgono di utilizzare i loro doni. Mentre alcuni cercano di dominare le loro capacità con la meditazione e la disciplina, diventando maestri della loro stirpe, altri cedono alla loro stessa magia, lasciandola governare le loro vite con risultati spesso sorprendenti. Nonostante ciò, gli stregoni vivono e respirano quello che altri incantatori perseguono dedicando vite intere, e per loro la magia è più di un vantaggio o di un campo di studio: è la vita stessa.',
    role: 'Gli stregoni eccellono nel lanciare una selezione di incantesimi preferiti frequentemente, e ciò li rende potenti incantatori in combattimento. Mentre acquisiscono dimestichezza con uno specifico insieme sempre crescente di incantesimi, gli stregoni scoprono spesso nuovi e versatili usi della magia che altri incantatori potrebbero trascurare. La loro stirpe, inoltre, concede capacità addizionali, che assicurano che non ci saranno mai due stregoni simili.',
  },
  hitDie: 6,
  bab: 'half',
  saves: { fort: 'poor', ref: 'poor', will: 'good' },
  skillsPerLevel: 2,
  classSkills: ['appraise','bluff','craft_alchemy','fly','intimidate','knowledge_arcana','perception','profession','spellcraft','use_magic_device'],
  armorProficiencies: [],
  weaponProficiencies: { groups: ['simple'], weapons: [] },
  spellcasting: {
    type: 'spontaneous',
    ability: 'cha',
    school: 'arcane',
    progression: 'full',
    slots: Object.fromEntries(SORCERER_SLOTS.map((s, i) => [i + 1, s])),
    spellsKnown: Object.fromEntries(SORCERER_KNOWN.map((s, i) => [i + 1, s])),
    spellList: SORCERER_SPELLS,
    maxSpellLevel: 9,
    bonusSpellsFromAbility: true,
  },
  features: [
    { level: 1, name: 'Eredità Arcana', description: 'Sceglie un\'eredità arcana che riflette la natura del potere magico nel sangue.', choices: ['Abissale','Angelica','Arcana','Celestiale','Draconico (acido)','Draconico (freddo)','Draconico (fuoco)','Draconico (fulmine)','Draconico (veleno)','Elementale (aria)','Elementale (acqua)','Elementale (fuoco)','Elementale (terra)','Fatata','Infernale','Spaventosa','Stregonesca','Orchesca','Selvaggia','Spettrale','Umana potenziata'], choiceType: 'class_list' },
    { level: 1, name: 'Poteri dell\'Eredità', description: 'Ottiene un potere speciale derivante dall\'eredità scelta ai livelli 1, 3, 9, 15, 20.' },
    { level: 3, name: 'Potere dell\'Eredità (1)', description: 'Secondo potere dell\'eredità arcana.' },
    { level: 9, name: 'Potere dell\'Eredità (2)', description: 'Terzo potere dell\'eredità arcana.' },
    { level: 15, name: 'Potere dell\'Eredità (3)', description: 'Quarto potere dell\'eredità arcana.' },
    { level: 20, name: 'Apoteosi dell\'Eredità', description: 'Forma finale dell\'eredità arcana; trasformazione parziale.', type: 'Su' },
  ],
};
