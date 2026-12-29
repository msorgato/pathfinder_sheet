import type { ClassDefinition } from '../../types';
import { CLERIC_SLOTS } from '../spellSlots';
import { DOMAINS as ALL_DOMAINS } from '../domains';

const CLERIC_SPELLS = ['id_cleric'];
const DOMAIN_NAMES = ALL_DOMAINS.map(d => d.name);

/** Two features, so that each domain is saved on its own; chosen and shown together. */
const DOMAINS = {
  name: 'Domini',
  description: 'Sceglie due domini dalla lista della divinità. Ottiene i poteri di entrambi e, per ogni livello di incantesimo, uno slot di dominio.',
  one: 'dominio',
  many: 'domini',
};

export const CLERIC: ClassDefinition = {
  id: 'cleric',
  name: 'Chierico',
  description: 'Un devoto di una divinità che canalizza il potere divino per guarire, proteggere e combattere.',
  category: 'base',
  lore: {
    intro: 'Nella fede e nei miracoli del divino, molti trovano un maggior scopo. Chiamati per servire i poteri oltre la comprensione dei mortali, tutti i sacerdoti predicano le meraviglie del creato e provvedono ai bisogni spirituali dei loro fedeli. I chierici sono più che semplici sacerdoti, comunque; questi emissari del divino esaudiscono la volontà delle loro Divinità con la Forza delle Armi o con i poteri Magici loro concessi. Devoti ai principi delle religioni e delle filosofie che li ispirano, questi ecclesiastici cercano di spargere la conoscenza e l\'influenza della loro fede. Tuttavia anche se potrebbe sembrare che condividano capacità simili, i chierici dimostrano di essere diversi l\'uno dall\'altro come gli Dei che servono: alcuni offrono redenzione e guarigione, altri portano legge e giustizia, e altri ancora seminano conflitto e corruzione. I modi dei chierici sono svariati, ma tutti coloro che seguono questa carriera lo fanno con gli alleati più forti ed imbracciano le Armi delle Divinità.',
    role: 'Più che in grado di sostenere l\'onore delle loro Divinità in battaglia, i chierici si dimostrano spesso combattenti vigorosi e capaci. La loro vera Forza sta nella loro capacità di attingere al potere della loro Divinità, per aumentare il proprio valore o quello dei propri alleati in battaglia, per vessare i nemici con Magie Divine, o per soccorrere i compagni che hanno bisogno delle loro cure.\n\nI loro poteri sono influenzati dalla loro fede, e tutti i chierici focalizzano la loro fede su una fonte divina. I chierici venerano per lo più una Divinità specifica, ma alcuni onorano un concetto di fede astratto che reputano degno di Devozione, come la guerra, la morte, la giustizia o la conoscenza (chiedete al vostro GM se preferite questo percorso invece che scegliere una divinità specifica).',
  },
  hitDie: 8,
  bab: 'three-quarters',
  saves: { fort: 'good', ref: 'poor', will: 'good' },
  skillsPerLevel: 2,
  classSkills: ['appraise','craft_alchemy','diplomacy','heal','knowledge_arcana','knowledge_history','knowledge_nobility','knowledge_planes','knowledge_religion','linguistics','perception','profession','sense_motive','spellcraft'],
  armorProficiencies: ['light', 'medium', 'shield'],
  weaponProficiencies: { groups: ['simple'], weapons: [], deityWeapon: true },
  spellcasting: {
    type: 'prepared',
    ability: 'wis',
    school: 'divine',
    progression: 'full',
    slots: Object.fromEntries(CLERIC_SLOTS.map((s, i) => [i + 1, s])),
    spellList: CLERIC_SPELLS,
    maxSpellLevel: 9,
    bonusSpellsFromAbility: true,
  },
  features: [
    { level: 1, name: 'Aura', description: 'Emana un\'aura potente legata all\'allineamento della divinità.', type: 'Ex' },
    { level: 1, name: 'Incantesimi', description: 'Lancia incantesimi divini della lista del chierico. Uno slot di dominio per ogni livello di incantesimo dal 1°, per un incantesimo di uno dei due domini.' },
    { level: 1, name: 'Dominio (1°)', group: DOMAINS, step: 'classChoices', description: 'Sceglie il primo dominio dalla lista della divinità. Ottiene i suoi poteri e i suoi incantesimi di dominio.', choices: DOMAIN_NAMES, choiceType: 'class_list' },
    { level: 1, name: 'Dominio (2°)', group: DOMAINS, step: 'classChoices', description: 'Sceglie il secondo dominio dalla lista della divinità. Ottiene i suoi poteri e i suoi incantesimi di dominio.', choices: DOMAIN_NAMES, choiceType: 'class_list' },
    { level: 1, name: 'Canalizzare Energia', description: 'Libera un\'esplosione di energia divina da 1d6 entro 9 m. Guarisce le creature vive o danneggia i non-morti in base all\'allineamento. Il dado aumenta di 1d6 ogni 2 livelli. Usa (3+CHA mod) volte/giorno.', type: 'Su' },
    { level: 1, name: 'Incanalamento Spontaneo', description: 'Un chierico Buono/Neutro può convertire qualsiasi incantesimo preparato in un incantesimo di Cura dello stesso livello; uno Malvagio in Infliggi Danni.' },
    { level: 5, name: 'Canalizzare Energia (3d6)', description: 'Il dado del Canalizzare Energia sale a 3d6.', type: 'Su' },
    { level: 7, name: 'Canalizzare Energia (4d6)', description: 'Il dado del Canalizzare Energia sale a 4d6.', type: 'Su' },
    { level: 9, name: 'Canalizzare Energia (5d6)', description: 'Il dado del Canalizzare Energia sale a 5d6.', type: 'Su' },
    { level: 11, name: 'Canalizzare Energia (6d6)', description: 'Il dado del Canalizzare Energia sale a 6d6.', type: 'Su' },
    { level: 13, name: 'Canalizzare Energia (7d6)', description: 'Il dado del Canalizzare Energia sale a 7d6.', type: 'Su' },
    { level: 15, name: 'Canalizzare Energia (8d6)', description: 'Il dado del Canalizzare Energia sale a 8d6.', type: 'Su' },
    { level: 17, name: 'Canalizzare Energia (9d6)', description: 'Il dado del Canalizzare Energia sale a 9d6.', type: 'Su' },
    { level: 19, name: 'Canalizzare Energia (10d6)', description: 'Il dado del Canalizzare Energia sale a 10d6.', type: 'Su' },
  ],
};
