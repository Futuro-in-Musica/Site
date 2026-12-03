/* =====================================================================
   DATI DEL SITO
   Per aggiornare il sito di solito basta modificare questo file.
   Attenzione a virgolette e virgole: ogni voce di un elenco finisce
   con una virgola, tranne l'ultima (che può comunque averla).
   ===================================================================== */


/* ---------- Informazioni generali ---------- */

const SITE = {
  name: "Futuro in Musica",
  email: "futuroinmusica@gmail.com",

  // Indirizzo del sito pubblicato, senza la barra finale. Serve per le
  // anteprime dei link condivisi (WhatsApp, Facebook…): mettilo appena
  // il dominio è definitivo.
  url: "https://www.example.it",

  // Cartella dei volantini: un evento senza "poster" prende da solo
  // quello con la sua data nel nome (es. 2026_12_08_Rivalta.jpg)
  posters: "photos/Volantini/",

  // Cartella dei programmi in PDF: un evento senza "programFile" prende
  // da solo quello con la sua data nel nome (es. 2026_12_08_Rivalta.pdf)
  programs: "photos/Programma/",

  // Aggiunti in fondo al testo pronto per i social (pulsante "Copia testo")
  hashtags: "#futuroinmusica #orchestragiovanile",

  // Codice fiscale dell'associazione (per il 5 per mille): compare nella
  // pagina iniziale e in "Associazione"
  fiscalCode: "91154900350",

  // Indirizzi delle pagine social (lascia "" quelle che non ci sono:
  // il pulsante non compare)
  facebook: "https://www.facebook.com/FuturoinMusica4C/",
  instagram: "https://www.instagram.com/orchestragiovanile_4c/",

  // Chiave gratuita da https://web3forms.com (serve per il modulo contatti)
  web3formsKey: "INSERISCI_LA_TUA_ACCESS_KEY",
};


/* ---------- Menu ----------
   Le voci del menu in alto, nell'ordine in cui compaiono.
   href:    la pagina, a partire dalla cartella principale del sito
            (le pagine stanno in src/pages/)
*/

const MENU = [
  { label: "Concerti",     href: "src/pages/concerti.html" },
  { label: "Archivio",     href: "src/pages/archivio.html" },
  { label: "Componenti",   href: "src/pages/componenti.html" },
  { label: "Attività",     href: "src/pages/attivita.html" },
  { label: "Galleria",     href: "src/pages/galleria.html" },
  { label: "Storia",       href: "src/pages/storia.html" },
  { label: "Associazione", href: "src/pages/associazione.html" },
  { label: "Contatti",     href: "src/pages/contatti.html" },
];


/* ---------- Gruppi ----------
   L'orchestra e gli altri gruppi dell'associazione. Nelle pagine
   Concerti, Archivio, Componenti, Galleria e Storia compare un
   selettore con questi nomi, per vedere solo la parte di un gruppo.

   id:    nome breve, senza spazi né accenti: è quello da scrivere nel
          campo "group" di eventi, album, componenti e attività
   name:  il nome che si legge sul sito

   Il primo è il gruppo "principale": eventi e album senza "group"
   appartengono a lui, e non ricevono nessuna etichetta.
   Con un solo gruppo il selettore non compare. */

const GROUPS = [
  { id: "orchestra", name: "Orchestra" },
  { id: "jazz",      name: "Ensemble jazz" },
];


/* ---------- Concerti ed eventi ----------
   Ogni evento ha la sua pagina (un "articolo"), che si può condividere.
   I prossimi compaiono in "Concerti", quelli già passati finiscono da
   soli nell'"Archivio". L'ordine in cui li scrivi qui non conta.

   date:    "AAAA-MM-GG"
   time:    "HH:MM" (lascia "" se non serve)
   title:   il titolo
   place:   il luogo
   program: il programma, in breve (lascia "" se non c'è). Il
            programma in PDF si trova da solo: vedi "programFile"
   poster:  volantino o locandina, ad esempio
            "photos/Volantini/natale-2026.jpg" (va bene anche un PDF).
            Di solito non serve: con "" (o senza poster) l'evento prende
            da solo il volantino di photos/Volantini/ con la sua data nel
            nome, es. 2026_12_08_Rivalta.jpg (vedi "album" qui sotto per
            le regole). Scrivilo solo se il volantino ha un nome diverso
            o se quello trovato è sbagliato; poster: "nessuno" vuol dire
            nessun volantino

   Facoltativi (si possono anche non scrivere):
   map:     il link della mappa, solo se il nome in "place" non basta a
            Google Maps per trovare il posto giusto (in Google Maps:
            Condividi → Copia link). Senza "map", il pulsante
            "Come arrivare" porta al luogo scritto in "place"
   programFile: il programma in PDF, che compare come link
            "Programma (PDF)" da scaricare (anche insieme al testo di
            "program"). Di solito non serve: con "" (o senza programFile)
            l'evento prende da solo il PDF di photos/program/ con la sua
            data nel nome, es. 2026_12_08_Rivalta.pdf (stesse regole del
            volantino). Scrivilo solo se il PDF ha un nome diverso o se
            quello trovato è sbagliato, ad esempio
            "photos/program/programma-natale.pdf"; programFile: "nessuno"
            vuol dire nessun PDF. Si può anche scrivere il percorso del
            PDF direttamente in "program": allora c'è il PDF ma nessun testo
   type:    etichetta, ad esempio "Trasferta", "Festival", "Rassegna"
   group:   il gruppo che suona, ad esempio "jazz" (vedi GROUPS più su);
            se manca è l'orchestra
   album:   il titolo di un album della GALLERIA (più in basso), ad
            esempio "Weilburg 2023": le sue foto compaiono nell'articolo.
            Di solito non serve: senza "album" l'evento si collega da
            solo all'album con la stessa data (dal nome delle foto,
            es. 2012_05_27_…), oppure dello stesso anno con una parola
            del luogo o del titolo in comune ("Weilburg, Germania" →
            "Weilburg 2023"). Gli album creati dai nomi delle foto
            (split: true, vedi GALLERIA) che corrispondono all'evento
            prendono il suo titolo. Scrivilo solo se il collegamento
            automatico sbaglia. Come per "poster": album: "" (o senza
            album) vuol dire "trovalo da solo", album: "nessuno" vuol
            dire nessun album
   text:    il racconto dell'evento, tra due apici inversi ` `
            (su Mac: Alt+9; su Windows: Alt+96). Dentro si può andare a
            capo e usare liberamente apostrofi e virgolette.
            Una riga vuota fa iniziare un nuovo paragrafo.
            Link:      [testo da cliccare](https://www.sito.it)
                       (anche pagine del sito: [i concerti](src/pages/concerti.html))
            Grassetto: **parole in grassetto**
            Corsivo:   *parole in corsivo*
   id:      l'indirizzo della pagina. Di solito non serve: viene fatto
            da titolo e anno (es. "concerto-di-natale-2026"). Scrivilo
            solo se cambi il titolo di un evento già condiviso, mettendo
            il vecchio indirizzo, così i link già inviati funzionano ancora. */

const EVENTS = [
  {
    date: "2026-12-08",
    time: "17:30",
    title: "Concerto di Natale",
    place: "Chiesa di Rivalta, Reggio Emilia",
    program: "",
    poster: "photos/Volantini/2026_12_08_Rivalta.jpg",
    text: `
      Maestri Concertatori: 
      D. Castellari, A. Vezzani.
    `,
  },
  {
    date: "2026-12-18",
    time: "21:00",
    title: "Concerto di Natale",
    place: "Chiesa di Quattro Castella, Quattro Castella (RE)",
    program: "",
    poster: "",
    text: `
      Tradizionale concerto natalizio, vi aspettiamo numerosi!
      `,
  },

  // ESEMPI di eventi passati: data, luogo e testo sono da sistemare

  {
    date: "2025-06-07",
    time: "",
    type: "Festival",
    title: "Festival delle Orchestre Giovanili",
    place: "Piazza Dante, Quattro Castella (RE)",
    program: "",
    poster: "",
    album: "",
    text: ``,
  },
  {
    date: "2025-05-24",
    time: "18:30",
    type: "",
    title: "Tortelli in Concerto",
    place: "Istituto Maria Ausiliatrice, Via Suor Enrichetta Monti 3, Bibbiano (RE)",
    program: "",
    poster: "",
    album: "",
    text: `Evento organizzato da Avis Bibbiano.`,
  }, 
  {
    date: "2023-07-15",
    time: "",
    type: "Trasferta",
    title: "Trasferta a Weilburg",
    place: "Weilburg, Germania",
    program: "",
    poster: "",
    album: "Weilburg 2023",
    text: `
      ESEMPIO – qui va il racconto della trasferta: il viaggio, i
      concerti, le persone incontrate.

      Le foto qui sotto arrivano dall'album "Weilburg 2023" della
      galleria: non serve elencarle di nuovo.
    `,
  },
  {
    date: "2023-11-24",
    time: "",
    type: "Trasferta",
    title: "Scambio Comunità di Lesignola",
    place: "Laboratorio Lesignola Società Cooperativa Sociale, Canossa (RE)",
    program: "",
    poster: "",
    album: "",
    text: `Venerdì 24 novembre 2023 l'orchestra ha partecipato ad una visita di scambio presso la [Comunità di Lesignola](https://www.lesignola.org/), in vista del concerto benefico del 16 dicembre al cinema teatro Metropolis di Bibbiano.
    La comunità di Lesignola promuove la partecipazione dei minori e in particolare di adolescenti una cultura di cura, empatia e congruenza ispirata a una conoscenza della relazione con gli animali (ad esempio, la Pet Therapy) 
    e la natura con il fine di sviluppare un più alto grado di consapevolezza sociale e emozionale, il tutto immersi nelle colline matildiche a Canossa.
    Gli orchestrali hanno mostrato i propri strumenti agli ospiti di Lesignola e si sono esibiti per loro. In cambio, i ragazzi hanno partecipato alle attività laboratoriali della comunità, dagli animali alla cucina.
    È stata un'esperienza speciale per i nostri ragazzi, carica di valori ed emozioni.
    Musica, domande, curiosità e tante emozioni, sia quando i ragazzi hanno suonato, che quando hanno cucinato, dissodato il terreno, accarezzato gli animali, vissuto momenti di bella condivisione con i membri della comunità di Lesignola.
    
    Una perla da tenere con cura nel cuore!`
  },
  {
    date: "2023-05-21",
    time: "20:30",
    type: "",
    title: "Concerto Metropolis 2023",
    place: "Teatro Metropolis, Bibbiano (RE)",
    program: "",
    poster: "",
    album: "",
    text: `Concerto di primavera.`
  },
  {
    date: "2021-09-18",
    time: "20:30",
    type: "Festival",
    title: "Festival Europeo delle Orchestre Giovanili 2021",
    place: "Piazza Dante, Quattro Castella (RE)",
    program: "",
    poster: "",
    album: "Festival 2021",
    text: `Alcuni dettagli sui partecipanti di questa edizione:

     **Coro CavriCanto** – *Cavriago (Reggio Emilia)*

    Il coro CavriCanto nasce nel 2018 per il semplice desiderio di dar continuità all’ormai storico progetto corale 
    dell’Istituto Comprensivo “Don Dossetti” di Cavriago, con l’intento di promuovere e sviluppare l’educazione corale 
    dei ragazzi in un percorso più approfondito e che potesse esser destinato anche a chi non fosse allievo dell’Istituto 
    Il coro è piuttosto giovane ma ha già all’attivo diversi concerti in provincia di Reggio Emilia, Modena, Parma e Rimini. 
    Nel dicembre del 2018 è stato inviato ad aprire il concerto “Natale non s’arresta” di Vinicio Capossela presso il FuoriOrario 
    di Gattatico (RE) e il 6 gennaio 2019 ad animare la S. Messa dell’Epifania celebrata nel Duomo di Reggio Emilia. Nel giugno 
    2019 è stato invitato a partecipare alla Festa Europea della Musica ”Alif Aleph Alpha” presso i chiostri di S. Pietro di 
    Reggio Emilia e nel novembre 2019 si è esibito presso il Labirinto della Masone di Fontanellato (PR). È risultato vincitore 
    della fascia oro al Concorso corale “Città di Riccione 2019” per la categoria cori associativi, del premio come “miglior 
    presenza scenica” e premio AERCO al “miglior coro dell’Emilia Romagna”.

      [Filarmonica "Città del Tricolore"](https://www.filarmonicacittadeltricolore.com/)   -   Reggio Emilia 

    La Filarmonica Città del Tricolore è dal 2006 l’orchestra di fiati di rappresentanza della città di Reggio Emilia, 
    presente nelle cerimonie istituzionali e attiva sul territorio con qualificate proposte culturali.
    Dalla sua fondazione, oltre ai numerosi concerti tenuti nei teatri cittadini, ed in rassegne estive ha partecipato: a 2 concorsi 
    internazionali ottenendo un ottimo punteggio, ad una tournée in Polonia a Lodz e Varsavia e a numerosi festival in diverse regioni 
    del nord Italia. Al suo attivo ha l’incisione di 2 CD: uno per il decennale “2006-2016 Dieci anni di Filarmonica” e l’ultimo inciso 
    nel 2019: “Suoni di Viaggi e Leggende” con al suo interno la prima incisione nazionale del brano di alto virtuosismo per xilofono 
    solista e banda “The Golden Are of the Xylophone”. L’orchestra è stata insignita del riconoscimento di “Ente Culturale di Interesse 
    Nazionale” nel 2012 dal Ministero dei Beni Culturali. La Filarmonica Città del Tricolore dalla sua fondazione promuove, presso la sua 
    scuola di musica corsi musicali aperti a tutti ed è convenzionata inoltre con l’Istituto Superiore di Studi Musicali di Reggio Emilia 
    “A. Peri”. Dalla sua fondazione ne è direttore il M° Stefano Tincani. Ne è la presidente dal 2019 la Prof.ssa Elena Biasi.

      [Iskola Thury György](https://kerikanizsa.hu/)   -  Várpalota (Ungheria) 

    La scuola musicale, da 10 anni facente parte del Liceo Thury György , è stata fondata nel 1965, inizialmente con corsi 
    di solo 4 strumumenti. Oggi viene data la possibilità di studiare ben 15 strumenti diversi, sotto la guida di docenti professionisti, 
    e gli alunni frequentanti sono quasi trecento. Le  attività della scuola coinvolgono anche i comuni vicini e le scuole elementari, con 
    progetti di preparazione musicale rivolti ai più piccoli. All’interno della scuola si trovano diverse formazioni orchestrali ed ensemble, 
    composte prevalentemente da archi, fiati e chitarre. Ogni anno vengono organizzati diversi incontri musicali a Várpalota, e a cadenza 
    triennale la scuola organizza il noto Concorso Internazionale di Violoncello Poppoer Dávid, dove partecipano musicisti provenienti da 
    tutto il mondo, dalla Cina all’Australia.
    
      **Rainbow Children Ensemble**   -  *Bucarest (Romania)* 

    Il progetto del Rainbow Children Ensemble è iniziato nella primavera del 2018, quando un gruppo di studenti amanti della musica, 
    provenienti dalla scuola media di Arti n.5 di Bucarest e che suonavano in piccole formazioni da camera, hanno pensato che sarebbe 
    stata per loro una buona opportunità riunirsi e formare un gruppo più ampio, permettendo loro di affrontare un repertorio ben più 
    ricco e di avere la possibilità di lavore insieme come una squadra. Nel loro percorso di formazione musicale, i ragazzi sono guidati 
    da tre insegnati entusiaste: Viviana Ionescu, Lorena Topcsov e Mircea Ionescu, che cercano di sviluppare il più possibile il potenziale 
    dei ragazzi e di portare a galla le loro più significative qualità musicali, suonando fianco a fianco con loro e incoraggiandoli a diventare
    musicisti migliori. I componenti di questa orchestra giovanile da camera sono studenti dotati, dai 13 ai 17 anni d'età, molto apprezzati come strumentisti e premiati 
    come solisti in concorsi musicali nazionali e internazionali, anche se non tutti loro intendono portare avanti una carriera musicale come professionisti. 
    Si sono uniti all'ensemble sotto la guida del loro amore per la musica e hanno grande interesse a esplorare differenti generi, come le colonne sonore per 
    i film, i musical, il jazz, il pop sinfonico, un'opportunità non scontata quando studi musica classica da principiante. Suonare assieme permette anche di 
    conoscere se stessi e gli altri meglio, rendendoti più empatico nei confronti dei tuoi simili ed aiutandoti a creare legami e relazioni d'amicizia altrimenti 
    impossibili quando provi ogni giorno, da solo, il tuo strumento musicale. Con la loro mente aperta e dinamica, i musicisti del Rainbow Children Ensemble sono 
    assai creativi ed efficaci quando si esprimono attraverso la musica, riempendo di colori la loro performance e condividendo con il pubblico la loro fondata 
    fiducia in se stessi.
    
      [Kreismusikschule](https://kreismusikschule-oberlahn.de/)   -  Weilburg (Germania)  
    
    La Kreismusikschule di Weilburg, nata nel 1982, vanta una lunga tradizione musicale che coinvolge bambini e ragazzi di varie fasce d'età.
    La scuola, sotto la direzione del m.stro Martin Krähe, ha dato vita a ben 8 tra ensembles e orchestre, nonché a svariati gruppi di esecuzione cameristica, 
    per un totale di 27 diversi strumenti musicali. Ogni anno gli studenti si esibiscono in circa 80 concerti di differente entità.
    
    **Tadeusz Szeligowski 1st Level Music School** - *Poznań (Polonia)*
    
    L’offerta formativa della scuola è incentrata sull’insegnamento della musica, e viene frequentata da bambini dai 7 ai 15 anni. Il compito primario è insegnare 
    musica classica, ma si cerca anche di avvicinare i bambini al mondo della musica improvvisata. La jazz band è stata fondata su iniziativa dell’insegnante e il 
    clarinettista Marcin Piekut. Da settembre 2019 c’è un nuovo team composto da studenti dagli 8 ai 14 anni. Il gruppo esegue brani del repertorio di smooth jazz, 
    funky, blues e musica d’autore del fondatore della formazione. La band comprende un clarinetto, 2 trombe, 2 violini, un flauto traverso, 3 pianisti (incluso sintetizzatore), 
    basso elettrico, 2 batteristi (strumenti a percussione e una batteria).
    
      [Conservatorio Profesional de Música "Francisco Guerrero"](https://conservatoriofranciscoguerrero.es/) -  Siviglia (Spagna) 
    
    Sono passati più di 30 anni dalla nascita del Conservatorio Elementare di Musica di Nervión, che oggi è diventato il centro di riferimento della provincia di Siviglia, 
    chiamato Conservatorio Professionale di Musica “Francisco Guerrero”. Negli anni ’80 a Siviglia esisteva solo il Conservatorio Superiore, sovraffollato 
    dalla crescente domanda di educazione e formazione musicale di qualità. Per questo motivo, nel settembre 1988 il Ministero della Pubblica Istruzione ha creato i primi 
    quattro Conservatori di musica elementare a Siviglia: “La Palmera”, “Macarena”, “Triana” e “Nervión”. Le previsioni iniziali di 150 studenti sono state immediatamente 
    superate dalla realtà, poiché le 300 iscrizioni sono state presto superate. In ogni corso è stato aumentato il numero delle specialità: “Violino”, “Pianoforte”, “Chitarra”, 
    “Clarinetto”, “Percussioni”, “Sassofono” e “Violoncello”. Nascono così l’orchestra e il coro del conservatorio, grazie alla collaborazione e al lavoro extra di diversi docenti: 
    dal 1992, anno dell’Esposizione Universale, gli studenti sono già più di 800. Nel 1996 è stata inserita la specialità di “Viola”, e due anni dopo “Oboe” e “Corno”. 
    Nel 1999 sono state incorporate “Fagotto” e “Contrabasso”, seguite dalla “Tromba” nel 2001 e dal “Trombone”, fino al 2018, anno in cui è stata introdotta la specialità 
    “Tuba”, che completa l’orchestra sinfonica. Non si può dimenticare il prestigioso riconoscimento che è stato assegnato al conservatorio nel 2002: Primo Premio Nazionale 
    per le Migliori Pratiche Educative nella modalità di Istruzione Secondaria. Il conservatorio è stato il primo ad ottenere questo riconoscimento.
    `
  },  
  {    
    date: "2018-06-02",
    time: "",
    type: "Festival",
    title: "Festival Europeo delle Orchestre Giovanili 2018",
    place: "Piazza Dante, Quattro Castella (RE)",
    program: "",
    poster: "",
    album: "Festival 2018",
    text: `Musica e non solo. Più di 100 ragazze e ragazzi dai 10 ai 20 anni, provenienti da differenti “angoli” d’Europa, non solo daranno vita 
    con i loro strumenti musicali agli “angoli” della nostra cittadina, Quattro Castella, non solo riempiranno la piazza di suoni (e allegria)... 
    ma anche e soprattutto condivideranno momenti di gioco e di studio, esploreranno insieme il nostro territorio, scambieranno visioni del mondo 
    e modelli di vita in lingue diverse...
    
    Per pensare a un “Futuro in Musica”, nome dell’associazione che sulla spinta del maestro Saverio Settembrino promuove questo secondo European 
    Festival of Young Musicians, occorre vivere il presente, arricchirlo di possibilità, spunti creativi, scambi artistici.
    
    Ed è questo che, attraverso la musica, grazie alla musica, con le infinite potenzialità comunicative ed evocative della musica, desideriamo 
    offrire ai giovani e a tutti quelli che con loro verranno in contatto durante questi 2 giorni.
    
    Perché, come diceva Leonard Bernstein, “La musica non si vende, si condivide”.
    `

},
  {
    date: "2017-05-13",
    time: "",
    title: "Concerto ADMO Bibbiano",
    type: "",
    place: "Teatro Metropolis, Bibbiano (RE)",
    program: "",
    poster: "",
    text: `Concerto a favore dell'Associazione Donatori Midollo Osseo`
  },
  {
    date: "2017-05-05",
    time: "",
    title: "Concerto ADMO Rubiera",
    type: "",
    place: "Teatro Herberia, Rubiera (RE)",
    program: "",
    poster: "",
    text: `Concerto a favore dell'Associazione Donatori Midollo Osseo`
  },
  {
  date: "2018-04-22",
  time: "",
  title: "Varpalota 2018",
  type: "Trasferta",
  place: "Varpalota, Ungheria",
  program: "",
  poster: "",
  text: `I concerti dell’Orchestra di Quattro Castella e degli Ensemble si inseriscono in un ampio progetto di gemellaggio con la cittadina ungherese di Várpalota.
  
  È stata un successo la trasferta dell’orchestra giovanile di Quattro Castella a Várpalota, in Ungheria, tra il 19 e il 22 aprile scorso, in occasione dell'annuale 
  festival “Giorni italiani”, organizzato dalla stessa cittadina ungherese situata a un centinaio di chilometri da Budapest. I giovani musicisti, infatti, sono stati 
  impegnati nell’arco del fine settimana in due concerti, per i quali sono stati calorosamente applauditi e ringraziati dalle autorità locali.

  [...]

  A Várpalota, in Ungheria, l’orchestra è andata su iniziativa dell’associazione “Futuro in Musica”. La delegazione, che comprendeva i trenta ragazzi dell’orchestra
   giovanile, ma anche alcuni accompagnatori e volontari dell’associazione gemellaggi “Amici d’Europa”, era composta da 55 persone. A queste si sono aggiunti anche 
   il sindaco di Quattro Castella, Andrea Tagliavini, l’assessore ai gemellaggi Elena Colli e la dirigente dei servizi culturali del Comune, Federica Cirlini.

  L’orchestra castellese, diretta per l’occasione dai maestri Saverio Settembrino e Anna Vezzani, è stata protagonista di due esibizioni: la prima nel pomeriggio 
  assieme a un coro e gruppo folk locale; la seconda, per il concerto vero e proprio, davanti a un pubblico entusiasta e accorso a Várpalota per una ricorrenza 
  molto sentita. Durante il loro soggiorno, i ragazzi e le ragazze di Quattro Castella sono stati ospitati dalle famiglie e dagli ostelli della cittadina.

  «Siamo rimasti colpiti dall’entusiasmo unito alla compostezza del pubblico - spiegano alcuni ragazzi - e siamo contenti di aver animato la festa. Inoltre,
  abbiamo apprezzato i ringraziamenti del sindaco di Várpalota e vogliamo tornare anche l’anno prossimo. Certo è mancato il cibo italiano», aggiungono sorridendo.
  
  Gazzetta di Reggio, venerdì 04 maggio 2018`,
},
  {
    date: "2017-12-17",
    time: "",
    title: "Concerto Ensemble Salvarano 2017",
    type: "",
    place: "Chiesa di S. Michele Arcangelo, Salvarano (RE)",
    program: "",
    poster: "",
    text: `Concerto dell'Ensemble Classico e dell'Ensable di Saxofoni dell'Orchestra Giovanile di Quattro Castella, diretti dal M.stro Andrea Corradi.`
  },
  {
    date: "2017-12-10",
    time: "",
    title: "Concerto di Natale Quattro Castella 2016",
    type: "",
    place: "Chiesa di Sant'Antonino, Quattro Castella (RE)",
    program: "",
    poster: "",
    text: `Concerto dell'Orchestra Giovanile di Quattro Castella, diretta da Saverio Settembrino e Anna Vezzani, in collaborazione con ReGospelCoro, diretto da Navid Mirzadeh.`
  },
    {
    date: "2017-07-12",
    time: "",
    title: "Mercoledì Rosa 2017",
    type: "",
    place: "Piazza Casotti (Reggio Emilia)",
    program: "",
    poster: "",
    text: `Partecipazione degli Ensemble Classico e Jazz, diretti dal M.stro Andrea Corradi, al Mercoledì Rosa di Reggio Emilia.`
  },
  {
    date: "2017-06-06",
    time: "",
    type: "",
    title: "Accompagnamento Musicale Bianello 2017",
    place: "Castello di Bianello, Quattro Castella (RE)",
     program: "",
    poster: "",
    text:`Esibizione degli Ensemble Classico e di Saxofoni durante le visite guidate serali del Castello, in collaborazione con "Idea Natura".`
  },
{    
    date: "2017-06-02",
    time: "",
    type: "Festival",
    title: "Festival Europeo delle Orchestre Giovanili 2017",
    place: "Piazza Dante, Quattro Castella (RE)",
    program: "",
    poster: "",
    album: "Festival 2017",
    text: `Musica e non solo. Più di 100 ragazze e ragazzi dai 10 ai 20 anni, provenienti da differenti “angoli” d’Europa, non solo daranno vita 
    con i loro strumenti musicali agli “angoli” della nostra cittadina, Quattro Castella, non solo riempiranno la piazza di suoni (e allegria)... 
    ma anche e soprattutto condivideranno momenti di gioco e di studio, esploreranno insieme il nostro territorio, scambieranno visioni del mondo 
    e modelli di vita in lingue diverse...

    Per pensare a un “Futuro in Musica”, nome dell’associazione che sulla spinta del maestro Saverio Settembrino promuove questo primo European 
    Festival of Young Musicians, occorre vivere il presente, arricchirlo di possibilità, spunti creativi, scambi artistici.

    Ed è questo che, attraverso la musica, grazie alla musica, con le infinite potenzialità comunicative ed evocative della musica, 
    desideriamo offrire ai giovani e a tutti quelli che con loro verranno in contatto durante questi 3 giorni.

    Perché, come diceva Leonard Bernstein, “La musica non si vende, si condivide”.
    `

},
  {
    date: "2017-04-29",
    time: "21:00",
    title: "Concerto Madonna dell'Uliveto 2017",
    type: "",
    place: "Chiesa S. Maria Oliveto, Montericco (Albinea)",
    program: "",
    poster: "",
    text: `Concerto di beneficenza dell'Ensemble Classico e dell'Ensemble di Sassofoni, diretti dal M.stro Andrea Corradi, a favore dell'Hospice "Casa Madonna dell'Uliveto".`
  },
  {
    date: "2017-04-21",
    time: "",
    title: "Concerto: W la Liberazione 2017",
    type: "",
    place: "Scuola Primaria G. Mameli, Montecavolo (RE)",
    program: "",
    poster: "",
    text: `Concerto dell'Orchestra Giovanile in occasione della festa della Liberazione, in collaborazione con CEPAM.

  M.stri concertatori Orchestra: Saverio Settembrino, Anna Vezzani`
  },
  {
    date: "2017-04-11",
    time: "",
    title: "Serata: Tu vuo' fa' l'americano 2017",
    type: "",
    place: "Sala Consiliare, Piazza Dante, Quattro Castella (RE)",
    program: "",
    poster: "",
    text: `Partecipazione dell'Ensemble Jazz, diretto dal M° A. Corradi, alla serata "Tu vuo' fa' l'americano" della rassegna "Leggere tra le note" organizzata dalla biblioteca "C. Levi" di Quattro Castella.`
  },
{
    date: "2017-03-25",
    time: "",
    title: "Concerto di Primavera 2017",
    type: "",
    place: "Teatro Matilde di Canossa, Canossa (RE)",
    program: "",
    poster: "",
    text: `"Concerto di Primavera" dell'Orchestra Giovanile, in collaborazione con "Coro & Schola Cantorum Canossa",  nell'ambito della rassegna Cantando la Primavera.

    M.stri concertatori Orchestra: Saverio Settembrino, Anna Vezzani.`
},  
{
    date: "2017-03-14",
    time: "",
    title: "Serata: Patriottismo e Tortelli 2017",
    type: "",
    place: "Biblioteca C. Levi, Quattro Castella (RE)",
    program: "",
    poster: "",
    text: `"Partecipazione dell'Ensemble Classico, diretto dal M° A. Corradi, alla serata "Patriottismo e Tortelli" della rassegna "Leggere tra le note".`
},  
{
    date: "2016-12-22",
    time: "",
    title: "Concerto di Natale Quattro Castella 2016",
    type: "",
    place: "Chiesa di Sant'Antonino, Quattro Castella (RE)",
    program: "",
    poster: "",
    text: `Concerto di Natale dell'Orchestra e degli ensamble di Quattro Castella organizzati dall'associazione Futuro in Musica, in collaborazione con l'Istituto Comprensivo di Quattro Castella - Vezzano sul Crostolo.

    M.stri concertatori Orchestra: Saverio Settembrino, Anna Vezzani, Andrea Corradi

    M.stro concertatore Coro: Lavinia Guillari.`
},{
    date: "2016-12-18",
    time: "",
    title: "Concerto di Natale 2016",
    type: "",
    place: "Scuola primaria G. Mameli, Montecavolo (RE)",
    program: "",
    poster: "",
    text: `Concerto di Natale dell'Orchestra e degli ensamble di Quattro Castella organizzati dall'associazione Futuro in Musica, in collaborazione con l'Istituto Comprensivo di Quattro Castella - Vezzano sul Crostolo..

    M.stri concertatori Orchestra: Saverio Settembrino, Anna Vezzani, Andrea Corradi

    M.stro concertatore Coro: Lavinia Guillari.`
},
  {
    date: "2016-12-11",
    time: "",
    title: "",
    place: "Chiesa di S. Michele Arcangelo, Salvarano (RE)",
    program: "",
    poster: "",
    text: `Concerto dell'Ensemble Classico e dell'Ensable di Saxofoni dell'Orchestra Giovanile di Quattro Castella, diretti dal M.stro Andrea Corradi.`
  },
{
  date: "2016-09-12",
  time: "",
  title: "Weilburg 2016",
  type: "Trasferta",
  place: "Weilburg, Germania",
  program: "",
  poster: "",
  text: `I concerti dell’Orchestra di Quattro Castella si inseriscono in un ampio progetto di gemellaggio con la cittadina tedesca.
  
  Una folta delegazione di musicisti e sportivi del Comune matildico è stata ospite nei giorni scorsi di Weilburg, la città tedesca 
  da anni gemellata con Quattro Castella. La visita del gruppo di sessanta persone – tra accompagnatori, calciatori, tennisti e musicisti 
  dell’Orchestra giovanile di Quattro Castella – ha coinciso con l’inaugurazione di un complesso sportivo di Weilburg al servizio delle 
  scuole e associazioni sportive. E non a caso tra i partecipanti della delegazione figurava una squadra giovanile di calcio della 
  Polisportiva Terre Matildiche, un team tennistico giovanile e i componenti dell’Orchestra giovanile.
  
  Lo scopo delle due giornate a Weilburg è stata quella di ampliare ulteriormente le reciproche collaborazioni nei campi sportivo e musicale. 
  Due settori in cui sia Quattro Castella che Weilburg vantano positive esperienze. Per molti giovani calciatori castellesi è stata un’esperienza 
  particolarmente interessante, non solo per aver vinto entrambi gli incontri con i pari età di Weilbug, ma per aver avuto la possibilità di 
  allenarsi per un intero pomeriggio con una “vecchia gloria” locale che in carriera ha militato a lungo in Bundesliga. Non è stata da meno 
  la prestazione dei giovani tennisti castellesi, che hanno battuto i rappresentanti della scuola tennis di Weilburg. La visita si è poi 
  conclusa con il concerto che l’Orchestra giovanile, che ha proposto un repertorio basato su colonne sonore di grandi film, di fronte 
  ad un pubblico attento e preparato in quanto Weilburg vanta una profonda tradizione musicale, ottenendo lusinghieri apprezzamenti. 
  Ogni anno nel Comune gemellato si svolgono numerosi concerti e da tempo è nata una scuola musicale che coinvolge un migliaio di giovani. 
  Per questo musica e sport sono le basi su cui si svilupperà la collaborazione tra le due cittadine, a cominciare dall’arrivo, il prossimo 
  anno, di una delegazione proveniente da Weilburg. 

  Gazzetta di Reggio, giovedì 16 settembre 2016`,
},
  {
    date: "2016-08-04",
    time: "",
    title: "Accompagnamento Musicale Bianello 2016",
    place: "Castello di Bianello, Quattro Castella (RE)",
    program: "",
    poster:"",
    text: `Accompagnamento musicale alle visite guidate serali del Castello, in collaborazione con "Idea Natura".`
  },
    {date: "2016-06-04",
    time: "",
    title: "Concerto Metropolis 2016",
    type: "",
    place: "Teatro Metropolis, Bibbiano (RE)",
    program: "",
    poster: "",
    text: `Concerto a favore di Grade Onlus. In collaborazione con Gamma Meccanica.

    M.stri concertatori Orchestra: Saverio Settembrino, Anna Vezzani, Andrea Corradi

    M.stro concertatore Coro: Lavinia Guillari.`},
  {date: "2016-05-08",
    time: "",
    title: "Concerto di Maggio 2016",
    type: "",
    place: "Chiesa di Sant'Antonino, Quattro Castella (RE)",
    program: "",
    poster: "",
    text: `Concerto di Maggio dell'Orchestra Giovanile e del Coro dell'Orchestra di Quattro Castella.

    M.stri concertatori Orchestra: Saverio Settembrino, Anna Vezzani, Andrea Corradi

    M.stro concertatore Coro: Lavinia Guillari.`},
{
    date: "2015-12-22",
    time: "",
    title: "Concerto di Natale Quattro Castella 2015",
    type: "",
    place: "Chiesa di Sant'Antonino, Quattro Castella (RE)",
    program: "",
    poster: "",
    text: `Concerto natalizio dell'Orchestra Giovanile e del Coro dell'Orchestra di Quattro Castella.

    M.stri concertatori Orchestra: Saverio Settembrino, Anna Vezzani, Andrea Corradi

    M.stro concertatore Coro: Lavinia Guillari.`
},{
    date: "2015-12-19",
    time: "",
    title: "Concerto di Natale Montecavolo 2015",
    type: "",
    place: "Chiesa dell'Annunciazione, Montecavolo (RE)",
    program: "",
    poster: "",
    text: `Concerto natalizio dell'Orchestra Giovanile e del Coro dell'Orchestra di Quattro Castella.

    M.stri concertatori Orchestra: Saverio Settembrino, Anna Vezzani, Andrea Corradi

    M.stro concertatore Coro: Lavinia Guillari.`
},
  {
    date: "2015-09-11",
    time: "",
    title: "Buzet 2015",
    type: "Trasferta",
    place: "Buzet, Croazia",
    program: "",
    poster: "",
    text: `Concerto del Coro e dell’Orchestra Giovanile in occasione del tradizionale evento “Subotina".
    
    Bella esperienza per i ragazzi dell’Orchestra Giovanile a Buzet, cittadina istriana gemellata con Quattro Castella, all’annuale Fiera Subotina,
     tradizionale appuntamento settembrino dedicato alla musica. Nello scorso weekend i giovani musicisti castellesi hanno suonato e cantato in occasione 
     della fiera, una sorta di rievocazione storica in chiave ottocentesca, in due giornate: sabato concerti, bancarelle e frittata gigante con 2015 uova 
     e 10 chili di tartufi; domenica la rievocazione storica in costume con bancarelle di prodotti locali e banda. Il gruppo dell’Orchestra Giovanile era 
     formato da una ventina di allievi ed ex allievi della scuola media Balletti [...] Per i ragazzi era la prima esibizione fuori dai confini nazionali. 
     Ad accompagnarli, il vicesindaco Tommaso Bertolini, il consigliere comunale Luca Spagni, il presidente e il vicepresidente dell’Associazione Amici d’Europa, 
     Emilio Bertolini e Giovanni Davalli. Tanti applausi per l’Orchestra Giovanile, che si è esibita in una piazza di Buzet. Presenti anche il sindaco locale 
     Sinisa Zulic e il governatore dell’Istria, Valter Flego. La “tre giorni” della Subotina è stata anche l’occasione per fare il punto sulle attività di 
     gemellaggio, che vedranno sempre di più la musica acquisire un ruolo di primo piano. A Buzet la Giovanile ha aperto con una parte di solo coro che 
     ha portato una ventata di italianità, esordendo con “Quel mazzolin di fiori”, fino a una versione per coro di “Nel blu dipinto di blu”. Altri brani: 
     Oh happy day, The Lion sleeps tonight, Pata pata e un brano dal musical “Sister Act”. Seconda parte orchestrale con programma molto vario, da Dvřák 
     ai Pirati dei Caraibi, passando per il Jazz. In luce i due cantanti solisti Timothy Eze e Katherine Danquah, appena licenziati alle medie Balletti, 
     che hanno intrattenuto il pubblico con brani quali Feeling Good, I feel Good. Le voci straordinarie hanno meritato gli applausi di un pubblico attento e vario.

    Gazzetta di Reggio, giovedì 17 settembre 2015`,
  },
  {
    date:    "2015-09-06",
    time:    "",
    title:   "Momento Musicale",
    place:   "Chiesa di Sant'Antonino Martire, Quattro Castella (RE)",
    program: "",
    poster: "",
    text: `Momento musicale a cura dell'Orchestra Giovanile di Quattro Castella in occasione della sagra di Sant'Antonino. `
  },
  {
    date:    "2015-06-05",
    time:    "",
    title:   "Concerto: La Tregua di Natale",
    place:   "Chiesa dell'Annunciazione, Montecavolo (RE)",
    program: "",
    poster: "",
    text: `Concerto dell'Orchestra Giovanile e del Coro dell'Orchestra di Quattro Castella: "La Tregua di Natale", in occasione della commemorazione dei caduti della Prima Guerra Mondiale. 

  M.stri concertatori Orchestra: Saverio Settembrino, Anna Vezzani

  M.stro concertatore Coro: Lavinia Guillari`
  },
  {
    date:    "2015-05-22",
    time:    "21:00",
    title:   "Concerto di Natale Quattro Castella 2014",
    place:   "Teatro Metropolis, Bibbiano (RE)",
    program: "",
    poster: "",
    text: `  Concerto dell'Orchestra Giovanile e del Coro dell'Orchestra di Quattro Castella.

    M.stri concertatori Orchestra: Saverio Settembrino, Anna Vezzani;
    
    M.stro concertatore Coro: Lavinia Guillari`
  },
  {
    date:    "2015-04-25",
    time:    "",
    title:   "Concerto Liberi... di Esprimersi ...",
    place:   "Chiesa di Sant'Antonino - Quattro Castella (RE)",
    program: "",
    poster: "",
    text: `  Concerto dell'Orchestra Giovanile e del Coro del'Orchestra di Quattro Castella: "Liberi... di esprimersi..." 

    M.stri concertatori Orchestra: Saverio Settembrino, Anna Vezzani; 
    
    M.stro concertatore Coro: Lavinia Guillari`
  },
  {
    date:    "2014-12-21",
    time:    "",
    title:   "Concerto di Natale Quattro Castella 2014",
    place:   "Chiesa di Sant'Antonino - Quattro Castella (RE)",
    program: "",
    poster: "",
    text: `  Esibizione dell'Orchestra e del Coro dell'Orchestra Giovanile di Quattro Castella nel "Concerto di Natale": "Melodie tra il jazz d'autore e i canti gospel tradizionali" 
    
    M.stri concertatori Orchestra: Saverio Settembrino, Anna Vezzani;
    
    M.stro concertatore Coro: Lavinia Guillari`
  },
  {
    date:    "2014-12-20",
    time:    "",
    title:   "Concerto di Natale 2014",
    place:   "Chiesa di Santa Maria Assunta - Puianello (RE)",
    program: "",
    poster: "",
    text: `  Esibizione dell'Orchestra e del Coro dell'Orchestra Giovanile di Quattro Castella nel "Concerto di Natale": "Melodie tra il jazz d'autore e i canti gospel tradizionali" 
    
    M.stri concertatori Orchestra: Saverio Settembrino, Anna Vezzani;
    
    M.stro concertatore Coro: Lavinia Guillari`
  },
    {
    date:    "2014-06-14",
    time:    "",
    title:   "Concerto d'Estate 2014",
    place:   "Parrocchia dell'annunciazione, Montecavolo (RE)",
    program: "",
    poster: "",
    text: `Esibizione dell'Orchestra nel "Concerto d'Estate" diretta dai M.ti concertatori Lavinia Guillari e Anna Vezzani.`
  },
  {
    date:    "2014-05",
    time:    "",
    title:   "Spettacolo: Decameron",
    place:   "Teatro della Rocca, Novellara (RE)",
    program: "",
    poster: "",
    text: `Partecipazione allo spettacolo teatrale della "Bottega delle Note", il "Decameron". Regia di Domenico Ammendola, direzione orchestrale del maestro Luigi Pagliarini.`
  },
  {
    date:    "2014-04",
    time:    "",
    title:   "Decennale Centro Famiglie",
    place:   "Boschi di Puianello (RE)",
    program: "",
    poster: "",
    text: `Partecipazione alla festa per il decennale del "Centro per le Famiglie".`
  },
  {
    date:    "2014-03-29",
    time:    "",
    title:   "Concerto di Primavera 2014",
    place:   "Chiesa di S. Antonino, Quattro Castella (RE)",
    program: "",
    poster: "",
    text: `Esibizione dell'Orchestra nel "Concerto di Primavera" diretta dai M.ti concertatori Lavinia Guillari e Anna Vezzani.`
  },
  {
    date:    "2013-05",
    time:    "",
    title:   "Spettacolo: Sister Act",
    place:   "Teatro della Rocca, Novellara (RE)",
    program: "",
    poster: "",
    text: `Partecipazione allo spettacolo teatrale "Sister Act", regia di Domenico Ammendola, arrangiamenti e direzione d'orchestra del maestro Luigi Pagliarini.`
  },
  {
    date:    "2013-05-11",
    time:    "",
    title:   "Spettacolo: Peer Gynt",
    place:   "Teatro Ariosto, Reggio Emilia (RE)",
    program: "",
    poster: "",
    text: `Partecipazione allo spettacolo teatrale "Peer Gynt", regia di Stefano Cenci, in collaborazione con: l'OSMIM (Orchestra delle Scuole Medie ad Indirizzo Musicale), 
    allievi di strumento ad arco della scuola di musica di Fiesole e il coro del liceo "Moro" e della scuola media "Da Vinci". Arrangiamenti e direzione d'orchestra del maestro Luigi Pagliarini.`
  },
  {
    date: "2012-12",
    time: "",
    type: "",
    title: "Concerto di Natale",
    place: "Chiesa di Sant'Antonino Martire, Quattro Castella",
    program: "",
    poster: "",
    album: "",
    text: `Partecipazione al concerto di Natale con il coro "Estense" di Montecchio Emilia e il coro "Amici di Reggio Children" diretti dal maestro Luigi Pagliarini.
    Si è svolto anche presso: Chiesa Nuova di Montecchio Emilia e Chiesa di S. Anselmo di Reggio Emilia.`,
  },
  {
    date: "2012-10",
    time: "",
    type: "",
    title: "Spettacolo: Del Bene, Del Male",
    place: "Teatro Storchi, Modena (MO)",
    program: "",
    poster: "",
    album: "",
    text: `L'Orchestra, diretta dal maestro Luigi Pagliarini, ha partecipato allo spettacolo teatrale "Del Bene, Del Male", regia di Stefano Cenci.
    L'esibizione è stata realizzata con l'intervento della componente strumentale e corale.`
  }
];


/* ---------- Direttori, maestri e collaboratori passati ----------
   Chi guida i gruppi, oggi e in passato. Compaiono nella pagina
   "Componenti" nell'ordine in cui sono scritti qui: chi c'è adesso in
   alto, chi ha "past: true" in fondo, sotto "Collaboratori passati".
   Chi ha il testo "text" ha anche una pagina tutta sua, che si apre
   cliccando il nome (indirizzo: src/pages/persona.html?p=nome-cognome).

   name:    nome e cognome
   role:    il ruolo, ad esempio "Direttore", "Maestro"
   group:   il gruppo, ad esempio "jazz" (vedi GROUPS più su);
            se manca è l'orchestra
   photo:   la foto, ad esempio "photos/direttore.jpg"; lascia "" per
            avere il cerchio con le iniziali
   years:   gli anni, ad esempio "dal 2012" o "2014–2019" (facoltativo)
   summary: due righe per la pagina Componenti
   text:    la biografia completa, tra apici inversi ` ` (come il racconto
            degli eventi: una riga vuota inizia un nuovo paragrafo, e si
            possono scrivere link, **grassetto** e *corsivo*, vedi EVENTS).
            Facoltativo: senza, la persona non ha una pagina sua
   past:    true per chi non collabora più (facoltativo) */

const CONDUCTORS = [
  {
    name:    "Davide Castellari",
    role:    "Direttore",
    photo:   "photos/direttore.jpg",
    years:   "dal 2022",
    summary: "Breve biografia del direttore: formazione, esperienze, da quanti anni guida l’orchestra.",
    text: `
      Davide Castellari è nato il 7 settembre 1967 a Castelnovo Monti (RE). È diplomato in Clarinetto, Sassofono
      ed ha approfondito lo studio della musica jazz con Tommaso Lama, Piero Leveratto, Furio di Castri e Augusto Mancinelli,
      diplomandosi anche in “Musica jazz” al conservatorio di Parma nel 2002.

      È componente del “Quartetto di Saxofoni 900” con il quale ha partecipato anche ad importanti manifestazioni quali ad esempio
      l’“Emilia Romagna Festival”. Dal 2000 è direttore della Banda Musicale di Felina con la quale ha partecipato a varie manifestazioni,
      concerti e progetti teatrali importanti come “Miracolo a Milano”, al teatro Municipale “ Valli” (Re), sotto la direzione artistica
      di Daniele Abbado e con le musiche di Giorgio Battistelli, o “Tant que nous sommes vivants”, sempre al teatro “Valli” nell’ Opera
      itinerante di Christian Boltanski, Jean Kalman e Franck Krawczyk.

      Svolge un’intensa attività concertistica nell’ambito della musica jazz partecipando anche ad importanti rassegne come
      “Al chiaro di luna” o “Sweet Music Jazz Club” al teatro Bismantova di Castelnovo Monti (RE). Ha collaborato anche a progetti
      con la Corale della Resurrezione diretta da G. Mareggini, come la messa Jazz “To Hope! A celebration” (D. Brubeck),
      e la “Missa Gaia” di Paul Winter.

      Dal 2003 è componente, in qualità di 1° sax alto, della Merulo Big Band diretta dal M° Giovanni Picciati.

      Con il gruppo “Soqquadro Italiano” ha partecipato ad importanti rassegne concertistiche in Italia e all’estero: al teatro Verdi
      di Salerno il 23 ottobre 2011 il concerto-spettacolo “Acqua che dagli occhi” e il 9 dicembre 2012 il concerto “Da Monteverdi a Mina”;
      il 4 settembre 2012 al Teatro dei Vigilanti (Portoferraio-Isola d’Elba), nell’ambito della rassegna “Elba Isola Musicale d’Europa”,
      il concerto “Da Monteverdi a Mina”; 28 Febbraio 2013 all’Oratorio del Gonfalone (Roma) il concerto-spettacolo Who’s afraid of Baroque?
      (Chi ha paura del Barocco?); il 30 maggio 2013 nell’ambito della rassegna “Operdagen Festival”, il concerto “Da Monteverdi a Mina”
      al Nieuwe Luxor Theatre di Rotterdam.

      Il 1 luglio 2015 ha partecipato in piazza Maggiore a Bologna alla serata dedicata a Buster Keaton, Scherlock Jr. e One Week,
      suonando con l’Orchestra del Teatro Comunale.

      Ha svolto un’intensa attività concertistica con il gruppo [“Anima Montanara”](https://www.animamontanara.it), con il quale ha all’attivo
      tre produzioni discografiche. Nel settembre 2017, 2018 e 2019 ha partecipato alle Master class di Tiger Okoshi
      (docente alla Berkeley School di Boston) “L’eco dei passi: seminario di alta formazione musicale”.
    `,
  },
  {
    name:    "Anna Vezzani",
    role:    "Maestro",
    photo:   "photos/Orchestra/Anna Vezzani.png",
    summary: "Breve biografia del maestro.",
    text: `
      Compie gli studi musicali presso l’Istituto musicale “A. Peri” di Reggio Emilia sotto la guida del maestro G. Luconi diplomandosi 
      brillantemente presso il Conservatorio statale di musica “A. Boito” di Parma. Segue i corsi di perfezionamento del maestro G. Bandini 
      presso l’Accademia Musicale del Teatro Cinghio a Parma. Ha frequentato master class in Italia e all'estero con il Duo Assad, P. Pegoraro,
      T. Hopstock, P. Steidl. Ospite di importanti manifestazioni artistiche (I concerti della via Lattea, Estri armonici, Concerti al tramonto…),
      svolge un’intensa attività concertistica esibendosi in  diverse città italiane in qualità di solista e in varie formazioni cameristiche 
      quali: duo di chitarra, chitarra-flauto, chitarra-flauto-violoncello, chitarra-clavicembalo. 

      Si esibisce stabilmente in duo con il tenore G. Pedrini. I vasti interessi musicali la portano ai confini della musica classica verso 
      l’espressione di altre forme musicali, quali il tango, il vals e la milonga, realizzate tramite la formazione fisarmonica-violino-chitarra 
      (trio Medici). Progetta e realizza spettacoli integrati di musica e poesia. Nel 1999 fonda “Le chitarre della Rocca”, ensemble composto 
      esclusivamente da chitarre in veste orchestrale. Dal 2004 è responsabile della direzione artistica della sezione musica della fondazione Arti&Arte.
    `,
  },
  {
    name:    "Andrea Corradi",
    role:    "Maestro dell’ensemble",
    group:   "jazz",
    photo:   "photos/Ensemble Jazz 49/Andrea Corradi.jpg",
    summary: "Breve biografia di chi guida l’ensemble jazz.",
    text: `
      Ha compiuto gli studi di saxofono presso il Conservatorio “A. Boito” di Parma e, sotto la guida del maestro Massimo Ferraguti, si è diplomato
      brillantemente nel luglio 1998. In seguito si è perfezionato con Federico Mondelci e Marco Gerboni ai “Corsi Internazionali di Perfezionamento” 
      (1998, 1999 e 2002) organizzati dalla Fondazione S. Cecilia di Portogruaro (VE). Nell’agosto 1999 è stato allievo di Claude Delangle al Meisterkurse 
      dello “Stiftung Schleswig-Musik Festival”, masterclass tenutosi presso il Conservatorio di Musica di Lubecca (Germania). Durante l’A.A. 1999/2000 ha svolto 
      attività di allievo tirocinante nella classe del Prof. F. Mondelci presso il Conservatorio “G. Rossini” di Pesaro.

      Dal 2000 al 2004 è stato docente di saxofono (cattedra non pareggiata) presso l’Istituto Musicale Pareggiato “G. B. Pergolesi” di Ancona. 
      Dal 2003 ad oggi insegna saxofono nella Scuola Media ad Indirizzo Musicale dell’Istituto Comprensivo “Lepido” di Reggio Emilia (cattedra di ruolo). 
      Attualmente è anche docente di Materie Musicali di Base dei corsi pre-accademici dell’Istituto Musicale Pareggiato “A. Peri” di Reggio Emilia.

      Nell’arco di questi anni ha avuto diverse esperienze sia come solista che nell’ambito della musica da camera con più formazioni: duo con pianoforte, 
      duo con chitarra, duo con arpa, duo con organo, duo, quartetto, ensemble di sei e dodici saxofoni.

      È risultato vincitore, in duo e in quartetto, di sei primi premi in concorsi nazionali e internazionali, e dei premi speciali per la Musica del 
      Novecento storico e Contemporanea ai concorsi di “Viglianoviva” di Vigliano Biellese (2001) e “L. Nono” di Venaria Reale (2002), per l'esecuzione di 
      P. Hindemith, A. Desénclos, F. Donatoni e S. Gubaidulina.

      Ha svolto attività concertistica per diverse associazioni musicali a Roma, Parma (Teatro Regio), Torino, Milano, Ancona (Teatro delle Muse), 
      Reggio Emilia (Teatro Municipale R. Valli), Bologna, Perugia, Fiesole (FI), Portogruaro (VE), Napoli, Ragusa, Busseto (PR), Assisi, Avellino, 
      ed in altri centri minori.

      Nell'ambito dell’edizione dell’agosto 2000 del Festival delle Nazioni di Città di Castello (PG), ha partecipato alla prima esecuzione assoluta 
      di “Studi per l’intonazione del mare” di S. Sciarrino, opera che è stata incisa per la casa discografica Stradivarius.

      Ha collaborato con l'Orchestra “Pro-Arte Marche”, con l'Orchestra Sinfonica dell'Emilia Romagna “A. Toscanini” sotto la direzione del maestro 
      E. Morricone, con la “Jazz Art Orchestra” di Brescello (RE), con la “Saxorchestra “di F. Mondelci e con l’ensemble “Hallo Mr. Sax!” di M. Marzi.

      Ha partecipato alle edizioni 2000, 2001 e 2002 del “Festival Internazionale del Saxofono di Fermo”, rendendosi protagonista di esecuzioni in 
      prima nazionale di composizioni originali per duo e quartetto di saxofoni di autori contemporanei italiani e stranieri.
      Il compositore di Pesaro Giacomo Bellucci gli ha dedicato “SAXSONG”, brano per saxofono contralto e orchestra pubblicato dalla Casa Musicale 
      Eco-Monza.

      Dal 2000 al 2004 è stato membro della “CB Band” orchestra jazz di Reggio Emilia con la quale ha collaborato con Henghel Gualdi e alcuni 
      esponenti della musica leggera italiana: Alexia, Jenny B, Gatto Panceri.

      Attualmente affianca all’attività di concertista in ambito classico quella jazzistica, in duo, trio e quartetto (anche di saxofoni) 
      esibendosi all’interno di manifestazioni e rassegne che si tengono abitualmente a Reggio Emilia e provincia, ma non solo.

      È membro del SAXOFOLLIA PROJECT formazione con la quale ha realizzato, in prima assoluta, “BACH IN JAZZ” un programma originale 
      interamente dedicato alle musiche di J.S. Bach arrangiate in chiave jazzistica, commissionato dalla direzione artistica della rassegna 
      “SOLI DEO GLORIA” di Reggio Emilia.

      Nel 2008 ha conseguito il Diploma Accademico di II Livello per la formazione dei docenti della classe di concorso A077 (AK77 Saxofono – 
      Strumento Musicale nella Scuola Media) presso l’Istituto Superiore di Studi Musicali “O. Vecchi – A. Tonelli” di Modena.
      Nel 2011 ha conseguito il Biennio Specialistico di II Livello in Musica Jazz presso il Conservatorio “A. Buzzolla” di Adria.

      Andrea Corradi suona abitualmente i saxofoni soprano, contralto, tenore e baritono.
      `,
  },

  // Esempio di collaboratore passato: togli "//" all'inizio delle righe
  // e scrivi i dati veri.
  {
    name:    "Saverio Settembrino",
    role:    "Direttore",
    photo:   "",
    years:   "2014–2022",
    summary: "Due righe su che cosa ha fatto con l’orchestra.",
    text:    `Saverio Settembrino nasce a Squillace (Cz) nel 1979. Si diploma al Conservatorio di Musica “A. Boito”, sotto la guida della 
    Prof.ssa Maria Luisa Franco, con il massimo dei voti. Successivamente si abilita all’insegnamento frequentando il biennio di didattica 
    musicale a Modena e il biennio di didattica musicale a Parma. Ha partecipato a diversi corsi di perfezionamento, tra cui quelli tenuti 
    dal M° R. Cappello (pianoforte), dal M° M. Matarrese (pianoforte), dal M° M. Werba (musica da film) e dal M° L. Wilsor (musica vocale americana). `,
    past:    true,
  },
  {
    name:    "Lavinia Guillari",
    role:    "Maestro",
    photo:   "",
    summary: "Breve biografia del maestro.",
    text: ``,
    past : true,
  },
  {
    name:    "Luigi Pagliarini",
    role:    "Direttore",
    photo:   "",
    years:   "2012–2014",
    summary: "Due righe su che cosa ha fatto con l’orchestra.",
    text:    ``,
    past:    true,
  },
];


/* ---------- Componenti ----------
   Un elenco per ogni gruppo di GROUPS (orchestra, jazz, …), diviso per
   sezione. Direttori e maestri sono invece in CONDUCTORS, qui sopra. */

const PLAYERS = {

  orchestra: {
    "Voci": [
      { name: "Valentina Corradini"},
      { name: "Clarissa Giuranno"},
      { name: "Annalisa Venerato"},
      { name: "Camilla Vescovi"},
    ],
    "Flauti": [
      { name: "Ligeia Alberti"},
      { name: "Viola Bocchi"},
      { name: "Valentina Corradini"},
      { name: "Beatrice Fontana"},
      { name: "Francesca Rivolvecchi"},
      { name: "Donatella Romei"},
      { name: "Camilla Vescovi"},
      { name: "Angelica Zatelli"},
    ],
    "Clarinetti": [
      { name: "Gianluca Filippini"},
      { name: "Martina Gualerzi"},
      { name: "Simone Losi"},
      { name: "Maria Piccolo"},
      { name: "Carlotta Rinaldini"},
      { name: "Leonardo Scarascia"},
      { name: "Luca Secchi"},
      { name: "Tommaso Vezzosi"},
    ],
    "Sassofoni": [
      { name: "Emanuele Alberti"},
      { name: "Fabio Casamatti"},
      { name: "Federico Massari"},
    ],
    "Violini": [
      { name: "Nicole Craiun"},
      { name: "Annalisa Venerato"},
      { name: "Marta Vezzosi"},
    ],
    "Chitarre": [
      { name: "Emanuele Leone"},
      { name: "Daniele Morelli"},            
      { name: "Valentina Paterakis"},
      { name: "Anna Vezzani"},
    ],
    "Tastiere": [
      { name: "Clarissa Giuranno"},
      { name: "Francesco Pallotti"},
      { name: "Maria Sara Vezzosi"},
    ],
    "Percussioni": [
      { name: "Alice Lugli" },
      { name: "Augusto Trolli" },
    ],
    "Basso Elettrico": [
      { name: "Mattia Furin"},
    ],
    "Trombe": [
      { name: "Fabiano Metraglia"},
    ],
    "Eufonio": [
      { name: "Guido Buratti"},
    ],
  },

  jazz: {
    // Elenco da completare. Finché è vuoto, nella pagina compare
    // "L'elenco dei componenti verrà pubblicato presto".
    // Si scrive come quello dell'orchestra, ad esempio:
    //   "Sassofoni": [
    //     { name: "Nome Cognome" },
    //   ],
  },

};


/* ---------- Attività ----------
   Le attività oltre all'orchestra (ensemble, laboratori, …), mostrate
   nella pagina "Attività" nell'ordine in cui sono scritte qui.
   image:   foto facoltativa, ad esempio "photos/attivita/jazz.jpg"
   details: righe brevi di informazioni pratiche (facoltative)
   group:   facoltativo: se l'attività è uno dei GROUPS (es. "jazz"),
            sotto la descrizione compaiono i link ai suoi concerti,
            componenti, foto e storia */

const ACTIVITIES = [
  {
    title: "Ensemble jazz",
    group: "jazz",
    description: "Un piccolo gruppo che si dedica al jazz e all’improvvisazione: standard, arrangiamenti originali e tanta voglia di suonare insieme.",
    details: ["Prove: giorno e orario", "Per chi: strumentisti con un po’ di esperienza"],
    image: "photos/Ensemble Jazz 49/ensamblejazz49.JPG",
  },
  {
    title: "Musicanti di corte",
    description: "Descrivi qui un’altra attività dell’associazione: un laboratorio, un coro, un corso di musica d’insieme…",
    details: ["Prove: giorno e orario"],
    image: "",
  },
];


/* ---------- Galleria ----------
   Le foto sono divise in album, uno per evento (più uno "Varie").

   Per aggiungere un album:
   1. crea una cartella dentro "photos", ad esempio photos/natale-2025/
   2. mettici le foto (es. 2025_natale_1.jpg, 2025_natale_2.jpg, …)
   3. aggiungi qui sotto un blocco come quelli di esempio, con
      folder: la cartella (con la barra "/" finale)

   Le foto NON vanno scritte qui: a ogni pubblicazione lo script le
   prende da sole dalla cartella, in ordine di nome (2025_natale_2 viene
   prima di 2025_natale_10). I file che iniziano con "00" (icone,
   copertine) non compaiono tra le foto dell'album.

   Solo se vuoi scegliere tu le foto e il loro ordine, o aggiungere le
   didascalie, scrivi l'elenco in "photos": allora vale quello.
     photos: [
       "2025_natale_1.jpg",
       { file: "2025_natale_5.jpg", caption: "Il saluto finale" },
     ],

   date:  "AAAA-MM-GG" (facoltativa: gli album sono ordinati dal più
          recente secondo la data o, se manca, l'anno scritto nel titolo;
          quelli senza data né anno vanno in fondo)
   group: il gruppo, ad esempio "jazz" (facoltativo: se manca è
          l'orchestra)
   cover: la foto di copertina (facoltativa: se manca si usa la prima)
   view:  facoltativo: scrivi view: "tutte" per non dividere le foto
          dell'album. Senza, le foto sono divise per anno (dal più
          recente) e dentro ogni anno per nome.

   split: facoltativo: scrivi split: true per non mostrare l'album così
          com'è, ma creare un album per ogni anno, data e posto letti dal
          nome delle foto (Anno_Mese_Giorno_Posto_numero, mese e giorno
          facoltativi):
            2012_05_27_reggio_emilia_1.jpg → album "Reggio emilia 2012"
                                             (27 maggio 2012)
            2015_buzet_3.jpg               → album "Buzet 2015"
          Titolo e data degli album nuovi vengono dal nome delle foto; le
          foto con un nome diverso restano in un album con il titolo
          scritto qui. Gli altri album (senza split) restano come sono.
          Se un album nuovo corrisponde a un evento di EVENTS (stessa
          data, o stesso mese/anno e una parola in comune), diventa
          l'album dell'evento e prende il suo titolo e la sua data:
            2026_12_08_rivalta_1.jpg → album "Concerto di Natale"
                                       (l'evento dell'8 dicembre 2026)
          Se l'evento ha album: "un album scritto qui", le foto si
          aggiungono a quello.

   Anno e nome si leggono dal nome del file: 2012_05_27_concerto_3.jpg
   → anno 2012, nome "27 Maggio Concerto" (il numero finale non conta).
   Un album con un solo anno e un solo nome non viene diviso. */

const GALLERY = [
  {
    title: "Orchestra",
    description: "",
    folder: "photos/Galleria/",
    cover: "",
    split: true,   // un album per ogni anno/data/posto letti dal nome delle foto
  },
  {
    title: "Ensemble Jazz",
    group: "jazz",
    description: "",
    folder: "photos/Ensemble Jazz 49/",
    cover: "ensamblejazz49.JPG",
  },
  {
    title: "Weilburg 2023",
    description: "",
    folder: "photos/Trasferte/2023Weilburg/",
    cover: "00icona_weilburg2023.jpg",
  },
  {
    title: "Lesignola 2023",
    description: "",
    folder: "photos/Trasferte/2023Lesignola/",
    cover: "",
  },
  {
    title: "Festival 2021",
    description: "",
    folder: "photos/Festival/festival2021/",
    cover: "",
  },
  {
    title: "Festival 2019",
    description: "",
    folder: "photos/Festival/festival2019/",
    cover: "",
  },
  {
    title: "Festival 2018",
    description: "",
    folder: "photos/Festival/festival2018/",
    cover: "",
  },
  {
    title: "Festival 2017",
    description: "",
    folder: "photos/Festival/festival2017/",
    cover: "",
  },
  {
    title: "Weilburg 2018",
    description: "",
    folder: "photos/Trasferte/2018Weilburg/",
    cover: "00weilburg2018.png",
  },
  {
    title: "Varpalota 2018",
    description: "",
    folder: "photos/Trasferte/2018Varpalota/",
    cover: "00varpalota2018.jpg",
  },
  {
    title: "Busana 2018",
    description: "",
    folder: "photos/Trasferte/2018Busana/",
    cover: "00.jpg",
  },
  {
    title: "Weilburg 2016",
    description: "",
    folder: "photos/Trasferte/2016Weilburg/",
    cover: "00weilburg2016.png",
  },
  {
    title: "Buzet 2015",
    description: "",
    folder: "photos/Trasferte/2015Buzet/",
    cover: "",
  },
  {
    title: "Varie",
    description: "",
    folder: "photos/Varie/",
    cover: "",
  },
  {
    title: "Archivio Stampa",
    description: "",
    folder: "photos/Archivio Stampa/",
    cover: "00.PNG",
  },
];
