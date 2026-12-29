import type { ClassDefinition, ClassOption } from '../../types';
import { MOUNTS } from './cavalier';
import { SAMURAI_ORDERS } from './orders';

const EXPERT_WEAPONS: ClassOption[] = ['Arco Lungo', 'Katana', 'Naginata', 'Wakizashi'].map(name => ({
  name,
  description: "Si estrae come azione gratuita, +2 per confermare i critici, e i livelli da samurai si sommano a quelli da guerriero per i talenti specifici di quest'arma.",
}));

export const SAMURAI: ClassDefinition = {
  id: 'samurai',
  name: 'Samurai',
  description: 'Un combattente legato a un codice d\'onore, maestro della lama, dell\'arco e del cavallo.',
  category: 'alternative',
  incompatibleWith: ['cavalier'],
  lore: {
    intro: 'Pochi combattenti sono più dediti all\'onore e al codice del guerriero di un samurai. Addestrato fin dalla tenera età nell\'arte della guerra e legato da giuramento al servizio di un signore, il samurai occupa una posizione di potere e rispetto in molte terre, spesso fungendo da portavoce e giustiziere del nobile locale. Il samurai prende il suo addestramento con zelo, imparando la via della lama (in genere una Katana), dell\'arco e del cavallo. Alcuni imparano a usare efficacemente le armi da fuoco, se disponibili. Il samurai spesso è il più fidato combattente al servizio del suo signore. In lui la gente comune vede onore e sacrificio. È un combattente onorevole, devoto al reame e ai capi che lo governano.',
    role: 'Sebbene generalmente abbia giurato di prestare servizio presso un signore, un samurai è libero di scegliere come svolgerlo. Per questo, talvolta è possibile trovare un samurai con altri avventurieri, mentre combatte i nemici del suo padrone. Altri samurai diventano ronin, sforzandosi di servire un ideale senza dovere fedeltà a un signore. In entrambi i casi, il samurai costituisce un alleato potente, capace di resistere a quasi tutto mentre abbatte i suoi nemici con precisione letale. Il samurai è una classe alternativa della classe base del cavaliere.',
  },
  hitDie: 10,
  bab: 'full',
  saves: { fort: 'good', ref: 'poor', will: 'poor' },
  skillsPerLevel: 4,
  classSkills: ['bluff', 'climb', 'craft_alchemy', 'craft_armor', 'craft_weapons', 'diplomacy', 'handle_animal', 'intimidate', 'profession', 'ride', 'sense_motive', 'swim'],
  armorProficiencies: ['light', 'medium', 'heavy', 'shield'],
  weaponProficiencies: { groups: ['simple', 'martial'], weapons: ['katana', 'naginata', 'wakizashi'] },
  features: [
    { level: 1, name: 'Cavalcatura', description: "Ottiene un destriero fedele, che funziona come il compagno animale di un druido del suo livello; in sella non subisce penalità di armatura a Cavalcare.", type: 'Ex', choiceType: 'class_list', options: MOUNTS, choices: MOUNTS.map(o => o.name) },
    { level: 1, name: 'Ordine', description: "Entra in un ordine, che concede bonus alla sfida, abilità di classe e capacità speciali e impone degli editti.", type: 'Ex', choiceType: 'class_list', options: SAMURAI_ORDERS, choices: SAMURAI_ORDERS.map(o => o.name) },
    { level: 1, name: 'Fermezza', description: "1/giorno, più 1 ogni due livelli oltre il 1°: rimuove condizioni, permette di restare cosciente sotto 0 PF o di tirare due volte un TS su Tempra o Volontà. Sconfiggere il bersaglio della sfida recupera un uso.", type: 'Ex' },
    { level: 1, name: 'Sfida (1/giorno)', description: "Come azione veloce sfida un nemico in vista: danni extra in mischia pari al livello, -2 alla CA contro gli altri. L'ordine aggiunge un ulteriore effetto.", type: 'Ex' },
    { level: 2, name: "Capacità dell'Ordine (1)", description: "Ottiene la capacità di 2° livello del proprio ordine.", type: 'Ex' },
    { level: 3, name: "Esperto dell'Arma", description: "Sceglie un'arma: la estrae come azione gratuita, ha +2 per confermare i critici e i suoi livelli contano da guerriero per i talenti specifici di quell'arma.", type: 'Ex', choiceType: 'class_list', options: EXPERT_WEAPONS, choices: EXPERT_WEAPONS.map(o => o.name) },
    { level: 4, name: 'Arciere in Sella', description: "Con armi a distanza subisce solo -2 se la cavalcatura effettua un movimento doppio e -4 se corre.", type: 'Ex' },
    { level: 4, name: 'Sfida (2/giorno)', description: "Può sfidare due volte al giorno.", type: 'Ex' },
    { level: 5, name: 'Stendardo', description: "Gli alleati entro 18 metri che vedono lo stendardo hanno +2 morale ai TS contro paura e +1 a colpire in carica; i bonus aumentano di 1 al 10° livello e ogni 5 successivi.", type: 'Ex' },
    { level: 6, name: 'Talento Bonus (1)', description: "Ottiene un talento di combattimento bonus, di cui soddisfi i prerequisiti.", choiceType: 'combat_feat' },
    { level: 7, name: 'Sfida (3/giorno)', description: "Può sfidare tre volte al giorno.", type: 'Ex' },
    { level: 8, name: "Capacità dell'Ordine (2)", description: "Ottiene la capacità di 8° livello del proprio ordine.", type: 'Ex' },
    { level: 9, name: 'Fermezza Superiore', description: "Spende un uso di fermezza per trattare un critico confermato contro di lui come un colpo normale.", type: 'Ex' },
    { level: 10, name: 'Sfida (4/giorno)', description: "Può sfidare quattro volte al giorno.", type: 'Ex' },
    { level: 11, name: 'Resistenza Onorevole', description: "1/giorno (2 dal 16°) contro il bersaglio della sfida: immune alla paura, non sviene sotto 0 PF e può spendere fermezza per ripetere un TS. Se si ritira non può sfidare per 24 ore.", type: 'Ex' },
    { level: 12, name: 'Sfida Impegnativa', description: "Il bersaglio della sfida, se nell'area minacciata, subisce -2 alla CA contro gli attacchi altrui.", type: 'Ex' },
    { level: 12, name: 'Talento Bonus (2)', description: "Ottiene un talento di combattimento bonus, di cui soddisfi i prerequisiti.", choiceType: 'combat_feat' },
    { level: 13, name: 'Sfida (5/giorno)', description: "Può sfidare cinque volte al giorno.", type: 'Ex' },
    { level: 14, name: 'Stendardo Superiore', description: "Gli alleati entro 18 metri hanno +2 morale ai TS contro charme e compulsione; sventolando lo stendardo concede un TS addizionale contro incantesimi ed effetti.", type: 'Ex' },
    { level: 15, name: "Capacità dell'Ordine (3)", description: "Ottiene la capacità di 15° livello del proprio ordine.", type: 'Ex' },
    { level: 16, name: 'Sfida (6/giorno)', description: "Può sfidare sei volte al giorno.", type: 'Ex' },
    { level: 17, name: 'Fermezza Pura', description: "Con almeno due usi di fermezza rimasti, li spende tutti per evitare la morte, restando stabile a -1 PF o meno.", type: 'Ex' },
    { level: 18, name: 'Talento Bonus (3)', description: "Ottiene un talento di combattimento bonus, di cui soddisfi i prerequisiti.", choiceType: 'combat_feat' },
    { level: 19, name: 'Sfida (7/giorno)', description: "Può sfidare sette volte al giorno.", type: 'Ex' },
    { level: 20, name: 'Resistenza Finale', description: "Quando sfida: le armi gli infliggono danni minimi salvo critico, resta cosciente sotto 0 PF e solo il bersaglio della sfida può ucciderlo con un'arma.", type: 'Ex' },
  ],
};
