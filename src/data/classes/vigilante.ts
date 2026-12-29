import type { ClassDefinition, ClassOption } from '../../types';

const SAVE_DC = 'CD 10 + ½ livello + mod CAR';

const t = (name: string, description: string, extra: Partial<ClassOption> = {}): ClassOption =>
  ({ name, description, ...extra });

const SPECIALIZATIONS: ClassOption[] = [
  t('Vendicatore', "Il bonus di attacco base è pari al livello da vigilante, al posto di quello della tabella, e si somma normalmente a quello di altre classi o dei Dadi Vita razziali. La scelta non può essere modificata.", { bab: 'full' }),
  t('Persecutore', "Attacco Nascosto: +1d8 danni da precisione al 1° livello, +1d8 al 3° e ogni 2 livelli successivi (10d8 al 19°), in mischia o a distanza entro 9 m, contro avversari inconsapevoli della sua presenza, che lo considerano un alleato o Impreparati per Apparizione Sorprendente. Contro bersagli fiancheggiati o privati del bonus di Destrezza i dadi scendono a d4; funziona contro l'Occultamento ma non contro quello Totale. A un attacco nascosto si applica una sola dote con asterisco, e solo contro un avversario inconsapevole o che lo considera un alleato, salvo diversa indicazione. La scelta non può essere modificata."),
];

const SOCIAL_TALENTS: ClassOption[] = [
  t('Aiutante Fedele', "Dei fedeli aiutanti raccolgono informazioni (bonus di ½ livello a Diplomazia nell'area di Rinomanza), coprono le due identità e svolgono azioni minori. Richiede Rinomanza.", { minLevel: 3 }),
  t('Cambio Rapido', "Cambia identità con un'azione di movimento, senza tempo extra per sistemarsi. Richiede Cambio Veloce.", { minLevel: 13 }),
  t('Cambio Veloce', "Cambia identità con un'azione di round completo; chi conosce entrambe le identità può riconoscerlo (prova di Camuffare), a meno di spendere un round extra.", { minLevel: 7 }),
  t('Canarino', 'Imita quasi qualsiasi voce, verso animale o effetto sonoro, anche a distanza, in modo simile a Suono Fantasma, Ventriloquio e Alterazione Vocale.', { minLevel: 5 }),
  t('Collezionista di Pettegolezzi', "Raccoglie in 1d2 ore le informazioni che richiederebbero 1d4 ore. Con Rinomanza, nella sua area bastano 1d4 × 10 minuti, o nessun tempo se supera la CD di 20 o più."),
  t('Doppio Turno', "L'identità sociale è quella di un artigiano o professionista: bastano 6 ore al giorno di lavoro, o 4 per ogni abilità scelta con Grazia Sociale. Richiede un'identità sociale appropriata all'abilità."),
  t('Grazia Sociale', "+4 di circostanza nell'identità sociale a un'abilità basata su INT, SAG o CAR, esclusi Percezione e Utilizzare Congegni Magici. Al 5° livello e ogni 4 successivi sceglie un'altra abilità."),
  t('Innocenza Simulata', "Nell'area di Rinomanza l'identità sociale ha un effetto non magico identico all'incantesimo Innocenza. Richiede Rinomanza.", { minLevel: 5 }),
  t('In Voga', "I beni creati con l'Artigianato scelto con Grazia Sociale valgono 1/3 in più e la Professione scelta rende il doppio. Richiede Doppio Turno e Grazia Sociale.", { minLevel: 5 }),
  t('Molti Aspetti', "Può assumere un'Identità Mondana generica, di allineamento Neutrale, con +20 a Camuffare per sembrare un comune membro della sua razza. Finché la usa non si può individuarlo nelle altre due identità, di cui non ha i benefici.", { minLevel: 5 }),
  t('Preceduto dalla Fama', 'Bastano 4 ore per trasferire la Rinomanza in una nuova area. Richiede Rinomanza Incredibile e Ritorno Trionfante.', { minLevel: 13 }),
  t('Privilegi da Celebrità', "Nell'area di Rinomanza ottiene gratis vitto, alloggio e piccoli doni ed evita tasse e tangenti fino a 1 mo (10 mo e doni da 5 mo con Rinomanza Maggiore, 100 mo e doni da 25 mo con Incredibile). Richiede Rinomanza.", { minLevel: 5 }),
  t('Qualsiasi Identità', "Con Uomo Qualunque può camuffarsi da qualsiasi individuo specifico; le divinazioni su chi non può essere individuato trovano lui. Richiede Uomo Qualunque.", { minLevel: 17 }),
  t('Rifugio Sicuro', "Stabilisce un rifugio nell'area di Rinomanza (cubo di 3 m di lato per livello) protetto dalle localizzazioni, con protezioni maggiori al 7° e 13° livello. Senza Rinomanza può sceglierlo ovunque, ma non spostarlo."),
  t('Rinomanza', "Con una settimana di socializzazione in una comunità di circa 200 abitanti, nell'identità sociale l'atteggiamento iniziale dei PNG almeno Indifferenti migliora di un passo. Da vigilante, entro 1,5 km per livello dalla comunità, ha +4 di circostanza a Intimidire."),
  t('Rinomanza Maggiore', 'La Rinomanza copre una comunità fino a 5.000 abitanti, o due fino a 2.000, e il bonus a Intimidire sale a +6. Richiede Rinomanza.', { minLevel: 7 }),
  t('Rinomanza Incredibile', 'La Rinomanza copre una comunità fino a 25.000 abitanti, o due fino a 10.000, e il bonus a Intimidire sale a +8. Richiede Rinomanza Maggiore.', { minLevel: 11 }),
  t('Ritorno Trionfante', 'Bastano 3 giorni invece di una settimana per riguadagnare Rinomanza dove la possedeva già. Richiede Rinomanza.', { minLevel: 3 }),
  t('Sconto da Celebrità', "Nell'area di Rinomanza paga il 90% gli oggetti fino a 500 mo (2.000 mo con Rinomanza Maggiore, 8.000 mo con Incredibile). Richiede Rinomanza.", { minLevel: 3 }),
  t('Sopralluogo', "Dopo almeno 1 ora in un luogo nell'identità sociale, con Conoscenze (ingegneria) CD 20 può ritirare entro 1 settimana una prova di abilità fallita legata alla sua disposizione, più una ogni 10 punti oltre la CD."),
  t('Uomo Qualunque', "In Identità Mondana assume l'aspetto di un contadino, bracciante o paesano specifico, con +20 a Camuffare e +10 a Raggirare; le divinazioni possono confonderli. Richiede Molti Aspetti.", { minLevel: 11 }),
  t('Verità Soggettiva', "Ciò che è vero dal punto di vista dell'identità attuale risulta vero a Rivela Bugie e può essere detto in una Zona di Verità. Richiede Innocenza Simulata.", { minLevel: 9 }),
];

const STALKER = "Persecutore";
const AVENGER = "Vendicatore";

/** Vigilante talents; `only` names the specialization that can take them. */
const VIGILANTE_TALENTS: (ClassOption & { only?: string })[] = [
  { only: STALKER, ...t('A Distanza Ravvicinata', "Attraversando con Acrobazia il quadretto di un nemico può fare un attacco in mischia come azione veloce, con i danni di Attacco Nascosto (pieni se la prova riesce, ridotti se fallisce).", { minLevel: 4 }) },
  { only: AVENGER, ...t('Addestramento nelle Armature Pesanti', 'Ottiene Competenza nelle Armature Pesanti e Seconda Pelle vale anche per queste; dal 16° livello, con Seconda Pelle, si muove a piena velocità in armatura pesante.') },
  { only: STALKER, ...t('Aprirsi un Varco', "Dote con asterisco: il nemico colpito da Attacco Nascosto, se minacciato all'inizio del suo turno, provoca un attacco di opportunità (uno per avversario a round).") },
  t('Arma Ambientale', "Nell'ambiente scelto tra quelli prescelti del ranger trova un'arma improvvisata con un'azione veloce e la usa senza penalità. Sceglie un altro ambiente al 5°, 10°, 15° e 20° livello."),
  { only: AVENGER, ...t('Arma Preferita', "Ottiene Arma Focalizzata con un tipo di arma e, dall'8° livello, Arma Specializzata, senza bisogno dei prerequisiti.") },
  t('Arma Ritornante', "Le armi da lancio del tipo scelto ritornano da lui; dal 14° livello le munizioni magiche comprate a 50 non finiscono, oppure le proprietà della prima arma lanciata passano alle altre del round."),
  { only: STALKER, ...t('Attorciglia-Budella', "Quando rende un nemico Scosso, Spaventato o In Preda al Panico gli infligge danni non letali pari all'Attacco Nascosto ridotto, al massimo una volta per round.") },
  t('Caduta Perfetta', 'Con una parete o superficie a portata di mano non subisce danni da caduta; altrimenti li dimezza e atterra in piedi.'),
  { only: STALKER, ...t('Cecchino', 'Infligge i danni di Attacco Nascosto con attacchi a distanza a qualsiasi distanza, non solo entro 9 m.', { minLevel: 6 }) },
  { only: STALKER, ...t('Collisione Avversaria', "Dote con asterisco: con un Attacco Nascosto in mischia infligge anche danni non letali pari all'Attacco Nascosto ridotto a un avversario adiacente al bersaglio. Si applica a ogni bersaglio privato del bonus di Destrezza.") },
  t('Colmare la Distanza', "Il movimento che termina adiacente a un avversario designato entro 6 m non provoca i suoi attacchi di opportunità; caricandolo non subisce penalità alla CA contro i suoi attacchi."),
  { only: AVENGER, ...t('Colpire a Tradimento', "Gli attacchi non letali contro chi è inconsapevole di lui o lo considera un alleato infliggono +1d6 danni non letali, più 1d6 al 6°, 12° e 18° livello.") },
  t('Colpire di Sorpresa', "+1 al tiro per colpire contro chi è privato del bonus di Destrezza alla CA; +2 all'8° livello e +3 al 16°."),
  t("Colpire l'Invisibile", "Ottiene Combattere alla Cieca e l'Attacco Nascosto funziona anche contro l'Occultamento Totale. Al 10° e 16° livello ottiene le versioni Migliorata e Superiore del talento."),
  { only: STALKER, ...t('Colpo alla Gola', "Dote con asterisco: il bersaglio dell'Attacco Nascosto non può parlare fino al prossimo turno del vigilante, e non può essere bersagliato di nuovo per 24 ore.", { minLevel: 4 }) },
  t('Colpo Inaspettato', "Ottiene Estrazione Rapida; dall'8° livello estrae le armi celate con un'azione veloce."),
  { only: AVENGER, ...t('Combattività', "Ottiene un talento di combattimento di cui soddisfa i prerequisiti, contando come guerriero di livello pari a metà del livello da vigilante. Si può scegliere più volte, con talenti diversi.", { repeatable: true }) },
  t('Deduzione del Vigilante', "Funziona come l'Ispirazione dell'investigatore, con una riserva pari al livello da vigilante; ogni uso spende ispirazione e non conta come Ispirazione per i prerequisiti."),
  t('Disfatta Silenziosa', 'In un\'imboscata una prova di Furtività con −5 fissa la CD di Percezione per udire i suoi attacchi, finché un nemico non agisce.'),
  { only: STALKER, ...t('Dote da Ladro', "Ottiene una dote da ladro non avanzata. Se ha l'asterisco si applica all'Attacco Nascosto e segue i limiti delle doti con asterisco.") },
  { only: STALKER, ...t('Eludere', 'Ottiene Eludere e, al 12° livello, Eludere Migliorato.') },
  t('Fintare di Sorpresa', "Può fintare con un'azione di movimento o al posto del primo attacco di un attacco completo; dall'8° livello la finta nega la Destrezza contro tutti i suoi attacchi fino al turno successivo."),
  { only: AVENGER, ...t('Fuori Controllo', "Può fare un attacco completo quando carica, con −4 alla CA (oltre alle penalità della carica) fino al turno successivo.", { minLevel: 12 }) },
  t('Gioco di Squadra', "Ottiene Aiutare Rapido senza prerequisiti e può usarlo con un'azione standard su tutti gli alleati adiacenti. Dal 10° livello può portare il bonus a +2 usando Aiutare un Altro con un'azione di movimento."),
  t('Grazia Letale', 'Ottiene Arma Accurata e, attaccando in mischia con la Destrezza al tiro per colpire e la Forza ai danni, aggiunge ½ livello ai danni.'),
  { only: STALKER, ...t('Imboscata Possente', "Dote con asterisco: una volta per round il bersaglio dell'Attacco Nascosto resta Privo di Sensi per 1d4 round (TS su Tempra CD 10 + ½ livello + mod FOR o DES nega); poi è immune per 24 ore.", { minLevel: 10 }) },
  { only: AVENGER, ...t('Inammazzabile', 'Ottiene Duro a Morire senza prerequisiti, con benefici ulteriori al 6°, 12° e 18° livello quando è inabile o sta per morire.') },
  t('Infiltrarsi dal Tetto', 'Ottiene velocità di scalare pari a metà della velocità base, piena se si aiuta con una corda.'),
  t('Maestro degli Inseguimenti', 'Negli inseguimenti ha un bonus a tutte le prove pari a ½ livello, minimo +4.'),
  t('Manovra Preferita', 'Ottiene la versione migliorata di una manovra in combattimento, con +2 contro chi è inconsapevole di lui. Si può scegliere più volte, per manovre diverse.', { repeatable: true }),
  { only: STALKER, ...t('Nascondersi in Piena Vista', 'Può usare Furtività anche se osservato, senza copertura, entro 3 m da un\'area di luce fioca (esclusa la propria ombra).', { minLevel: 8 }) },
  { only: AVENGER, ...t('Niente Può Fermarmi', 'Una volta per round, durante il movimento, attacca come azione gratuita un oggetto incustodito e, se lo distrugge, prosegue.') },
  t('Passo Sicuro', "Si muove a piena velocità senza penalità usando Furtività e Acrobazia; dall'8° livello anche su terreno difficile."),
  { only: AVENGER, ...t('Pugno del Vendicatore', "Ottiene Colpo Senz'Armi Migliorato e, con pugni e guanti, un bonus ai danni pari a ½ livello (minimo 1, massimo +5).") },
  t('Punizione Vitale', 'Ottiene Colpo Vitale senza prerequisiti e, una volta per round, può applicarlo (o le versioni superiori possedute) a un attacco di opportunità.', { minLevel: 6 }),
  { only: STALKER, ...t('Punto Cieco', 'Può nascondersi con Furtività anche da chi ha sensi insoliti (fiuto, percezione tellurica, vista cieca), che ottiene invece +20 a Percezione per ciascuno di essi.', { minLevel: 6 }) },
  t('Scudo di Lame', "Ottiene Attacco Poderoso; usandolo su tutti gli attacchi in mischia ha un bonus di scudo alla CA pari alla penalità al tiro per colpire fino al turno successivo."),
  t('Scudo Furioso', 'Ottiene Attacco con lo Scudo Migliorato; dal 6° livello, usando uno scudo come arma, è considerato in possesso di Combattere con Due Armi.'),
  t('Scudo Umano', "Con un'azione immediata, superando una prova di manovra contro la creatura che tiene in lotta, la rende bersaglio di un attacco diretto a lui; se fallisce, la creatura si libera."),
  t('Scurovisione', 'Ottiene visione crepuscolare e scurovisione 18 m; se ha già scurovisione, la portata aumenta di 9 m.'),
  t('Seconda Pelle', "In armatura leggera o media ignora la penalità di armatura ad Acrobazia, Artista della Fuga e Furtività; dall'8° livello si muove a piena velocità in armatura media."),
  { only: STALKER, ...t('Senso del Pericolo', 'Agisce sempre nel round di sorpresa; ottiene Schivare Prodigioso al 6° livello e Schivare Prodigioso Migliorato al 12°.') },
  t('Trascinare nelle Ombre', "Con un'azione di round completo si muove verso un avversario inconsapevole, lo attacca e, se colpisce, prova a trascinarlo con +4 senza provocare attacchi di opportunità."),
  t('Un Altro Giorno', `Se cade privo di sensi per i danni si stabilizza da solo, può fingersi morto (Guarire CD 20 + livello) e riprende conoscenza dopo 1 ora.`),
  t("Veloce Come un'Ombra", 'La velocità base aumenta di 3 m, e di altri 3 m al 10° livello.'),
  t('Vulnerabilità Esposta', 'Con Sporco Trucco può ridurre di 10 la riduzione del danno o la durezza di una creatura; non si cumula e non vale contro RD/−.'),
  t('Vulnerabilità Perfetta', "Con un'azione standard attacca la CA di contatto di un nemico, privandolo del bonus di Destrezza; lo stesso nemico è poi immune per 24 ore.", { minLevel: 8 }),
];

const talentsFor = (specialization: string): ClassOption[] =>
  VIGILANTE_TALENTS
    .filter(o => !o.only || o.only === specialization)
    .map(o => {
      const option = { ...o };
      delete option.only;
      return option;
    });

const TALENTS_BY_SPECIALIZATION: Record<string, ClassOption[]> = {
  [AVENGER]: talentsFor(AVENGER),
  [STALKER]: talentsFor(STALKER),
};

const social = (level: number, n: number) => ({
  level,
  name: `Dote Sociale (${n})`,
  description: "Sceglie una dote sociale, che non può più cambiare. La maggior parte richiede di trovarsi nell'identità sociale.",
  choices: SOCIAL_TALENTS.map(o => o.name),
  options: SOCIAL_TALENTS,
  choiceType: 'class_list' as const,
});

const talent = (level: number, n: number) => ({
  level,
  name: `Dote da Vigilante (${n})`,
  description: `Sceglie una dote da vigilante, che non può più cambiare. Usarla in identità sociale richiede Camuffare contrapposto a Percezione per non scoprirsi. TS delle doti: ${SAVE_DC}, salvo diversa indicazione.`,
  choiceType: 'class_list' as const,
  optionsFrom: 'Specializzazione',
  optionsBy: TALENTS_BY_SPECIALIZATION,
});

export const VIGILANTE: ClassDefinition = {
  id: 'vigilante',
  name: 'Vigilante',
  description: "Un personaggio dalla doppia natura: un'identità rispettabile di giorno e una maschera che raddrizza i torti, o li compie, di notte.",
  category: 'advanced',
  lore: {
    intro: "La vita può essere ingiusta. Si pensi ai contadini affamati costretti a lavorare per il barone locale o ai semplici manovali incaricati di costruire il nuovo palazzo del re per una misera manciata di monete di rame alla settimana. Vi è chi osserva tali ingiustizie senza intervenire. Vi è chi è disposto a godere dei frutti ottenuti dalla sofferenza altrui. E vi sono coloro che, di fronte alla disuguaglianza, si sentono spinti ad agire, anche al di fuori della legge se necessario. Questi vigilanti operano in piena vista, celando la propria vera natura dietro un’identità rispettabile durante il giorno, per poi indossare un’altra maschera con il calare della notte, determinati a raddrizzare i torti che vedono intorno a sé.\n\nNon tutti i vigilanti cercano di rendere il mondo un luogo migliore. Alcuni criminali si nascondono dietro la facciata di persone comuni, per poi trasformarsi in terrori delle ombre, rubando e uccidendo al servizio di un oscuro disegno. In ogni caso, il vigilante è un personaggio dalla doppia natura: il volto che tutti conoscono e la maschera che incute timore.",
    role: "Il vigilante può ricoprire molti incarichi all'interno di un gruppo. Nella maggior parte dei casi è abile nel gestire delicate situazioni sociali e intrighi di corte, ma può anche operare come spia furtiva o perfino come combattente brutale in ambienti pericolosi.",
  },
  hitDie: 8,
  bab: 'three-quarters',
  saves: { fort: 'poor', ref: 'good', will: 'good' },
  skillsPerLevel: 6,
  classSkills: ['acrobatics','appraise','bluff','climb','craft_alchemy','craft_armor','craft_weapons','diplomacy','disable_device','disguise','escape_artist','intimidate','knowledge_dungeoneering','knowledge_engineering','knowledge_local','knowledge_nobility','perception','perform_act','perform_dance','perform_oratory','perform_sing','perform_string','profession','ride','sense_motive','sleight_of_hand','stealth','survival','swim','use_magic_device'],
  armorProficiencies: ['light', 'medium', 'shield'],
  weaponProficiencies: { groups: ['simple', 'martial'], weapons: [] },
  features: [
    { level: 1, name: 'Doppia Identità', description: "Ha un'identità sociale e una da vigilante, ciascuna con il proprio nome e allineamento (distanti al massimo un passo; i requisiti vanno soddisfatti da entrambi). Cambiare richiede 1 minuto fuori dalla vista altrui, e scrutamenti e localizzazioni riescono solo sull'identità attuale.", type: 'Ex' },
    { level: 1, name: 'Travestimento Impeccabile', description: "Se qualcuno sospetta che sia diverso da ciò che appare, può provare Camuffare con +20 di circostanza per sembrare l'identità attuale.", type: 'Ex' },
    { level: 1, name: 'Specializzazione', description: 'Sceglie se essere un Vendicatore o un Persecutore. La scelta non può essere modificata.', type: 'Ex', choices: SPECIALIZATIONS.map(o => o.name), options: SPECIALIZATIONS, choiceType: 'class_list' },
    social(1, 1),
    talent(2, 1),
    { level: 3, name: 'Senza Paura', description: 'Aggiunge il livello da vigilante alla CD delle prove di Intimidire effettuate contro di lui.', type: 'Ex' },
    social(3, 2),
    talent(4, 2),
    { level: 5, name: 'Apparizione Sorprendente', description: "Chi è del tutto inconsapevole di lui, quando viene attaccato, è Impreparato per il resto del turno del vigilante e ha −4 per colpirlo fino al turno successivo. Schivare Prodigioso lo impedisce, a meno che il vigilante sia di almeno 4 livelli superiore.", type: 'Ex' },
    social(5, 3),
    talent(6, 3),
    social(7, 4),
    talent(8, 4),
    social(9, 5),
    talent(10, 5),
    { level: 11, name: 'Apparizione Spaventosa', description: `Attaccando chi è inconsapevole di lui, con un'azione gratuita prova Intimidire per demoralizzare il bersaglio e i nemici entro 3 m che vedono l'attacco. Il bersaglio è anche Spaventato per 1 round se fallisce un TS su Volontà (${SAVE_DC}); ogni creatura è poi immune per 24 ore. Effetto di paura che influenza la mente.`, type: 'Ex' },
    social(11, 6),
    talent(12, 6),
    social(13, 7),
    talent(14, 7),
    social(15, 8),
    talent(16, 8),
    { level: 17, name: 'Apparizione Stupefacente', description: `Chi è inconsapevole di lui e viene colpito resta Stordito fino alla fine del turno successivo del vigilante se fallisce un TS su Volontà (${SAVE_DC}; +4 se ha più DV del suo livello). Ogni bersaglio è poi immune per 24 ore. Effetto di paura che influenza la mente.`, type: 'Ex' },
    social(17, 9),
    talent(18, 9),
    social(19, 10),
    { level: 20, name: 'Colpo Vendicativo', description: "Studia un bersaglio con fino a 5 azioni standard in round consecutivi e lo colpisce nel round successivo, se ancora inconsapevole o non lo considera una minaccia. Per ogni round sceglie: +4 per colpire, +3d6 danni da precisione, oppure +2 al risultato del dado per colpire o minacciare un critico (massimo 20). Il Vendicatore conferma automaticamente i critici; il Persecutore, se potrebbe applicare una dote con asterisco, ne applica due.", type: 'Ex' },
    talent(20, 10),
  ],
};
