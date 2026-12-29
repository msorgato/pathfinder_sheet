import type { ClassOption } from '../../types';

const PERFORM = ['perform_act', 'perform_dance', 'perform_oratory', 'perform_sing', 'perform_string'];

/** Orders of the cavalier, open to the samurai too. */
export const ORDERS: ClassOption[] = [
  {
    name: "Ordine dell'Aspide",
    description: "Sfida: +1 morale (aumenta ogni 4 livelli) a colpire e ai danni se il bersaglio è intralciato, esausto, affaticato, fiancheggiato, nauseato, prono, scosso, barcollante o senza bonus di Destrezza alla CA. Capacità: Indiscriminato (2°: demoralizza anche con gli alleati e sfrutta la condizione di scosso), Comanda i Miti (8°: gli alleati scossi contano come se avessero i suoi talenti di squadra), Meglio Te che Me (15°: usa un alleato adiacente come copertura).",
    classSkills: ['knowledge_local', 'sleight_of_hand'],
  },
  {
    name: "Ordine della Bestia",
    description: "Sfida: la cavalcatura ottiene +1 di circostanza (aumenta ogni 4 livelli) a colpire in mischia il bersaglio minacciato dal cavaliere. Capacità: Empatia Selvatica (2°, come il druido), Forma Selvatica della Cavalcatura (8°: trasforma la cavalcatura in un altro animale e, dal 15°, in un drago), Carica Feroce (15°: demoralizza in carica e rende spaventato il bersaglio).",
    classSkills: ['knowledge_nature', 'survival'],
  },
  {
    name: "Ordine della Cockatrice",
    description: "Sfida: +1 morale (aumenta ogni 4 livelli) ai danni finché è l'unico a minacciare il bersaglio. Capacità: Spaccone (2°: Maestria Intimorente bonus e +2 a colpire i demoralizzati), Ruba Gloria (8°: attacco di opportunità sui critici altrui), Momento di Trionfo (15°: 1/giorno bonus pari a Carisma a tiri e CA per 1 round, critici confermati).",
    classSkills: [...PERFORM, 'appraise'],
  },
  {
    name: "Ordine del Drago",
    description: "Sfida: gli alleati ottengono +1 di circostanza (aumenta ogni 4 livelli) a colpire in mischia il bersaglio minacciato dal cavaliere. Capacità: Aiutare Alleati (2°: Aiutare un Altro concede +3, e di più dall'8°), Strategia (8°: bonus a CA, colpire o movimento agli alleati), Agire Come Uno (15°: il cavaliere e gli alleati si muovono e attaccano insieme).",
    classSkills: ['perception', 'survival'],
  },
  {
    name: "Ordine del Leone",
    description: "Sfida: +1 di schivare (aumenta ogni 4 livelli) alla CA contro il bersaglio. Capacità: Richiamo del Leone (2°: incoraggia gli alleati contro la paura e a colpire), Per il Re (8°: bonus pari a Carisma a colpire e ai danni degli alleati per 1 round), Scudo del Vassallo (15°: +2 di scudo alla CA degli alleati adiacenti e può attirare su di sé i loro attacchi).",
    classSkills: ['knowledge_local', 'knowledge_nobility'],
  },
  {
    name: "Ordine della Frusta",
    description: "Sfida: +1 morale (aumenta ogni 4 livelli, massimo +5) ai danni in mischia se ha ferito il bersaglio nel round precedente; richiede allineamento malvagio. Capacità: Schiocco di Frusta (2°: Maestria con la Frusta bonus, può rendere scosso), Ispirare Dolore (8°: gli alleati infliggono danni non letali senza penalità e con +2), Asserire l'Autorità (15°: attacchi di opportunità contro chi colpisce lui o i suoi servitori).",
    classSkills: ['knowledge_local', 'knowledge_nobility'],
  },
  {
    name: "Ordine della Rosa Blu",
    description: "Sfida: +1 morale (aumenta ogni 4 livelli, massimo +5) a colpire un bersaglio intelligente a cui ha offerto la resa. Capacità: Piatto della Lama (2°: danni non letali senza penalità e con +2), Pace Interiore (8°: ignora danni pari al livello più Carisma), Scudo di Lame (15°: in difesa totale protegge gli alleati adiacenti e può deviare un attacco).",
    classSkills: ['knowledge_nobility', 'knowledge_history'],
  },
  {
    name: "Ordine dello Scudo",
    description: "Sfida: +1 morale (aumenta ogni 4 livelli) a colpire per 1 minuto se il bersaglio attacca qualcun altro. Capacità: Risoluto (2°: in armatura pesante converte danni letali in non letali), Arrestare l'Ondata (8°: Impedire il Movimento bonus), Proteggere i Deboli (15°: si muove e attacca come azione immediata).",
    classSkills: ['knowledge_local', 'heal'],
  },
  {
    name: "Ordine del Sigillo",
    description: "Sfida: spingere o sbilanciare gratuito quando effettua un attacco completo contro il bersaglio. Capacità: Custode (2°: +2 morale nel difendere il luogo o il segreto scelto), Non Mi Smuoverete di un Passo (8°: +2 di schivare alla DMC se non si sposta), Assalto Incapacitante (15°: attacco singolo seguito da una spinta potenziata).",
    classSkills: ['disable_device', 'linguistics'],
  },
  {
    name: "Ordine della Spada",
    description: "Sfida: +1 morale (aumenta ogni 4 livelli) a colpire il bersaglio mentre è in sella. Capacità: Sul Mio Onore (2°: +2 morale a un tiro salvezza finché mantiene l'allineamento scelto), Padronanza in Sella (8°: benefici in carica e un talento bonus da sella), Sfida del Cavaliere (15°: 1/giorno Carisma a colpire e ai danni contro il bersaglio).",
    classSkills: ['knowledge_nobility', 'knowledge_religion'],
  },
  {
    name: "Ordine della Stella",
    description: "Sfida: +1 morale (aumenta ogni 4 livelli) ai tiri salvezza mentre minaccia il bersaglio. Capacità: Vocazione (2°: preghiera che aggiunge Carisma a un tiro; il livello conta a metà per incanalare energia e imposizione delle mani), Per la Fede (8°: Carisma a colpire, metà agli alleati della stessa fede), Castigo (15°: attacchi di opportunità contro chi attacca i fedeli).",
    classSkills: ['heal', 'knowledge_religion'],
  },
  {
    name: "Ordine della Stella d'Oriente",
    description: "Sfida: +1 di schivare alla CA e +1 cognitivo ai tiri salvezza contro il bersaglio (aumentano ogni 4 livelli), con armatura leggera e carico leggero; concede Sensitività Parapsichica come talento bonus. Capacità: Guardingo (2°: RD 1/— e +2 ai tiri salvezza in difensiva), Penetrare la Guardia (8°: ignora la penalità sul primo attacco in difensiva), Un Solo Obiettivo (15°: estende i benefici alla cavalcatura).",
    classSkills: ['knowledge_arcana', 'knowledge_planes'],
  },
  {
    name: "Ordine del Sudario",
    description: "Sfida: contro i non morti +1 morale (aumenta ogni 4 livelli) a colpire per 1 minuto. Capacità: Scudo Spirituale (2°: Carisma come bonus di deviazione alla CA), Distruttore di Non Morti (8°: supera la riduzione del danno dei non morti), Ergersi Contro l'Oscurità (15°: attacchi di opportunità contro i non morti e difesa dai loro critici).",
    classSkills: ['knowledge_local', 'knowledge_religion'],
  },
  {
    name: "Ordine del Tomo",
    description: "Sfida: +2 ai tiri salvezza contro incantesimi e capacità magiche del bersaglio e +2 a Intuizione e Raggirare che lo coinvolgono. Capacità: Conoscenza Specifica (2°: Conoscenze arcane o religioni), Conoscenza Poderosa (8°: lancia incantesimi da pergamena), Conoscenza Difensiva (15°: protegge gli alleati adiacenti dagli incantesimi del bersaglio).",
    classSkills: ['knowledge_arcana', 'knowledge_religion', 'linguistics'],
  },
  {
    name: "Ordine della Zampa (Halfling)",
    description: "Solo per halfling con cane o lupo come cavalcatura; sfida: la cavalcatura ottiene +1 di schivare (aumenta ogni 4 livelli) alla CA mentre è montata e minaccia il bersaglio. Capacità: Avvertire il Pericolo (2°: gli alleati possono ripetere un tiro salvezza), Ferocia Canina (8°: manovre della cavalcatura potenziate e un talento bonus), Sterminatore di Giganti (15°: danni extra ai bersagli molto più grandi).",
    classSkills: ['knowledge_nature', 'survival'],
  },
];

/** Orders described on the samurai page, followed by those of the cavalier. */
export const SAMURAI_ORDERS: ClassOption[] = [
  {
    name: "Ordine del Samurai",
    description: "Sfida: riduzione del danno 1/— (aumenta ogni 4 livelli) contro il bersaglio. Capacità: Onore in Tutte le Cose (2°: +4 morale a una prova di abilità o a un tiro salvezza), Via del Samurai (8°: spende un uso di fermezza per tirare tre volte e tenere il migliore), Colpo Accurato (15°: 1/giorno minaccia di critico con danni massimi che ignora la riduzione del danno).",
    classSkills: ['knowledge_nobility', 'knowledge_history'],
  },
  {
    name: "Ronin",
    description: "Sfida: +1 morale a colpire e +1 di schivare alla CA (aumentano ogni 4 livelli) contro chi lo ha bersagliato con preda, punire, sfida o simili. Capacità: Fiducia in Se Stesso (2°: nuovo tiro salvezza su Volontà), Senza Padrone (8°: 1 volta per combattimento evita di cadere, ripete una conferma di critico o prende 10), Destino Prescelto (15°: tira due volte contro charme e compulsione e 1/giorno considera un d20 un 20 naturale).",
    classSkills: ['knowledge_local', 'survival'],
  },
  ...ORDERS,
];
