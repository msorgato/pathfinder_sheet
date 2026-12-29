import type { ClassDefinition, ClassOption } from '../../types';
import { BARD_SLOTS, BARD_KNOWN } from '../spellSlots';
import { DOMAINS } from '../domains';

const INQUISITOR_SPELLS = ['id_inquisitor'];

const INQUISITIONS: ClassOption[] = [
  { name: 'Inquisizione dell\'Ammazzaincantesimi', description: 'Dirompente come talento bonus; sconfitto un nemico, +2 sacro o profano alla CA, che può spendere per rendere Barcollante un incantatore arcano colpito.' },
  { name: 'Inquisizione della Collera', description: 'Replica Riprovevole (un attacco in mischia immediato dopo essere colpito, 1 volta al giorno) e dal 6° livello l\'Ira del barbaro.' },
  { name: 'Inquisizione della Conversione', description: 'Usa la Saggezza per Diplomazia, Intimidire e Raggirare; dall\'8° livello Parola Influente domina una creatura per 1 minuto.' },
  { name: 'Inquisizione del Crimine', description: 'Mente Criminale instilla impulsi criminali con un tocco; dall\'8° livello talenti bonus per Rubare.' },
  { name: 'Inquisizione dell\'Eresia', description: 'Usa la Saggezza per Intimidire e Raggirare, dal 4° livello tira due volte Diplomazia, Furtività o Raggirare e dall\'8° scaglia una maledizione.' },
  { name: 'Inquisizione del Fato', description: 'Presagio una volta al giorno; dall\'8° livello il responso concede un beneficio fino alla fine del prossimo combattimento.' },
  { name: 'Inquisizione del Fervore', description: 'Fuoco della Fede lancia un getto di fiamme sacre o profane; dall\'8° livello Azione Fervente concede un attacco o un incantesimo come azione veloce.' },
  { name: 'Inquisizione della Giustizia', description: '+4 alle conferme dei critici proprie e degli alleati vicini; dal 6° livello catene spettrali condividono i danni con un avversario.' },
  { name: 'Inquisizione dell\'Illuminazione', description: 'Tocco Illuminante concede un bonus a un tiro salvezza o a una prova; dal 4° livello un\'aura di luce dà +2 alle prove di abilità degli alleati.' },
  { name: 'Inquisizione dell\'Imprigionamento', description: 'I colpi critici possono intralciare il bersaglio; dall\'8° livello Prigione Divina blocca un mostro.' },
  { name: 'Inquisizione dell\'Oblio', description: 'Ancora Vitale aiuta i morenti a stabilizzarsi; dall\'8° livello uno sguardo causa Regressione Mentale.' },
  { name: 'Inquisizione dell\'Ordine', description: 'Manto Contro il Caos dà Protezione dal Caos; dall\'8° livello Ordine di Comando usa Comando Superiore su un bersaglio.' },
  { name: 'Inquisizione della Persistenza', description: 'Inseguire come talento bonus e velocità aumentata di 3 m; dal 6° livello può curarsi e rimuovere una condizione.' },
  { name: 'Inquisizione della Polvere Nera', description: 'Armaiolo e competenza nelle armi da fuoco come talenti bonus; gli incantatori colpiti rischiano –4 alla concentrazione.' },
  { name: 'Inquisizione dei Segreti', description: 'Scambia tra loro gli effetti degli incantesimi di individuazione di ansie, desideri e pensieri; dall\'8° livello è protetto da Anti-individuazione.' },
  { name: 'Inquisizione delle Tattiche', description: 'Rinunciando alle proprie azioni dona Velocità a un alleato; dall\'8° livello aggiunge con gli alleati la Saggezza all\'iniziativa.' },
  { name: 'Inquisizione della Tortura', description: '+2 a Intimidire e Tocco di Affaticamento; dall\'8° livello +4 per confermare un critico.' },
  { name: 'Inquisizione del Valore', description: 'Tocco di Fermezza usa Rimuovi Paura; dall\'8° livello è immune alla paura.' },
  { name: 'Inquisizione della Vendetta', description: 'Castigo Divino colpisce un bersaglio con un incidente da 1d6 danni; dall\'8° livello un ultimo attacco prima di cadere sotto 0 PF.' },
  { name: 'Inquisizione della Verità', description: 'Vero Corso della Giustizia concede un bonus a un tiro; dall\'8° livello chi è in lotta con l\'inquisitore subisce Zona di Verità.' },
  { name: 'Inquisizione dello Zelo', description: 'Si cura quando è ridotto a 0 PF; dall\'8° livello tratta i membri di una religione rivale come Nemico Prescelto.' },
];

/** A domain grants only its powers: no domain spells or slots. */
const DOMAIN_OR_INQUISITION: ClassOption[] = [
  ...DOMAINS.map(d => ({
    name: d.name,
    description: `${d.intro} Poteri: ${d.powers.map(p => p.name).join(', ')}.`,
  })),
  ...INQUISITIONS,
];

export const INQUISITOR: ClassDefinition = {
  id: 'inquisitor',
  name: 'Inquisitore',
  description: 'Un cacciatore dei nemici della fede, tra giudizi divini e incantesimi.',
  category: 'advanced',
  lore: {
    intro: 'Arcigno e deciso, l\'inquisitore stana i nemici della fede, usando l\'inganno e l\'astuzia quando rettitudine e purezza non bastano. Anche se gli inquisitori sono devoti ad una divinità, sono al di sopra di molte delle normali regole e convenzioni della chiesa. Rispondono solo alla loro divinità ed al loro senso di giustizia e sono disposti ad adottare misure estreme per raggiungere i loro scopi.',
    role: 'Gli inquisitori tendono a spostarsi da un luogo all\'altro, dando la caccia ai nemici ed indagando sulle minacce. Di conseguenza, spesso viaggiano con altri, se non altro per mascherare la loro presenza. Gli inquisitori lavorano con i membri della loro fede ogni qualvolta possibile, ma anche questi alleati non sono al di sopra del sospetto.',
  },
  hitDie: 8,
  bab: 'three-quarters',
  saves: { fort: 'good', ref: 'poor', will: 'good' },
  skillsPerLevel: 6,
  classSkills: ['bluff','climb','craft_alchemy','craft_armor','craft_weapons','diplomacy','disguise','heal','intimidate','knowledge_arcana','knowledge_dungeoneering','knowledge_nature','knowledge_planes','knowledge_religion','perception','profession','ride','sense_motive','spellcraft','stealth','survival','swim'],
  armorProficiencies: ['light', 'medium', 'shield'],
  weaponProficiencies: {
    groups: ['simple'],
    weapons: ['arco-corto', 'arco-corto-composito', 'arco-lungo', 'arco-lungo-composito', 'balestra-a-mano', 'balestra-a-ripetizione-a-mano', 'balestra-a-ripetizione-leggera', 'balestra-a-ripetizione-pesante'],
    deityWeapon: true,
  },
  spellcasting: {
    type: 'spontaneous',
    ability: 'wis',
    school: 'divine',
    progression: 'medium',
    slots: Object.fromEntries(BARD_SLOTS.map((s, i) => [i + 1, s])),
    spellsKnown: Object.fromEntries(BARD_KNOWN.map((s, i) => [i + 1, s])),
    spellList: INQUISITOR_SPELLS,
    maxSpellLevel: 6,
    bonusSpellsFromAbility: true,
  },
  features: [
    { level: 1, name: 'Dominio o Inquisizione', description: 'Sceglie un dominio tra quelli della divinità, oppure un\'inquisizione. Il livello da inquisitore vale come livello da chierico per i poteri; non si ottengono incantesimi né slot di dominio.', choices: DOMAIN_OR_INQUISITION.map(o => o.name), options: DOMAIN_OR_INQUISITION, choiceType: 'class_list' },
    { level: 1, name: 'Giudizio', description: '1 volta al giorno, come azione veloce, pronuncia un giudizio valido fino alla fine del combattimento: Distruzione, Giustizia, Guarigione, Penetrante, Protezione, Punizione, Purezza, Recupero o Resistenza.', type: 'Su' },
    { level: 1, name: 'Conoscenza dei Mostri', description: 'Aggiunge il modificatore di SAG, oltre a quello di INT, alle prove di Conoscenze per identificare le creature.', type: 'Ex' },
    { level: 1, name: 'Orazioni', description: 'Conosce orazioni, che non consumano slot.' },
    { level: 1, name: 'Sguardo Austero', description: 'Bonus morale a Intimidire e Intuizione pari a metà del livello (minimo +1).', type: 'Ex' },
    { level: 2, name: 'Iniziativa Astuta', description: 'Aggiunge il modificatore di SAG alle prove di iniziativa.', type: 'Ex' },
    { level: 2, name: 'Individuazione dell\'Allineamento', description: 'Usa a volontà Individuazione del Bene, del Caos, della Legge o del Male, una alla volta.', type: 'Sp' },
    { level: 2, name: 'Seguire Tracce', description: 'Aggiunge metà del livello alle prove di Sopravvivenza per seguire o identificare tracce.', type: 'Ex' },
    { level: 3, name: 'Tattiche Solitarie', description: 'Per ottenere i bonus dei propri talenti di squadra, gli alleati contano come se li possedessero.', type: 'Ex' },
    { level: 3, name: 'Talento di Squadra', description: 'Ottiene un talento di squadra bonus, di cui deve soddisfare i prerequisiti. Può cambiare l\'ultimo ottenuto come azione standard, un numero di volte al giorno pari al mod SAG.' },
    { level: 4, name: 'Giudizio 2/giorno', description: 'Può usare Giudizio 2 volte al giorno.', type: 'Su' },
    { level: 5, name: 'Anatema', description: 'Come azione veloce dà all\'arma la capacità Anatema contro un tipo di creatura, per un numero di round al giorno pari al livello.', type: 'Su' },
    { level: 5, name: 'Rivela Bugie', description: 'Con un\'azione immediata usa Rivela Bugie, per un numero di round al giorno pari al livello.', type: 'Sp' },
    { level: 6, name: 'Talento di Squadra', description: 'Ottiene un talento di squadra bonus, di cui deve soddisfare i prerequisiti. Può cambiare l\'ultimo ottenuto come azione standard, un numero di volte al giorno pari al mod SAG.' },
    { level: 7, name: 'Giudizio 3/giorno', description: 'Può usare Giudizio 3 volte al giorno.', type: 'Su' },
    { level: 8, name: 'Secondo Giudizio', description: 'Ogni uso di Giudizio attiva due giudizi diversi.', type: 'Ex' },
    { level: 9, name: 'Talento di Squadra', description: 'Ottiene un talento di squadra bonus, di cui deve soddisfare i prerequisiti. Può cambiare l\'ultimo ottenuto come azione standard, un numero di volte al giorno pari al mod SAG.' },
    { level: 10, name: 'Giudizio 4/giorno', description: 'Può usare Giudizio 4 volte al giorno.', type: 'Su' },
    { level: 11, name: 'Prestante', description: 'Superato un tiro salvezza su Tempra o Volontà con effetto ridotto, evita del tutto l\'effetto, se indossa al massimo un\'armatura media.', type: 'Ex' },
    { level: 12, name: 'Talento di Squadra', description: 'Ottiene un talento di squadra bonus, di cui deve soddisfare i prerequisiti. Può cambiare l\'ultimo ottenuto come azione standard, un numero di volte al giorno pari al mod SAG.' },
    { level: 12, name: 'Anatema Maggiore', description: 'Il danno bonus di Anatema sale a 4d6.', type: 'Su' },
    { level: 13, name: 'Giudizio 5/giorno', description: 'Può usare Giudizio 5 volte al giorno.', type: 'Su' },
    { level: 14, name: 'Sfruttare Debolezze', description: 'I critici ignorano la riduzione del danno e sospendono la rigenerazione; i danni da energia contro chi è vulnerabile hanno +1 per dado.', type: 'Ex' },
    { level: 15, name: 'Talento di Squadra', description: 'Ottiene un talento di squadra bonus, di cui deve soddisfare i prerequisiti. Può cambiare l\'ultimo ottenuto come azione standard, un numero di volte al giorno pari al mod SAG.' },
    { level: 16, name: 'Giudizio 6/giorno', description: 'Può usare Giudizio 6 volte al giorno.', type: 'Su' },
    { level: 16, name: 'Terzo Giudizio', description: 'Ogni uso di Giudizio attiva tre giudizi diversi.', type: 'Ex' },
    { level: 17, name: 'Uccisore', description: 'Uno dei giudizi attivati è considerato di 5 livelli superiore.', type: 'Ex' },
    { level: 18, name: 'Talento di Squadra', description: 'Ottiene un talento di squadra bonus, di cui deve soddisfare i prerequisiti. Può cambiare l\'ultimo ottenuto come azione standard, un numero di volte al giorno pari al mod SAG.' },
    { level: 19, name: 'Giudizio 7/giorno', description: 'Può usare Giudizio 7 volte al giorno.', type: 'Su' },
    { level: 20, name: 'Vero Giudizio', description: 'Come azione veloce sferra un attacco contro un nemico: se colpisce, il bersaglio supera un TS su Tempra o muore. Riutilizzabile dopo 1d4 round.', type: 'Su' },
  ],
};
