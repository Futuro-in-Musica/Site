/* =====================================================================
   DATI DEL SITO
   Per aggiornare il sito di solito basta modificare questo file.
   Attenzione a virgolette e virgole: ogni voce di un elenco finisce
   con una virgola, tranne l'ultima (che può comunque averla).
   ===================================================================== */


/* ---------- Informazioni generali ---------- */

const SITE = {
  name: "Futuro in Musica",
  email: "info@example.it",

  // Indirizzo del sito pubblicato, senza la barra finale. Serve per le
  // anteprime dei link condivisi (WhatsApp, Facebook…): mettilo appena
  // il dominio è definitivo.
  url: "https://www.example.it",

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
   program: il programma, in breve (lascia "" se non c'è)
   poster:  volantino o locandina, ad esempio
            "photos/Volantini/natale-2026.jpg" (va bene anche un PDF);
            lascia "" se non c'è ancora

   Facoltativi (si possono anche non scrivere):
   map:     il link della mappa, solo se il nome in "place" non basta a
            Google Maps per trovare il posto giusto (in Google Maps:
            Condividi → Copia link). Senza "map", il pulsante
            "Come arrivare" porta al luogo scritto in "place"
   type:    etichetta, ad esempio "Trasferta", "Festival", "Rassegna"
   group:   il gruppo che suona, ad esempio "jazz" (vedi GROUPS più su);
            se manca è l'orchestra
   album:   il titolo di un album della GALLERIA (più in basso), ad
            esempio "Weilburg 2023": le sue foto compaiono nell'articolo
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
    date: "2021-09-01",
    time: "",
    type: "Festival",
    title: "Festival 2021",
    place: "Città",
    program: "",
    poster: "",
    album: "Festival 2021",
  },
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
    years:   "dal 2012",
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
    role:    "Responsabile dell’ensemble",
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
  // {
  //   name:    "Nome Cognome",
  //   role:    "Direttore",
  //   photo:   "",
  //   years:   "2012–2016",
  //   summary: "Due righe su che cosa ha fatto con l’orchestra.",
  //   text:    ``,
  //   past:    true,
  // },
];


/* ---------- Componenti ----------
   Un elenco per ogni gruppo di GROUPS (orchestra, jazz, …), diviso per
   sezione. Direttori e maestri sono invece in CONDUCTORS, qui sopra. */

const PLAYERS = {

  orchestra: {
    "Voci": [
      { name: "Camilla Vescovi"},
      { name: "Valentina Corradini"},
      { name: "Annalisa Venerato"},
      { name: "Clarissa Giuranno"},
    ],
    "Flauti": [
      { name: "Camilla Vescovi"},
      { name: "Valentina Corradini"},
      { name: "Donatella Romei"},
      { name: "Viola Bocchi"},
      { name: "Francesca Rivolvecchi"},
      { name: "Beatrice Fontana"},
      { name: "Ligeia Alberti"},
      { name: "Angelica Zatelli"},
    ],
    "Clarinetti": [
      { name: "Tommaso Vezzosi"},
      { name: "Simone Losi"},
      { name: "Maria Piccolo"},
      { name: "Carlotta Rinaldini"},
      { name: "Leonardo Scarascia"},
      { name: "Martina Gualerzi"},
      { name: "Luca Secchi"},
      { name: "Gianluca Filippini"},
    ],
    "Sassofoni": [
      { name: "Emanuele Alberti"},
      { name: "Federico Massari"},
      { name: "Fabio Casamatti"},
    ],
    "Trombe": [
      { name: "Fabiano Metraglia"},
    ],
    "Eufonio": [
      { name: "Guido Buratti"},
    ],
    "Violini": [
      { name: "Annalisa Venerato"},
      { name: "Marta Vezzosi"},
      { name: "Nicole Craiun"}
    ],
    "Chitarre": [
      { name: "Emanuele Leone"},
      { name: "Anna Vezzani"},
      { name: "Valentina Paterakis"},
      { name: "Daniele Morelli"},
    ],
    "Basso Elettrico": [
      { name: "Mattia Furin"},
    ],
    "Tastiere": [
      { name: "Francesco Pallotti"},
      { name: "Clarissa Giuranno"},
      { name: "Maria Sara Vezzosi"},
    ],
    "Percussioni": [
      { name: "Augusto Trolli" },
      { name: "Alice Lugli" },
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
   2. mettici le foto
   3. aggiungi qui sotto un blocco come quelli di esempio, con
      folder: la cartella (con la barra "/" finale)
      photos: i nomi dei file, uno per riga, tra virgolette

   Puoi scrivere una foto anche così, se vuoi una didascalia:
     { file: "05.jpg", caption: "Il saluto finale" },

   date:  "AAAA-MM-GG" (facoltativa: gli album con la data vengono
          ordinati dal più recente, quelli senza data vanno in fondo)
   group: il gruppo, ad esempio "jazz" (facoltativo: se manca è
          l'orchestra)
   cover: la foto di copertina (facoltativa: se manca si usa la prima) */

const GALLERY = [
    {
    title: "Orchestra",
    description: "",
    folder: "photos/Galleria/",
    cover: "",
    photos: [
      "001.jpg",
      "002.jpg",
      "003.jpg",
      "004.jpg",
      "005.jpg",
      "006.jpg",
      "007.jpg",
      "009.jpg",
      "010.jpg",
      "011.jpg",
      "012.jpg",
      "013.jpg",
      "015.jpg",
      "017.jpg",
      "018.jpg",
      "019.jpg",
      "020.jpg",
      "021.jpg",
      "022.jpg",
      "023.jpg",
      "024.jpg",
      "025.jpg",
      "027.jpg",
      "028.jpg",
      "029.jpg",
      "030.jpg",
      "031.jpg",
      "032.jpg",
      "033.jpg",
      "034.jpg",
      "036.jpg",
      "038.jpg",
      "039.jpg",
      "040.jpg",
      "041.jpg",
      "042.jpg",
      "043.jpg",
      "044.jpg",
      "045.jpg",
      "046.jpg",
      "047.jpg",
      "048.jpg",
      "049.jpg",
      "050.jpg",
      "051.jpg",
      "052.jpg",
      "053.jpg",
      "054.jpg",
      "055.jpg",
      "056.jpg",
      "057.jpg",
      "058.jpg",
      "059.jpg",
      "060.jpg",
      "061.jpg",
      "062.jpg",
      "063.jpg",
      "064.jpg",
      "065.jpg",
      "066.jpg",
      "067.jpg",
      "068.jpg",
      "069.jpg",
      "070.jpg",
      "071.jpg",
      "072.jpg",
      "073.jpg",
      "074.jpg",
      "075.jpg",
      "076.jpg",
      "077.jpg",
      "078.jpg",
      "079.jpg",
      "080.jpg",
      "081.jpg",
      "082.jpg",
      "084.jpg",
      "085.jpg",
      "086.jpg",
      "087.jpg",
      "088.jpg",
      "089.jpg",
      "090.jpg",
      "091.jpg",
      "092.jpg",
      "093.jpg",
      "094.jpg",
      "095.jpg",
      "096.jpg",
      "097.jpg",
      "098.jpg",
      "099.jpg",
      "100.jpg",
      "101.jpg",
      "102.jpg",
      "103.jpg",
      "104.jpg",
      "105.jpg",
      "106.jpg",
      "107.jpg",
      "108.jpg",
      "109.jpg",
      "110.jpg",
      "111.jpg",
      "112.jpg",
      "113.jpg",
      "114.jpg",
      "115.jpg",
      "116.jpg",
      "117.jpg",
      "118.jpg",
      "119.jpg",
      "120.jpg",
      "121.jpg",
      "122.jpg",
      "123.jpg",
      "124.jpg",
      "125.jpg",
      "126.jpg",
      "127.jpg",
      "128.jpg",
      "129.jpg",
      "130.jpg",
      "131.jpg",
      "132.jpg",
      "133.jpg",
      "134.jpg",
      "135.jpg",
      "136.jpg",
      "137.jpg",
      "138.jpg",
      "139.jpg",
      "140.jpg",
      "141.jpg",
      "142.jpg",
      "143.jpg",
      "144.jpg",
      "145.jpg",
      "146.jpg",
      "147.jpg",
      "148.jpg",
      "149.jpg",
      "150.jpg",
      "151.jpg",
      "152.jpg",
      "153.jpg",
      "154.jpg",
      "155.jpg",
      "156.jpg",
      "157.jpg",
      "158.jpg",
      "159.jpg",
      "160.jpg",
      "161.jpg",
      "162.jpg",
      "163.jpg",
      "164.jpg",
      "165.jpg",
      "166.jpg",
      "167.jpg",
      "168.jpg",
      "169.jpg",
      "170.jpg",
      "171.jpg",
      "172.jpg",
      "173.jpg",
      "174.jpg",
      "175.jpg",
      "176.jpg",
      "177.jpg",
      "178.jpg",
      "179.jpg",
      "180.jpg",
      "181.jpg",
      "182.jpg",
      "183.jpg",
      "184.jpg",
      "185.jpg",
      "186.jpg",
      "187.jpg",
      "188.jpg",
      "189.jpg",
      "190.jpg",
      "191.jpg",
      "192.jpg",
      "193.jpg",
      "194.jpg",
      "195.jpg",
      "196.jpg",
      "197.jpg",
      "198.jpg",
      "199.jpg",
      "200.jpg",
      "201.jpg",
      "202.jpg",
      "203.jpg",
      "204.jpg",
      "205.jpg",
      "206.jpg",
      "207.jpg",
      "208.jpg",
      "209.jpg",
      "210.jpg",
      "211.jpg",
      "212.jpg",
      "213.jpg",
      "214.jpg",
      "215.jpg",
      "216.jpg",
      "217.jpg",
      "218.jpg",
      "219.jpg",
      "220.jpg",
      "221.jpg",
      "222.jpg",
      "223.jpg",
      "224.jpg",
      "225.jpg",
      "226.jpg",
      "227.jpg",
      "228.jpg",
      "229.jpg",
      "230.jpg",
      "231.jpg",
      "232.jpg",
      "233.jpg",
      "234.jpg",
      "235.jpg",
      "236.jpg",
      "237.jpg",
      "238.jpg",
      "239.jpg",
      "240.jpg",
      "241.jpg",
      "242.jpg",
      "243.jpg",
      "244.jpg",
      "245.jpg",
      "246.jpg",
      "247.jpg",
      "248.jpg",
      "249.jpg",
      "250.jpg",
      "251.jpg",
      "252.jpg",
      "253.jpg",
      "254.jpg",
      "255.jpg",
      "256.jpg",
      "257.jpg",
      "258.jpg",
      "259.jpg",
      "260.jpg",
      "261.jpg",
      "262.jpg",
      "263.jpg",
      "264.jpg",
      "265.jpg",
      "266.jpg",
      "267.jpg",
      "268.jpg",
      "269.jpg",
      "270.jpg",
      "271.jpg",
      "272.jpg",
      "273.jpg",
      "274.jpg",
      "275.jpg",
      "276.jpg",
      "277.jpg",
      "278.jpg",
      "279.jpg",
      "280.jpg",
      "281.jpg",
      "282.jpg",
      "283.jpg",
      "284.jpg",
      "285.jpg",
      "286.jpg",
      "287.jpg",
      "288.jpg",
      "289.jpg",
      "290.jpg",
      "291.jpg",
      "292.jpg",
      "293.jpg",
      "294.jpg",
      "295.jpg",
      "296.jpg",
      "297.jpg",
      "298.jpg",
      "299.jpg",
      "300.jpg",
      "301.jpg",
      "302.jpg",
      "303.jpg",
      "304.jpg",
      "305.jpg",
      "306.jpg",
      "307.jpg",
      "308.jpg",
      "309.jpg",
      "310.jpg",
      "311.jpg",
      "312.jpg",
      "313.jpg",
      "314.jpg",
      "315.jpg",
      "316.jpg",
      "317.jpg",
      "318.jpg",
      "319.jpg",
      "320.jpg",
      "321.jpg",
      "322.jpg",
      "323.jpg",
      "324.jpg",
      "325.jpg",
      "326.jpg",
      "327.jpg",
      "328.jpg",
      "329.jpg",
      "330.jpg",
      "331.jpg",
      "332.jpg",
      "333.jpg",
      "334.jpg",
      "335.jpg",
      "336.jpg",
      "337.jpg",
      "338.jpg",
      "339.jpg",
      "340.jpg",
      "341.jpg",
      "342.jpg",
      "343.jpg",
      "344.jpg",
      "345.jpg",
      "346.jpg",
      "347.jpg",
      "348.jpg",
      "349.jpg",
      "350.jpg",
      "351.jpg",
      "352.jpg",
      "353.jpg",
      "354.jpg",
      "355.jpg",
      "356.jpg",
      "357.jpg",
      "358.jpg",
      "359.jpg",
      "360.jpg",
      "361.jpg",
      "362.jpg",
      "363.jpg",
      "364.jpg",
      "365.jpg",
      "366.jpg",
      "367.jpg",
      "368.jpg",
      "369.jpg",
      "370.jpg",
      "371.jpg",
      "372.jpg",
      "373.jpg",
      "374.jpg",
      "375.jpg",
      "376.jpg",
      "377.jpg",
      "378.jpg",
      "379.jpg",
      "380.jpg",
      "381.jpg",
      "382.jpg",
      "383.jpg",
      "384.jpg",
      "385.jpg",
      "386.jpg",
      "387.jpg",
      "388.jpg",
      "389.jpg",
      "390.jpg",
      "391.jpg",
      "392.jpg",
      "393.jpg",
      "394.jpg",
      "395.jpg",
      "396.jpg",
      "397.jpg",
      "398.jpg",
      "399.jpg",
      "400.jpg",
      "401.jpg",
      "402.jpg",
      "403.jpg",
      "404.jpg",
      "405.jpg",
      "406.jpg",
      "407.jpg",
      "408.jpg",
      "409.jpg",
      "410.jpg",
      "411.jpg",
      "412.jpg",
      "413.jpg",
      "414.jpg",
      "415.jpg",
      "416.jpg",
      "417.jpg",
      "418.jpg",
      "419.jpg",
      "420.jpg",
      "421.jpg",
      "422.jpg",
      "423.jpg",
      "424.jpg",
      "425.jpg",
      "426.jpg",
      "427.jpg",
      "428.jpg",
      "429.jpg",
      "430.jpg",
      "431.jpg",
      "432.jpg",
      "433.jpg",
      "434.jpg",
      "435.jpg",
      "436.jpg",
      "437.jpg",
      "438.jpg",
      "439.jpg",
      "440.jpg",
      "441.jpg",
      "442.jpg",
      "443.jpg",
      "444.jpg",
      "445.jpg",
      "446.jpg",
      "447.jpg",
      "448.jpg",
      "449.jpg",
      "450.jpg",
      "451.jpg",
      "452.jpg",
      "453.jpg",
      "454.jpg",
      "455.jpg",
      "456.jpg",
      "457.jpg",
      "458.jpg",
      "459.jpg",
      "460.jpg",
      "461.jpg",
      "462.jpg",
      "463.jpg",
      "464.jpg",
      "465.jpg",
      "466.jpg",
      "467.jpg",
      "468.jpg",
      "469.jpg",
      "470.jpg",
      "471.jpg",
      "472.jpg",
      "473.jpg",
      "474.jpg",
      "475.jpg",
      "476.jpg",
      "477.jpg",
      "478.jpg",
      "479.jpg",
      "480.jpg",
      "481.jpg",
      "482.jpg",
      "483.jpg",
      "484.jpg",
      "485.jpg",
      "486.jpg",
      "487.jpg",
      "488.jpg",
      "489.jpg",
      "490.jpg",
      "491.jpg",
      "492.jpg",
      "493.jpg",
      "494.jpg",
      "495.jpg",
      "496.jpg",
      "497.jpg",
      "498.jpg",
      "499.jpg",
      "500.jpg",
      "501.jpg",
      "502.jpg",
      "503.jpg",
      "504.jpg",
      "505.jpg",
      "506.jpg",
      "507.jpg",
      "508.jpg",
      "509.jpg",
      "510.jpg",
      "511.jpg",
      "512.jpg",
      "513.jpg",
      "514.jpg",
      "515.jpg",
      "516.jpg",
      "517.jpg",
      "518.jpg",
      "519.jpg",
      "520.jpg",
      "521.jpg",
      "522.jpg",
      "523.jpg",
      "524.jpg",
    ],
  },
  {
    title: "Ensemble Jazz",
    group: "jazz",
    description: "",
    folder: "photos/Ensemble Jazz 49/",
    cover: "ensamblejazz49.JPG",
    photos: [
      "Andrea Corradi.jpg",
      "ensamblejazz49.JPG",
      "s-032.jpg",
      "s-095.jpg",
      "s-134.jpg",
    ],
  },
    {
    title: "Weilburg 2023",
    description: "",
    folder: "photos/Trasferte/2023Weilburg/",
    cover: "00icona_weilburg2023.jpg",
    photos: [
      "concerto_orchestre.jpg",
      "davide_castellari.jpg",
      "giardini-weilburg.jpg",
      "IMG-20230502-WA0220.jpg",
      "IMG-20230502-WA0221.jpg",
      "IMG-20230502-WA0222.jpg",
      "IMG-20230502-WA0223.jpg",
      "IMG-20230502-WA0224.jpg",
      "IMG-20230502-WA0225.jpg",
      "IMG-20230502-WA0226.jpg",
      "IMG-20230502-WA0229.jpg",
      "IMG-20230503-WA0010.jpg",
      "IMG-20230503-WA0011.jpg",
      "IMG-20230503-WA0012.jpg",
      "IMG-20230503-WA0014.jpg",
      "IMG-20230503-WA0015.jpg",
      "IMG-20230503-WA0016.jpg",
      "IMG-20230503-WA0017.jpg",
      "IMG-20230503-WA0018.jpg",
      "IMG-20230503-WA0020.jpg",
      "IMG-20230503-WA0021.jpg",
      "IMG-20230503-WA0022.jpg",
      "IMG-20230503-WA0023.jpg",
      "IMG-20230503-WA0024.jpg",
      "IMG-20230503-WA0025.jpg",
      "IMG-20230503-WA0026.jpg",
      "IMG-20230503-WA0027.jpg",
      "IMG-20230503-WA0029.jpg",
      "IMG-20230503-WA0030.jpg",
      "IMG-20230503-WA0031.jpg",
      "IMG-20230503-WA0032.jpg",
      "IMG-20230503-WA0033.jpg",
      "IMG-20230503-WA0034.jpg",
      "IMG-20230503-WA0035.jpg",
      "IMG-20230503-WA0036.jpg",
      "IMG-20230503-WA0037.jpg",
      "IMG-20230503-WA0038.jpg",
      "IMG-20230503-WA0039.jpg",
      "IMG-20230503-WA0040.jpg",
      "IMG-20230503-WA0041.jpg",
      "IMG-20230503-WA0042.jpg",
      "Immagine WhatsApp 2023-04-29 ore 14.39.41.jpg",
      "Immagine WhatsApp 2023-05-18 ore 15.30.57.jpg",
      "Immagine WhatsApp 2023-05-18 ore 15.30.58.jpg",
      "Immagine WhatsApp 2023-05-18 ore 15.30.575.jpg",
      "Immagineà WhatsApp 2023-05-18 ore 15.30.57.jpg",
      "weilburg.jpg",
    ],
  },
    {
    title: "Lesignola 2023",
    description: "",
    folder: "photos/Trasferte/2023Lesignola/",
    cover: "",
    photos: [
      "1.jpg",
      "2.jpg",
      "3.jpg",
      "4.jpg",
      "5.jpg",
    ],
  },
    {
    title: "Festival 2021",
    description: "",
    folder: "photos/Festival/festival2021/",
    cover: "",
    photos: [
      "DSC_0324.jpg",
      "DSC_0331.jpg",
      "DSC_0332.jpg",
      "DSC_0334.jpg",
      "DSC_0340.jpg",
      "DSC_0344.jpg",
      "DSC_0347.jpg",
      "DSC_0351.jpg",
      "DSC_0359.jpg",
      "DSC_0362.jpg",
      "DSC_0366.jpg",
      "DSC_0367.jpg",
      "DSC_0369.jpg",
      "DSC_0373.jpg",
      "DSC_0374.jpg",
      "DSC_0375.jpg",
      "DSC_0376.jpg",
      "DSC_0377.jpg",
    ],
  },
    {
    title: "Festival 2019",
    description: "",
    folder: "photos/Festival/festival2019/",
    cover: "",
    photos: [
      "01.jpg",
      "02.jpg",
      "03.jpg",
      "04.jpg",
      "05.jpg",
      "06.jpg",
      "07.jpg",
      "08.jpg",
      "09.jpg",
      "10.jpg",
      "11.jpg",
      "12.jpg",
      "13.jpg",
      "14.jpg",
      "15.jpg",
      "16.jpg",
      "17.jpg",
      "18.jpg",
      "19.jpg",
      "20.jpg",
      "21.jpg",
      "22.jpg",
      "23.jpg",
      "24.jpg",
      "25.jpg",
      "26.jpg",
      "27.jpg",
      "28.jpg",
      "29.jpg",
      "30.jpg",
      "31.jpg",
      "32.jpg",
      "33.jpg",
      "34.jpg",
      "35.jpg",
      "36.jpg",
    ],
  },
    {
    title: "Weilburg 2018",
    description: "",
    folder: "photos/Trasferte/2018Weilburg/",
    cover: "00weilburg2018.png",
    photos: [
      "01.jpg",
      "02.jpg",
      "03.jpg",
      "04.jpg",
      "05.jpg",
      "06.jpg",
      "07.jpg",
      "08.jpg",
      "09.jpg",
      "10.jpg",
      "11.jpg",
      "12.jpg",
      "13.jpg",
      "14.jpg",
      "15.jpg",
      "16.jpg",
      "17.jpg",
      "18.jpg",
      "19.jpg",
      "20.jpg",
      "21.jpg",
      "22.jpg",
      "23.jpg",
      "24.jpg",
      "25.jpg",
      "26.jpg",
      "27.jpg",
      "28.jpg",
      "29.jpg",
      "30.jpg",
      "31.jpg",
      "32.jpg",
      "33.jpg",
      "34.jpg",
      "35.jpg",
      "36.jpg",
      "37.jpg",
      "38.jpg",
      "39.jpg",
      "40.jpg",
      "41.jpg",
      "42.jpg",
      "43.jpg",
      "44.jpg",
      "45.jpg",
      "46.jpg",
      "47.jpg",
      "48.jpg",
      "49.jpg",
      "50.jpg",
      "51.jpg",
      "52.jpg",
      "53.jpg",
      "54.jpg",
      "55.jpg",
      "56.jpg",
      "57.jpg",
      "58.jpg",
    ],
  },
    {
    title: "Varpalota 2018",
    description: "",
    folder: "photos/Trasferte/2018Varpalota/",
    cover: "00varpalota2018.jpg",
    photos: [
      "01.jpg",
      "02.jpg",
      "03.jpg",
      "04.jpg",
      "05.jpg",
      "06.jpg",
      "07.jpg",
      "08.jpg",
      "09.jpg",
      "10.jpg",
      "11.jpg",
      "12.jpg",
      "13.jpg",
      "14.jpg",
      "15.jpg",
      "16.jpg",
      "17.jpg",
      "18.jpg",
      "19.jpg",
      "20.jpg",
      "21.jpg",
      "22.jpg",
      "23.jpg",
      "24.jpg",
      "25.jpg",
      "26.jpg",
      "27.jpg",
      "28.jpg",
      "29.jpg",
    ],
  },
    {
    title: "Busana 2018",
    description: "",
    folder: "photos/Trasferte/2018Busana/",
    cover: "00.jpg",
    photos: [
      "01.jpg",
      "02.jpg",
      "03.jpg",
      "04.jpg",
      "05.jpg",
      "06.jpg",
      "07.jpg",
      "08.jpg",
      "09.jpg",
      "10.jpg",
      "11.jpg",
      "12.jpg",
      "13.jpg",
      "14.jpg",
      "15.jpg",
      "16.jpg",
      "17.jpg",
    ],
  },
    {
    title: "Weilburg 2016",
    description: "",
    folder: "photos/Trasferte/2016Weilburg/",
    cover: "00weilburg2016.png",
    photos: [
      "01.jpg",
      "02.jpg",
      "03.jpg",
      "04.jpg",
      "05.jpg",
      "06.jpg",
      "07.jpg",
      "08.jpg",
      "09.jpg",
      "10.jpg",
      "11.jpg",
      "12.jpg",
      "13.jpg",
      "14.jpg",
      "15.jpg",
      "16.jpg",
      "17.jpg",
      "18.jpg",
      "19.jpg",
      "20.jpg",
      "21.jpg",
      "22.jpg",
      "23.jpg",
      "24.jpg",
      "25.jpg",
      "26.jpg",
      "27.jpg",
      "28.jpg",
      "29.jpg",
      "30.jpg",
      "31.jpg",
      "32.jpg",
      "33.jpg",
      "34.jpg",
      "35.jpg",
      "36.jpg",
      "37.jpg",
      "38.jpg",
      "39.jpg",
      "40.jpg",
      "41.jpg",
      "42.jpg",
      "43.jpg",
      "44.jpg",
      "45.jpg",
      "46.jpg",
      "47.jpg",
      "48.jpg",
      "49.jpg",
      "50.jpg",
      "51.jpg",
      "52.jpg",
      "53.jpg",
      "54.jpg",
    ],
  },
    {
    title: "Buzet 2015",
    description: "",
    folder: "photos/Trasferte/2015Buzet/",
    cover: "",
    photos: [
      "00Buzet2015.PNG",
      "01.jpg",
      "02.jpg",
      "03.jpg",
      "04.jpg",
      "05.jpg",
      "06.jpg",
      "07.jpg",
      "08.jpg",
      "09.jpg",
      "10.jpg",
      "11.jpg",
      "12.jpg",
      "13.jpg",
      "14.jpg",
      "15.jpg",
      "16.jpg",
      "17.jpg",
      "18.jpg",
      "19.jpg",
      "20.jpg",
      "21.jpg",
      "22.jpg",
      "23.jpg",
      "24.jpg",
    ],
  },
    {
    title: "Varie",
    description: "",
    folder: "photos/Varie/",
    cover: "",
    photos: [
      "1.jpg",
      "2.jpg",
      "5.jpg",
      "013.jpg",
      "14dic_1.jpg",
      "14dic_2.jpg",
      "029.jpg",
      "123.jpg",
      "1234.jpg",
      "Armagh_rehearsals.jpg",
      "asd.jpg",
      "Cattura.PNG",
      "Cattura5.PNG",
      "cep1.jpg",
      "cep2.jpg",
      "coro.png",
      "d.jpg",
      "DSC_0103.jpg",
      "DSC_0228.jpg",
      "DSC_0251.jpg",
      "DSC_0253.jpg",
      "DSC_0296.jpg",
      "DSC_0348.jpg",
      "DSC_0355.jpg",
      "DSC_0374.jpg",
      "DSC_0395.jpg",
      "DSC_0424.jpg",
      "DSC_0439.jpg",
      "DSC_0454.jpg",
      "DSC_0490.jpg",
      "DSC_0519.jpg",
      "DSC_0826.jpg",
      "DSC_0848.jpg",
      "DSC_0893.jpg",
      "DSC_0901.jpg",
      "DSC_0916.jpg",
      "DSC_0931.jpg",
      "DSC_0932.jpg",
      "DSC_0946.jpg",
      "DSC_0976.jpg",
      "DSC_0983.jpg",
      "DSC_1068.jpg",
      "DSC_1229.png",
      "DSC_1448.jpg",
      "DSC_1488.jpg",
      "DSC05215.jpg",
      "DSC05233.jpg",
      "Facebook-20140928-035029.jpg",
      "Facebook-20140928-035212.jpg",
      "Facebook-20140928-040125.jpg",
      "Facebook-20140928-040206.jpg",
      "Facebook-20140928-041107.jpg",
      "Facebook-20140928-041407.jpg",
      "Facebook-20140928-041600.jpg",
      "foto-de-andr-2018.jpg",
      "Foto2015co.jpg",
      "fumetto.jpg",
      "h1.jpg",
      "h2.jpg",
      "h3.jpg",
      "IMG_0647.png",
      "IMG_0668.png",
      "IMG_5056.jpg",
      "IMG_5058.jpg",
      "IMG-20190212-WA0006.jpg",
      "IMG-20190212-WA0008.jpg",
      "IMG-20190212-WA0009.jpg",
      "IMG-20220925-WA0046.jpg",
      "IMG-20220925-WA0051.jpg",
      "IMG-20220925-WA0055.jpg",
      "img1.jpg",
      "img2.jpg",
      "img3.jpg",
      "metropolis19_1.jpg",
      "metropolis19_2.jpg",
      "metropolis19_3.jpg",
      "miste123.jpg",
      "Natale15_1.jpg",
      "Natale15_2.jpg",
      "Natale15_3.jpg",
      "Natale15_4.jpg",
      "Natale18_1.jpg",
      "Natale18_2.jpg",
      "Natale18_3.jpg",
      "Philippinum2019.jpg",
      "PHOTO-2019-09-08-23-37-03.jpg",
      "primaguerra1.jpg",
      "primaguerra2.jpg",
      "qc0422-1.jpg",
      "qc0422-2.jpg",
      "Rainbow-Children-team-1.jpg",
      "SA10.png",
      "SA15.png",
      "tricolore1.jpg",
      "tricolore2.jpg",
      "tricolore3.jpg",
      "tricolore4.jpg",
    ],
  },
  {
    title: "Archivio Stampa",
    description: "",
    folder: "photos/Archivio Stampa/",
    cover: "00.PNG",
    photos: [
      "ART1.jpg",
      "ART2.jpg",
      "ART3.jpg",
      "ART4.jpg",
      "ART5.jpg",
      "ART6.PNG",
      "ART7.jpg",
      "ART8.png",
      "ART9.PNG",
      "ArticoloWeilburg.jpg",
      "Facebook-20140928-040021.jpg",
      "IMG_20180516_200345.jpg",
    ],
  },
];
