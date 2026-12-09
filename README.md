# Sito di Futuro in Musica

Sito statico: niente da installare, basta caricare la cartella su un
qualsiasi hosting (Cloudflare Pages, GitHub Pages, Netlify…).

## Struttura delle cartelle

```
index.html            pagina iniziale (deve restare qui, nella cartella principale)
favicon.svg           icona del sito
fonts/                caratteri tipografici
photos/               tutte le foto (album, volantini, ritratti, foto della home)
miniature/            le versioni leggere delle foto: le crea GitHub da solo
                      (vedi "Versioni leggere delle foto"), non si modificano
.github/workflows/    istruzioni per GitHub: creare le miniature e
                      pubblicare su Aruba
src/
  pages/              le altre pagine (concerti.html, galleria.html, …)
  scripts/data.js     i DATI del sito: di solito si modifica solo questo
  scripts/shared.js   funzioni usate sia dal sito sia dallo script di pubblicazione
  scripts/site.js     il codice che costruisce le pagine
  style/style.css     lo stile (colori, caratteri, impaginazione)
  tools/              strumento per creare gli album, script che crea
                      le pagine degli eventi, script che toglie la
                      posizione GPS dalle foto e script che crea le
                      miniature (non fanno parte del sito)
eventi/               pagine degli eventi: le crea Cloudflare a ogni
                      pubblicazione, NON vanno su GitHub e non si modificano
                      (lo stesso vale per src/scripts/elenco-foto.js)
concerti/ galleria/…  copie delle pagine per gli indirizzi corti: le crea
                      lo script di pubblicazione, come eventi/
.htaccess             regole di sicurezza per il server di Aruba
.gitignore            file che non devono finire su GitHub
```

## Cosa modificare

| Per cambiare…                         | apri                                        |
|---------------------------------------|---------------------------------------------|
| nome, email, chiave del modulo        | `src/scripts/data.js` → `SITE`              |
| indirizzo del sito, hashtag           | `src/scripts/data.js` → `SITE`              |
| codice fiscale (5 per mille)          | `src/scripts/data.js` → `SITE`              |
| link a Facebook e Instagram           | `src/scripts/data.js` → `SITE` (lascia `""` per nascondere il pulsante) |
| voci del menu                         | `src/scripts/data.js` → `MENU`              |
| sostenitori e ringraziamenti (piè di pagina) | `src/scripts/data.js` → `SUPPORTERS`, stemmi in `photos/Sostenitori/` |
| concerti, eventi, racconti, volantini | `src/scripts/data.js` → `EVENTS`            |
| volantini dei concerti                | `photos/Volantini/`, con la data nel nome (si collegano da soli) |
| programmi dei concerti in PDF         | `photos/Programma/`, con la data nel nome (si collegano da soli) |
| gruppi (orchestra, ensemble jazz, …)  | `src/scripts/data.js` → `GROUPS`            |
| componenti (un elenco per gruppo)     | `src/scripts/data.js` → `PLAYERS`           |
| direttori, maestri, collaboratori passati | `src/scripts/data.js` → `CONDUCTORS`    |
| attività (ensemble jazz, …)           | `src/scripts/data.js` → `ACTIVITIES`        |
| album della galleria                  | `src/scripts/data.js` → `GALLERY`           |
| foto di un album                      | la sua cartella in `photos/` (si leggono da sole) |
| foto grande della pagina iniziale     | sostituisci `photos/orchestra.jpg`          |
| testi di storia, associazione, contatti | il file `.html` in `src/pages/`           |
| informativa privacy                   | `src/pages/privacy.html`                    |
| colori e caratteri                    | `src/style/style.css`, sezione 1            |
| temi di Natale e Pasqua (accesi o spenti) | `src/scripts/data.js` → `TEMI`         |

Gli eventi passati si spostano da soli nell'Archivio (e gli ultimi tre
compaiono anche in fondo alla pagina Concerti).

## Orchestra, ensemble jazz e altri gruppi

In Concerti, Archivio, Galleria, Componenti e Storia, sotto il titolo,
c'è un selettore per vedere solo la parte di un gruppo. I gruppi sono
elencati in `GROUPS` (in `data.js`); il primo è l'orchestra.

- **Concerti, eventi e album**: aggiungi `group: "jazz"` a quelli
  dell'ensemble. Senza `group` sono dell'orchestra. Qui il selettore ha
  anche la voce "Tutti" (la scelta iniziale), e le voci degli altri
  gruppi hanno l'etichetta "Ensemble jazz".
- **Più gruppi insieme**: quando suonano insieme, scrivi tutti i gruppi
  tra parentesi quadre, `group: ["orchestra", "jazz"]`. L'evento compare
  sotto ciascun gruppo (e una volta sola in "Tutti"), con l'etichetta
  "Orchestra ed Ensemble jazz".
- **Gli album seguono i loro eventi**: un album collegato a un evento
  (da solo o con `album: "…"`) prende i gruppi dell'evento, senza
  scriverli anche nell'album. Le foto di un concerto di orchestra ed
  ensemble jazz compaiono quindi in Galleria sotto entrambi; quelle di un
  concerto del solo ensemble jazz solo sotto l'ensemble, anche se stanno
  nella cartella dell'orchestra. Il `group` scritto in un album si
  aggiunge a quelli dei suoi eventi; un album senza eventi né `group` è
  dell'orchestra.
- **Componenti**: in `PLAYERS` c'è un elenco per gruppo
  (`orchestra: { … }`, `jazz: { … }`); in `CONDUCTORS` ogni persona ha
  il suo `group` (senza, è dell'orchestra; chi segue più gruppi:
  `group: ["orchestra", "jazz"]`, e compare sotto ciascuno).
- **Testi scritti nelle pagine** (racconto in `storia.html`): i blocchi con `data-group="jazz"`
  compaiono solo quando è scelto l'ensemble jazz, quelli con
  `data-group="orchestra"` solo per l'orchestra.
- **Attività**: con `group: "jazz"`, nella scheda dell'attività
  compaiono i link a concerti, componenti, foto e storia dell'ensemble.

La scelta resta valida passando da una pagina all'altra e compare
nell'indirizzo (es. `concerti.html?gruppo=jazz`): si può condividere
il link che apre direttamente la parte dell'ensemble. La pagina iniziale
non ha il selettore: il "Prossimo concerto" è il primo in calendario,
di qualunque gruppo.

Se in `group` c'è un gruppo che non esiste in `GROUPS` (es. `"jaz"`),
lo script di pubblicazione lo segnala tra i "Da controllare".

Per aggiungere un gruppo: una riga in `GROUPS`
(es. `{ id: "coro", name: "Coro" }`), un elenco in `PLAYERS` e i
blocchi `data-group="coro"` in `storia.html`.

## Filtrare per tipo (concerti, festival, trasferte…)

In Archivio e Galleria, sotto il selettore dei gruppi, ce n'è un
secondo per vedere un tipo solo: **Tutti gli eventi** (o **Tutti gli
album**) · **Concerti** · **Festival** · **Trasferte**…

- Le voci vengono dal campo `type` degli eventi (`type: "Festival"`):
  gli eventi senza `type` sono i **Concerti**. Un tipo nuovo (es.
  `type: "Rassegna"`) diventa da solo una voce nuova, al plurale
  ("Rassegne"); i tipi di più parole restano come sono scritti.
  Scrivi sempre lo stesso tipo nello stesso modo (maiuscole e
  minuscole non contano).
- Compaiono solo i tipi che ci sono nel gruppo scelto; se ce n'è uno
  solo, il selettore non compare.
- **Gli album prendono il tipo dei loro eventi**, come per i gruppi:
  l'album collegato al Festival 2019 sta sotto "Festival". A un album
  che non è di nessun evento si può dare il tipo in `GALLERY`
  (`type: "Trasferta"`, come "Busana 2018"); senza, sta sotto **Altro**.
- La scelta si vede nell'indirizzo (es. `archivio.html?tipo=festival`):
  il link si può condividere.
- **Frecce degli eventi**: aprendo un evento dall'Archivio, le frecce
  "Evento precedente" e "Evento successivo" passano solo per gli eventi
  passati con il gruppo e il tipo scelti, e si fermano al primo e
  all'ultimo; "← Archivio eventi" riporta all'archivio con gli stessi
  filtri. Aprendo un evento da altre pagine le frecce passano per tutti
  gli eventi, anche quelli in calendario.

## Sostenitori nel piè di pagina

In fondo a ogni pagina, sopra nome ed email, compaiono gli stemmi (o i
loghi) dei sostenitori e qualche riga di ringraziamento. Si scrivono in
`SUPPORTERS`, in `data.js`:

```js
const SUPPORTERS = {
  title: "Con il sostegno di",
  thanks: `Un grazie di cuore a…`,
  list: [
    { name: "Comune di …", logo: "photos/Sostenitori/comune.png", url: "https://…" },
  ],
};
```

- Metti gli stemmi in `photos/Sostenitori/`, meglio PNG o SVG con lo
  sfondo trasparente: sono alti circa 70 pixel, quindi bastano immagini
  piccole (300 pixel di altezza è già abbondante).
- `url` è facoltativo: con il link, cliccando lo stemma si apre il sito
  del sostenitore.
- Se uno stemma non si trova compare solo il nome; lo script di
  pubblicazione lo segnala tra i "Da controllare".
- Con `list: []` e `` thanks: `` `` la sezione sparisce.

## Direttori, maestri e collaboratori passati

Sono tutti in `CONDUCTORS`, in `data.js`, nell'ordine in cui compaiono
nella pagina Componenti. Per ciascuno: nome, ruolo, gruppo, foto, anni,
`summary` (le due righe sotto il nome) e `text` (la biografia completa).

- Chi ha `text` ha una pagina tutta sua, che si apre cliccando il nome o
  la foto: `src/pages/persona.html?p=nome-cognome`.
- Quando qualcuno smette di collaborare, aggiungi `past: true`: passa da
  solo in fondo alla pagina, sotto "Collaboratori passati", e la sua
  pagina resta raggiungibile. La sezione compare solo se il gruppo
  scelto ha almeno un collaboratore passato.
- Senza foto (o se la foto non si trova) compare il cerchio con le
  iniziali.

## Indirizzi delle pagine

Ogni pagina si apre con un indirizzo corto: `sito.it/concerti/`,
`sito.it/galleria/`, `sito.it/contatti/`… (il nome del file senza
`.html`), e il nome del sito porta a `sito.it/`.

- Le crea lo **script di pubblicazione**: copia ogni pagina di
  `src/pages/` in una cartella con il suo nome (`concerti/index.html`).
  Le pagine da modificare restano quelle di `src/pages/`: le cartelle si
  ricreano a ogni pubblicazione e non vanno modificate né salvate su
  GitHub (sono in `.gitignore`).
- **I link** (menu, pulsanti, link nei testi come `contatti.html` o
  `src/pages/concerti.html`) diventano da soli indirizzi corti: in
  `data.js` e nelle pagine si continuano a scrivere come prima.
- **Una pagina nuova** (es. `src/pages/rassegna.html`) ha da sola il suo
  indirizzo `sito.it/rassegna/`. Aggiungi `/rassegna/` a `.gitignore`.
  Il nome del file deve essere tutto minuscolo, senza spazi né accenti
  (usa il trattino: `nuova-pagina.html`), e diverso dalle cartelle che
  ci sono già (`photos`, `miniature`, `fonts`, `eventi`, `src`): altrimenti la pagina
  resta con l'indirizzo lungo e lo script lo segnala tra i "Da controllare".
- **I vecchi indirizzi** (`…/src/pages/concerti.html`, magari salvati o
  condivisi su WhatsApp) portano da soli a quelli corti, con gli eventuali
  `?gruppo=…` e `#…`: lo fa una regola in `.htaccess`, quindi solo sul
  sito pubblicato su Aruba. Non vale per `evento.html`, il modello degli
  eventi. Unico caso da evitare: una pagina con lo stesso nome di una
  cartella che c'è già (es. `photos.html`) non ha l'indirizzo corto e il
  suo indirizzo porterebbe alla cartella. Lo script la segnala tra i
  "Da controllare": rinominala.
- Aprendo il sito dal computer, senza lanciare lo script, i link usano
  gli indirizzi lunghi, come prima.

## Temi di Natale e Pasqua

Nei periodi di festa il sito si veste da solo, senza fare niente:

- **Natale**, dal 1 dicembre al 6 gennaio: neve che cade dietro al
  contenuto (testi, schede e foto restano sopra), un cappellino rosso
  sulla nota del logo e una fila di lucine sotto il menu.
- **Pasqua**, dalla domenica delle Palme al lunedì dell'Angelo: petali
  color pastello che cadono dietro al contenuto e un ovetto accanto al
  nome. La data di Pasqua cambia ogni anno e si calcola da sola.

Per spegnere un tema, in `data.js` → `TEMI` scrivi `false` al posto di
`true` (es. `natale: false`).

**Anteprima**: per vedere un tema in qualunque giorno, aggiungi
all'indirizzo di una pagina `?tema=natale` o `?tema=pasqua`
(es. `…/src/pages/concerti.html?tema=natale`). Funziona anche con il
tema spento, quindi si può provare prima di accenderlo.

- Al centro, dietro ai testi, i fiocchi sono più tenui che ai lati.
- Il riquadro con la foto in cima alla pagina iniziale copre la neve,
  come ogni altro contenuto.
- Chi ha attivato "riduci movimento" sul telefono o sul computer vede
  solo le decorazioni, senza neve né petali. Quando la scheda del
  browser non è in primo piano la neve si ferma e non consuma batteria.
- Il codice è in `src/scripts/stagioni.js` (date, colori, quantità di
  neve), lo stile in `src/style/stagioni.css`. Lo carica `site.js`, quindi
  vale da solo anche per le pagine nuove.

## Le tappe nella Storia

In `storia.html` le tappe stanno dentro il racconto: ogni tappa si scrive
subito **prima** del paragrafo a cui si riferisce:

```html
<div class="tappa"><span class="year">2016</span> Fondazione di Futuro in Musica</div>
<p>Sin dall’inizio, l’Orchestra…</p>
```

Sul computer compaiono nel margine a sinistra, all'altezza del loro
paragrafo, unite da una linea; sul telefono come piccola etichetta sopra
il paragrafo. Due tappe di seguito si mettono una sotto l'altra. L'ultima
ha il pallino pieno.

## Percorsi delle foto

In `data.js` i percorsi si scrivono **sempre a partire dalla cartella
principale**, cioè iniziano con `photos/`:

```js
poster: "photos/Volantini/locandina_2312-1.jpg",
folder: "photos/Trasferte/2023Weilburg/",
image:  "photos/Ensemble Jazz 49/ensamblejazz49.JPG",
```

Il sito li sistema da solo, quindi funzionano sia dalla pagina iniziale
sia dalle pagine in `src/pages/`.

Fa eccezione solo chi scrive un'immagine **direttamente in una pagina
HTML** di `src/pages/`:
lì il percorso parte dalla pagina, quindi va scritto
`../../photos/nome-foto.jpg`. In `index.html`, che sta nella cartella
principale, basta `photos/nome-foto.jpg`.

Attenzione a maiuscole e minuscole: su internet `Foto.JPG` e `foto.jpg`
sono file diversi. Se una foto non si trova, al suo posto compare la
scritta "Foto non trovata".

## Volantini dei concerti

Metti il volantino in `photos/Volantini/` chiamandolo con la data del
concerto, come le foto: `Anno_Mese_Giorno_Posto` (es.
`2026_12_08_Rivalta.jpg`). Il concerto di quel giorno lo prende **da
solo**: nel campo `poster` si può lasciare `""`. Valgono le stesse
regole degli album: stesso giorno, oppure stesso mese o anno con una
parola in comune tra il nome del file e il titolo o il luogo del
concerto (`2026_12_concerto_quattro_castella.pdf` → concerto di dicembre
2026 a Quattro Castella). Se due concerti sono nello stesso giorno, ogni
volantino va a quello con il posto giusto; se per un concerto ci sono
sia un'immagine sia un PDF, vince l'immagine. Lo script di pubblicazione
elenca i volantini trovati da soli.

Se il volantino ha un nome diverso (es. `locandina_2312-1.jpg`) o quello
trovato è sbagliato, scrivi il percorso nel campo `poster` del concerto:
quello scritto a mano vale sempre. Con `poster: "nessuno"` il concerto
resta senza volantino. La cartella si cambia in `data.js` → `SITE.posters`. Compare come miniatura nella scheda del concerto:
cliccandola si ingrandisce, e sotto c'è il link "Scarica il volantino".
Va bene anche un PDF: in quel caso compare solo il link.

## Programmi in PDF

Oltre al testo breve in `program`, un concerto può avere il programma in
PDF: compare il link **Programma (PDF)** da scaricare, nella scheda del
concerto e nell'articolo. Metti il PDF in `photos/Programma/` chiamandolo
con la data del concerto, come i volantini (es. `2026_12_08_Rivalta.pdf`,
oppure `2026_12_programma_natale.pdf` → concerto di dicembre 2026 con
"natale" nel titolo): il concerto lo prende **da solo**, con le stesse
regole dei volantini. Lo script di pubblicazione elenca i programmi
trovati da soli.

Se il PDF ha un nome diverso o quello trovato è sbagliato, scrivi il
percorso nel campo `programFile` del concerto (es.
`programFile: "photos/Programma/programma-natale.pdf"`); con
`programFile: "nessuno"` il concerto resta senza PDF. Se non serve il
testo, si può scrivere il percorso direttamente in `program`. La
cartella si cambia in `data.js` → `SITE.programs`.

## Eventi e articoli

Ogni voce di `EVENTS` è insieme il concerto in calendario e il suo
articolo: ha una pagina sua, all'indirizzo `eventi/titolo-anno/`
(es. `eventi/concerto-di-natale-2026/`). La si raggiunge cliccando il
titolo nel calendario, nell'archivio o dall'album collegato.

Oltre a data, luogo e volantino, un evento può avere:

- `map`: il link di Google Maps, solo se serve. Ogni concerto in
  programma ha il pulsante **Come arrivare**, che apre il percorso fino
  al luogo scritto in `place`: scrivilo preciso (es. "Chiesa di Rivalta,
  Reggio Emilia"). Se Maps non trova il posto giusto, in Google Maps
  cerca il luogo, Condividi → Copia link, e incollalo in `map`.
- `text`: il racconto, tra apici inversi `` ` ``. Una riga vuota inizia
  un nuovo paragrafo; un semplice "a capo" vale come uno spazio.
  Corsivo, titoletti, elenchi, citazioni e il resto: vedi "Come si
  scrivono i testi".
- `album`: il titolo di un album della galleria. Le prime 12 foto
  compaiono nell'articolo, con il link a tutto l'album; nell'album
  compare il link "Leggi il racconto". **Di solito non serve**: un
  evento senza `album` si collega da solo all'album giusto:
  - con la **stessa data**: foto `2012_05_27_…` ↔ evento del `2012-05-27`;
  - oppure con lo **stesso mese o anno** (se l'album non ha il giorno) e
    almeno una **parola in comune** tra il luogo o il titolo dell'evento
    e il titolo dell'album: evento "Trasferta a Weilburg" del 2023, luogo
    "Weilburg, Germania" → album "Weilburg 2023". Parole troppo comuni
    ("concerto", "chiesa", "trasferta"…) e parole sotto le 4 lettere non
    contano.

  Lo script di pubblicazione elenca i collegamenti trovati da solo. Se
  uno è sbagliato scrivi `album: "titolo giusto"`; con
  `album: "nessuno"` l'evento non ha nessun album (come per `poster`,
  `album: ""` vuol dire "trovalo da solo"). Gli album creati dai nomi delle foto
  (vedi Galleria) che corrispondono a un evento prendono il titolo
  dell'evento.
- `endDate`: l'ultimo giorno di un evento **su più giorni** (una
  trasferta, un festival), scritto come `date`:
  ```js
  date:    "2023-07-14",
  endDate: "2023-07-16",
  ```
  Sul sito compare "14–16 luglio 2023" (o "30 giugno – 2 luglio 2023"
  se cambia il mese). Mentre si svolge l'evento ha l'etichetta "In
  corso", e passa nell'Archivio solo dopo l'ultimo giorno. Foto,
  volantini e programmi con la data di uno qualunque dei giorni si
  collegano da soli all'evento. Se `endDate` è scritto male (prima di
  `date`, o `date` senza il giorno) l'evento resta su un giorno solo e
  lo script di pubblicazione lo segnala.
- **Eventi senza giorno**: se non si sa il giorno, scrivi solo anno e
  mese, `date: "2014-05"` (o solo l'anno, `"2014"`). Sul sito compare
  "maggio 2014", senza giorno né giorno della settimana; un evento del
  mese in corso resta tra i Concerti fino alla fine del mese.
- `type`: un'etichetta come "Trasferta" o "Festival".
- `id`: solo se cambi il titolo di un evento già condiviso: scrivi qui il
  vecchio indirizzo (es. `"concerto-di-natale-2026"`) e i link già
  inviati continueranno a funzionare.

Per un evento passato di cui non c'è niente da raccontare basta non
scrivere `text`: compare comunque nell'archivio.

## Come si scrivono i testi

Racconti degli eventi (`text`), programmi (`program`), biografie
(`summary` e `text`), descrizioni di album e attività e ringraziamenti
dei sostenitori (`thanks`) si scrivono tutti allo stesso modo:

| Per avere…                         | scrivi                                         |
|------------------------------------|------------------------------------------------|
| un nuovo paragrafo                 | una riga vuota                                 |
| un a capo nello stesso paragrafo   | ` /` (spazio e barra) alla fine della riga     |
| *corsivo*                          | `*parole*`                                     |
| **grassetto**                      | `**parole**`                                   |
| un link                            | `[testo](https://www.sito.it)`                 |
| un titoletto                       | `## Titoletto` su una riga                     |
| un elenco puntato                  | una voce per riga, che inizia con `- `         |
| una citazione                      | righe che iniziano con `> `                    |

```js
text: `
  Maestri Concertatori: /
  D. Castellari, A. Vezzani.

  ## Il programma
  - Mozart, *Eine kleine Nachtmusik*
  - Bach, *Aria sulla quarta corda*

  > La musica è il modo più bello di stare insieme. /
  > — *Davide Castellari*
`,
```

- Un "a capo" semplice vale come uno spazio: le righe lunghe si possono
  spezzare senza cambiare il testo. Per andare davvero a capo serve
  ` /`; la `\` a fine riga non funziona, perché dentro gli apici inversi
  sparisce insieme all'a capo.
- Le citazioni compaiono in carattere da macchina da scrivere (Courier
  Prime, in `fonts/`), con una riga colorata a sinistra.
- Una riga normale scritta subito sotto una voce dell'elenco o una
  citazione ne fa ancora parte: per tornare a un paragrafo normale
  lascia una riga vuota.
- Nel programma e nei ringraziamenti, che sono già in corsivo, il
  `*corsivo*` compare dritto, per risaltare.
- Nelle anteprime dei link e in "Copia il testo" i simboli spariscono:
  restano il testo, gli a capo e i "•" degli elenchi.
- Nelle pagine HTML (`storia.html`, `associazione.html`…) si scrive
  direttamente in HTML: `<em>corsivo</em>`, `<strong>grassetto</strong>`,
  `<blockquote class="text-quote">citazione</blockquote>`.

## Condividere un evento

In fondo a ogni articolo c'è il riquadro **Condividi**:

- **WhatsApp, Facebook, Copia il link** (e sul telefono **Condividi…**):
  nell'anteprima del link compaiono il titolo, l'inizio del testo e la
  locandina (oppure la copertina dell'album).
- **Copia il testo**: un testo pronto per Instagram o per un post, con
  titolo, data, luogo, racconto, link e gli hashtag di `SITE.hashtags`.
- **Scarica la locandina**, da allegare al post.

Perché l'anteprima abbia l'immagine, in `SITE.url` deve esserci
l'indirizzo vero del sito. Le locandine devono essere **leggere**: sopra
i 300 KB circa WhatsApp spesso non le mostra. Le anteprime vengono
salvate da WhatsApp e Facebook: se cambi la locandina dopo aver già
condiviso il link, la vecchia anteprima può restare per qualche giorno.

## Anteprima dei link delle altre pagine

Anche la pagina iniziale e le pagine di `src/pages/` hanno l'anteprima
quando si condivide il link: titolo e descrizione sono quelli scritti in
cima a ogni pagina (`<title>` e `<meta name="description">`), l'immagine
è `photos/orchestra.jpg` (tienila sotto i 300 KB circa). La scrive lo
script di pubblicazione prima di `</head>`, tra i commenti `ANTEPRIMA`:
non va modificata a mano.

## Pubblicazione (Cloudflare Pages)

Le pagine in `eventi/` le crea lo script
`src/tools/genera-pagine-eventi.mjs`, che Cloudflare lancia a ogni
pubblicazione. Va impostato una volta sola, in Cloudflare:
**Workers & Pages → il progetto → Settings → Build**:

- Build command: `node src/tools/genera-pagine-eventi.mjs`
- Build output directory: `/`

Se `data.js` contiene un errore (una virgola o un apice mancante) lo
script si ferma e la pubblicazione non avviene: il sito resta com'era e
nel registro della build di Cloudflare c'è scritto dove si trova l'errore.
Lo script segnala anche, come "Da controllare", volantini o album non
trovati, cartelle degli album mancanti o vuote e immagini troppo
pesanti per le anteprime.

## Pubblicazione su Aruba (in alternativa a Cloudflare)

Se il sito sta sull'hosting Linux di Aruba, lo pubblica GitHub da solo
a ogni modifica: crea le pagine degli eventi e carica via FTP solo i
file cambiati. Le istruzioni sono in `.github/workflows/pubblica-aruba.yml`.
Da fare una volta sola:

1. Su GitHub: **Settings → Secrets and variables → Actions → New
   repository secret**, e aggiungi `FTP_SERVER`, `FTP_USERNAME` e
   `FTP_PASSWORD` (i dati FTP sono nel pannello di Aruba).
2. Se i file del sito non vanno nella cartella principale dello spazio
   FTP, nella scheda **Variables** aggiungi `FTP_DIR` con la cartella
   giusta e la "/" finale.
3. In `data.js`, `SITE.url` deve avere l'indirizzo vero del sito.
4. Scheda **Actions** → "Pubblica su Aruba" → **Run workflow**. La
   prima volta carica tutte le foto e ci mette un po'.

Se il primo tentativo si ferma con un errore di certificato o di
collegamento, aggiungi tra le Variables `FTP_PROTOCOL` = `ftp`.
Attenzione: con `ftp` la password viaggia senza protezione. Usalo solo
se proprio non c'è altro modo, e in quel caso cambia spesso la password
FTP dal pannello di Aruba.

Il certificato per https è incluso nell'hosting Linux di Aruba. Usa
un posto solo alla volta: se pubblichi su Aruba, scollega il progetto
da Cloudflare (e viceversa), così non esistono due copie del sito.

**Provare sul computer.** Aprendo direttamente i file `.html`, gli
articoli si aprono comunque (tramite `src/pages/evento.html?e=…`). Per
vedere le pagine esattamente come online serve [Node.js](https://nodejs.org):
dalla cartella del sito lancia `node src/tools/genera-pagine-eventi.mjs`.

### Le regole del server (`.htaccess`)

Il file `.htaccess`, nella cartella principale, dà al server di Aruba
alcune regole di sicurezza:

- nessuno può vedere l'**elenco dei file** di una cartella (ad esempio
  tutte le foto di `photos/`, anche quelle non pubblicate negli album);
- non si possono aprire i file nascosti (`.git`, `.DS_Store`, il
  registro dei caricamenti FTP), il README e gli script di `src/tools/`;
- il sito può caricare **solo i propri file**: se qualcuno riuscisse a
  inserire del codice in una pagina, il browser non lo eseguirebbe. Unica
  eccezione: il modulo contatti, che invia a Web3Forms;
- altri siti non possono mostrare il sito dentro le loro pagine.
- i vecchi indirizzi delle pagine (`src/pages/…html`) portano a quelli
  corti (vedi "Indirizzi delle pagine").

Inoltre comprime le pagine e dice ai browser per quanto tenere i file
(le modifiche a `data.js` si vedono subito, le foto dopo al massimo un
giorno).

- **Se dopo la pubblicazione il sito mostra "Errore 500"**, cancella
  `.htaccess` dal File Manager del pannello di Aruba (o via FTP): il sito
  torna subito come prima. Succede solo se il piano di hosting non
  permette una delle regole.
- **Se aggiungi un servizio esterno** (un video di YouTube, una mappa,
  un modulo diverso…) e non compare, va aggiunto alla riga
  `Content-Security-Policy` di `.htaccess`.
- La riga `Strict-Transport-Security` (https obbligatorio) è spenta: le
  istruzioni per attivarla sono nel file.

### File che non vanno su GitHub (`.gitignore`)

`.gitignore` elenca i file che GitHub deve ignorare: i file nascosti
creati da Mac e Windows (`.DS_Store`, `Thumbs.db`…) e quelli creati
dallo script di pubblicazione (`eventi/`, `src/scripts/elenco-foto.js`).
Così non finiscono nemmeno sul sito.

Vale solo per i file nuovi: quelli già salvati su GitHub restano. Per
toglierli, cancellali da GitHub (o con GitHub Desktop) una volta sola.

## Posizione GPS nelle foto

Le foto scattate col telefono contengono quasi sempre, nascosto, il
**luogo in cui sono state scattate**. Chi scarica la foto dal sito
potrebbe leggerlo: una foto fatta a casa rivela l'indirizzo di casa.

- **Lo script di pubblicazione controlla tutte le foto** di `photos/` e
  le elenca tra i "Da controllare".
- **Durante la pubblicazione** (GitHub o Cloudflare) toglie la posizione
  dalle copie che vanno online: sul sito le foto non la contengono
  anche se nessuno legge gli avvisi.
- **Nelle foto su GitHub però resta.** Per toglierla anche lì, dalla
  cartella del sito, sul computer (serve [Node.js](https://nodejs.org)):

  ```
  node src/tools/togli-gps.mjs
  ```

  Lo script toglie la posizione da tutte le foto di `photos/` ed elenca
  quelle cambiate: poi salvale su GitHub come ogni altra modifica. Per
  una cartella sola: `node src/tools/togli-gps.mjs photos/Galleria`.
  L'immagine resta identica: si cancellano solo i dati della posizione.
- Se il repository su GitHub è pubblico, le versioni vecchie delle foto
  restano nella sua cronologia. Il modo più semplice per evitarlo è
  tenere il repository **privato** (Settings → General → Danger Zone →
  Change visibility): il sito su Aruba funziona lo stesso.
- Meglio ancora, togli la posizione prima di caricarle: su iPhone,
  quando condividi una foto tocca **Opzioni** in alto e spegni
  **Posizione**; su Mac, in Anteprima: **Strumenti → Mostra ispettore →
  (i) → GPS → Rimuovi informazioni sulla posizione**.

Funziona con le foto JPG, PNG e WebP.

## Galleria

- Un album per evento, ognuno con la sua cartella dentro `photos/`.
- **Le foto si prendono da sole dalla cartella**: in `GALLERY` basta
  scrivere titolo e `folder` dell'album (es.
  `photos/Trasferte/2023Weilburg/`), senza i nomi dei file. A ogni
  pubblicazione lo script elenca le foto della cartella (jpg, png, webp)
  in ordine di nome: con nomi come `2023_weilburg_1.jpg`,
  `2023_weilburg_2.jpg`… il 2 viene prima del 10. Per aggiungere o
  togliere foto basta aggiungerle o toglierle dalla cartella.
- **Foto divise per anno o per nome**: chiamando le foto
  `anno_nome_numero` (es. `2012_concerto_natale_3.jpg`), dentro l'album
  compare il selettore **Tutte · Per anno · Per nome** e le foto sono
  divise in sezioni con il loro titolo. Le foto con lo stesso nome
  stanno insieme, qualunque sia il numero. Per anno si parte dal più
  recente, per nome in ordine alfabetico. All'apertura l'album è diviso
  per anno; per cambiare, aggiungi all'album in `data.js`
  `view: "nome"` (o `"tutte"`). Il selettore compare solo se l'album ha
  almeno due anni o due nomi; le foto con un nome diverso finiscono in
  fondo, sotto "Altre foto".
- **Album creati dai nomi delle foto**: aggiungendo `split: true` a un
  album in `data.js` (c'è già su "Orchestra", cartella `photos/Galleria/`),
  le sue foto non formano un unico album ma tanti album, uno per ogni
  anno, data e posto scritti nel nome del file
  `Anno_Mese_Giorno_Posto_numero` (mese e giorno facoltativi):
  `2012_05_27_reggio_emilia_1.jpg` → album "Reggio emilia 2012", con la
  data 27 maggio 2012; `2015_buzet_3.jpg` → album "Buzet 2015". Gli album
  nuovi sono ordinati insieme agli altri, dal più recente (per gli album
  senza `date` vale l'anno scritto nel titolo, es. "Weilburg 2023"); un evento li può
  indicare in `album` con il loro titolo. Le foto con un nome diverso
  restano in un album con il titolo scritto in `data.js`. Gli album senza
  `split` (Trasferte, Festival…) restano come sono. Se uno stesso posto
  ha foto di giorni diversi nello stesso anno, nascono due album e al
  titolo si aggiunge la data; per tenerli insieme (es. una trasferta di
  tre giorni) chiama le foto solo con anno e posto, o con anno, mese e posto.
  Lo script di pubblicazione elenca gli album creati e avvisa se due album
  hanno lo stesso titolo.
- **Album creati dai nomi delle foto che corrispondono a un evento**: se
  un album nato dai nomi delle foto corrisponde a un evento di `EVENTS`
  (stesse regole del collegamento automatico: stesso giorno, oppure
  stesso mese o anno con una parola in comune), diventa l'album
  dell'evento e **prende il suo titolo e la sua data**:
  `2026_12_08_rivalta_1.jpg` + evento "Concerto di Natale" dell'8
  dicembre 2026 → album "Concerto di Natale", 8 dicembre 2026, con le
  foto nell'articolo. Foto con il giorno vanno anche a un evento dello
  stesso mese, se hanno una parola in comune: per una trasferta di più
  giorni, `2023_07_14_weilburg_1.jpg` e `2023_07_16_weilburg_1.jpg`
  finiscono entrambe nell'evento "Trasferta a Weilburg" del 15 luglio,
  in un album solo. Se l'evento indica in `album` un album scritto in
  `GALLERY` (es. `album: "Weilburg 2023"`), le foto si aggiungono a
  quello, che tiene il suo titolo. Lo script di pubblicazione elenca gli
  album nati così, con il titolo che avrebbero avuto (es. `Concerto di
  Natale ← Rivalta 2026`). Se le foto finiscono nell'evento sbagliato,
  scrivi nell'evento giusto `album: "Rivalta 2026"` (il titolo dopo la
  freccia), oppure `album: "nessuno"` in quello sbagliato.
- I file che iniziano con `00` (icone, copertine) non compaiono tra le
  foto dell'album; si possono usare come `cover`.
- Se vuoi scegliere tu quali foto e in che ordine, o mettere le
  didascalie, scrivi l'elenco `photos` dell'album in `data.js`: allora
  vale quello (le istruzioni sono sopra `GALLERY`).
- L'elenco delle foto finisce in `src/scripts/elenco-foto.js`, che lo
  script ricrea ogni volta: non si modifica e non va su GitHub. Aprendo
  il sito dal computer, gli album sono vuoti finché non si lancia
  `node src/tools/genera-pagine-eventi.mjs`.
- Aperta una foto, la si ingrandisce con un doppio clic (o doppio
  tocco), allargando due dita, con la rotellina o con il pulsante "+";
  da ingrandita la si sposta trascinandola. Sul telefono, scorrendo col
  dito si passa alla foto successiva.
- Dentro un album le foto compaiono a gruppi di 24 mentre si scorre.
  Per cambiare il numero, in `site.js` cerca `PHOTOS_PER_BATCH`.
- **Peso delle foto**: riducile prima di caricarle (lato lungo 2000
  pixel basta), ad esempio con Anteprima su Mac (Strumenti → Regola
  dimensioni). La galleria sarà molto più veloce.
- **Miniature**: le versioni leggere delle foto le crea GitHub da solo
  (vedi "Versioni leggere delle foto").

## Versioni leggere delle foto (miniature)

Ogni foto di `photos/` ha una copia piccola e leggera (lato lungo 800
pixel, di solito 10–20 volte più leggera) nella cartella `miniature/`,
con lo stesso percorso:
`photos/Galleria/2012_natale_1.jpg` → `miniature/Galleria/2012_natale_1.jpg`.

- **Nella galleria, negli articoli, nelle copertine degli album, nei
  volantini, nelle schede degli eventi e delle attività e nei ritratti**
  compare la miniatura: le pagine si caricano molto più in fretta.
- **Aprendo una foto** compare subito la miniatura, già grande quanto la
  foto, e intanto si scarica l'originale, che prende il suo posto appena
  è pronto. Si può ingrandire e scaricare sempre l'originale.
- **La foto grande della pagina iniziale** (`photos/orchestra.jpg`):
  compare subito la miniatura, poi l'originale. Per cambiarla basta
  sostituire `photos/orchestra.jpg`, come prima. Se la chiami in un altro
  modo, in `index.html` cambia il nome in tutti e due i punti
  (`src="miniature/…"` e `data-full="photos/…"`).
- Le foto senza miniatura compaiono come prima, con l'originale.

**Le crea GitHub, da solo.** A ogni modifica salvata su GitHub (ramo
`Main`) parte per primo il workflow "Crea le miniature"
(`.github/workflows/crea-miniature.yml`): crea le miniature delle foto
nuove o cambiate, toglie quelle delle foto cancellate e le salva nella
cartella `miniature/` con una modifica sua, "Miniature aggiornate". Se
non ci sono foto nuove finisce in pochi secondi; con tante foto nuove ci
mette qualche minuto. **Quando ha finito partono le pubblicazioni**,
"Pubblica su GitHub Pages" e "Pubblica su Aruba", che quindi pubblicano
il sito con le miniature già pronte. Per spegnere una delle due
pubblicazioni basta cancellare il suo file in `.github/workflows/`
(`pages.yml` o `pubblica-aruba.yml`).

Tutto avviene su GitHub: **sul server del sito non si esegue niente**,
arrivano solo file già pronti. Se una miniatura non si riesce a creare,
le pubblicazioni partono lo stesso e il sito mostra quella foto con
l'originale (mai la miniatura vecchia di una foto sostituita).

Dopo che GitHub ha salvato le miniature, prima di fare altre modifiche
dal computer scarica gli aggiornamenti (in GitHub Desktop: **Fetch
origin**, poi **Pull origin**).

Se nella scheda **Actions** il workflow "Crea le miniature" si ferma con
un errore di permessi: **Settings → Actions → General → Workflow
permissions → Read and write permissions** → Save, poi rilancialo da
Actions → "Crea le miniature" → **Run workflow**.

Le pubblicazioni partono da sole solo se `Main` è il ramo principale del
repository (**Settings → General → Default branch**): GitHub fa partire
un workflow "dopo un altro" solo sul ramo principale. Per pubblicare a
mano, senza aspettare le miniature: Actions → "Pubblica su GitHub Pages"
(o "Pubblica su Aruba") → **Run workflow**.

**Sul computer** (facoltativo, ad esempio per provare il sito prima di
salvarlo): dalla cartella del sito, con [Node.js](https://nodejs.org),
nessun pacchetto da installare:

```
node src/tools/crea-miniature.mjs
```

Usa `sips`, il programma per le immagini che c'è già su ogni Mac (su
Windows o Linux serve [ImageMagick](https://imagemagick.org)). Le
miniature che crea vanno salvate su GitHub come ogni altra modifica, e
GitHub non le rifà.

Come funziona:

- si rifanno solo le miniature che mancano e quelle delle foto cambiate
  (anche sostituite con lo stesso nome); si tolgono quelle delle foto
  cancellate. Per saperlo, in `miniature/.impronte.json` c'è
  l'"impronta" di ogni foto, un codice ricavato dal suo contenuto: non va
  modificato;
- le miniature sono senza posizione GPS;
- sono sempre JPG: quella di una foto PNG o WebP si chiama come la foto
  con `.jpg` in fondo (`foto.png` → `foto.png.jpg`);
- gli stemmi dei sostenitori (`photos/Sostenitori/`) restano senza
  miniatura: sono già piccoli e hanno lo sfondo trasparente.

Se una foto non ha la miniatura (o ce l'ha di una foto vecchia), lo
script di pubblicazione la elenca tra i "Da controllare" ("foto senza
miniatura").

Per cambiare la misura o la qualità delle miniature: in
`src/tools/crea-miniature.mjs` cambia `SIZE` (800 pixel) o `QUALITY` (70).
Alla volta dopo si rifanno tutte da sole.

## Informativa privacy

`src/pages/privacy.html` è un **modello da completare**: sostituisci le
parti tra [parentesi quadre] e fai controllare il testo da chi segue
l'associazione. Se il sito va su Cloudflare, indica Cloudflare come
servizio di hosting.

I caratteri tipografici sono nella cartella `fonts/` invece che su
Google Fonts, così il sito non invia a Google gli indirizzi IP dei
visitatori.

## Anteprima delle pagine nel menu

Sul computer, passando col mouse su una voce del menu compare un riquadro
con un assaggio della pagina. Concerti (il prossimo concerto), Archivio,
Componenti, Attività e Galleria (l'ultimo album) lo costruiscono da soli
con i dati di `data.js`, quindi si aggiorna da solo. Per Storia,
Associazione e Contatti il testo è quello scritto in `preview` (e
`preview_en`) nella voce del `MENU`; `preview: false` toglie l'anteprima
da una voce. Su telefono e tablet non compare.

## Versione inglese

In alto a destra c'è il pulsante **EN / IT**, che apre la stessa pagina
nell'altra lingua (le pagine inglesi stanno sotto `/en/`, per esempio
`/en/concerti/`). Si traduce in tre posti:

- **`src/scripts/testi.js`**: pulsanti e scritte fisse (filtri, date,
  "Leggi di più", visualizzatore delle foto…). A sinistra l'italiano,
  da non toccare; a destra l'inglese.
- **`src/pages/en/`**: una copia di ogni pagina, con i testi da tradurre
  (anche `<title>`, `<meta name="description">`, `data-all-label` e
  `data-placeholder`). Le copie le modifichi qui, mai nella cartella
  `en/` principale: quella la crea lo script e viene rifatta a ogni
  pubblicazione.
- **`src/scripts/data.js`**: accanto a ogni testo la stessa voce con
  `_en` (`title_en`, `text_en`…); l'elenco è all'inizio del file, nella
  sezione "Versione inglese". Dove manca, si legge l'italiano.

Se aggiungi una pagina nuova in `src/pages/`, copiala anche in
`src/pages/en/` (stesso nome) e aggiungi, subito prima della riga di
`shared.js`, la riga `<script src="../../scripts/testi.js"></script>`.
Le pagine degli eventi inglesi (`en/eventi/…`) si creano da sole.

## Come è fatto

- Intestazione, menu e piè di pagina non sono scritti nelle pagine
  `.html`: li costruisce `site.js` usando `SITE` e `MENU` di `data.js`.
- Per creare una pagina nuova, copia ad esempio `src/pages/storia.html`,
  cambia titolo e contenuto dentro `<main>`, poi aggiungila a `MENU`
  come `src/pages/nome-pagina.html`.


## Altro

Domini più vecchi, o se non funziona: dal pannello admin.aruba.it → pannello del dominio → Sicurezza → Redirect HTTPS → Attiva. Prima la guida chiede di controllare che il certificato SSL risulti installato.
