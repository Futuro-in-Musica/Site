/* =====================================================================
   TESTI DEL SITO IN INGLESE
   Le scritte che il sito costruisce da solo (pulsanti, menu, messaggi,
   date) nelle pagine inglesi. Questo file lo usano solo le pagine in
   src/pages/en/; le pagine italiane usano le frasi a sinistra così come
   sono scritte.

   Come si modifica:
   - a sinistra c'è la frase italiana: NON cambiarla (serve al sito per
     riconoscerla); a destra c'è la traduzione inglese: quella sì;
   - lascia "" per non tradurre una frase: nel sito resta l'italiano;
   - {n}, {email}, {titolo}… vanno lasciati così come sono, anche nella
     traduzione: al loro posto il sito mette il numero, l'email, il titolo…
     (si possono spostare nella frase, se in inglese suona meglio);
   - ogni riga finisce con la virgola; se la traduzione contiene le
     virgolette " scrivile come \" (oppure usa le virgolette tipografiche “ ”).

   I contenuti (titoli e racconti degli eventi, album, biografie,
   attività, nomi dei gruppi e del menu) NON sono qui: si traducono in
   data.js con le voci che finiscono in "_en" (vedi in cima a data.js).
   ===================================================================== */

const TESTI = {

  /* ---------- Intestazione, menu e piè di pagina ---------- */
  "Menu": "Menu",
  "Chiudi": "Close",
  "Principale": "Main",
  "Tutti i diritti riservati.": "All rights reserved.",
  "Informativa privacy": "Privacy policy",
  "Sostenitori": "Supporters",

  /* ---------- Date e conto alla rovescia ---------- */
  "Oggi": "Today",
  "Domani": "Tomorrow",
  "Tra {n} giorni": "In {n} days",
  "Questo mese": "This month",
  "Quest’anno": "This year",
  "In corso": "Happening now",
  "ore {ora}": "{ora}",
  "da {inizio} a {fine}": "from {inizio} to {fine}",

  /* ---------- Selettori di gruppo e tipo ---------- */
  "Tutti": "All",
  "Scegli il gruppo": "Choose the group",
  "Scegli il tipo": "Choose the type",
  "Concerti": "Concerts",
  "Altro": "Other",

  /* ---------- Anno e ricerca (Archivio, Galleria) ---------- */
  "Cerca…": "Search…",
  "Cerca": "Search",
  "Anno": "Year",
  "Tutti gli anni": "All years",
  "1 risultato": "1 result",
  "{n} risultati": "{n} results",
  "Nessun evento trovato": "No events found",
  "Nessun album trovato": "No albums found",
  "per «{testo}»": "for “{testo}”",
  "nel {anno}": "in {anno}",
  "Azzera la ricerca": "Clear search",

  /* ---------- Concerti ---------- */
  "Come arrivare": "Directions",
  "Volantino (PDF)": "Flyer (PDF)",
  "Scarica il volantino": "Download the flyer",
  "Ingrandisci il volantino: {titolo}": "Enlarge the flyer: {titolo}",
  "Volantino: {titolo}": "Flyer: {titolo}",
  "Programma (PDF)": "Programme (PDF)",
  "Leggi il racconto": "Read the story",
  "Leggi di più": "Read more",
  "Mostra meno": "Show less",
  "Foto ({n})": "Photos ({n})",
  "Per ora nessun concerto in calendario.": "No concerts scheduled at the moment.",
  "Il prossimo concerto verrà annunciato presto.": "Our next concert will be announced soon.",
  "Scrivici": "Write to us",
  "per restare aggiornato.": "to stay up to date.",
  "Prossimo concerto": "Upcoming concert",
  "Tutti i concerti": "All concerts",

  /* ---------- Archivio e pagina di un evento ---------- */
  "Racconto": "Story",
  "Ancora nessun evento in archivio.": "No past events yet.",
  "Archivio eventi": "Past events",
  "Evento passato": "Past event",
  "Altri eventi": "Other events",
  "Evento precedente": "Previous event",
  "Evento successivo": "Next event",
  "Evento non trovato.": "Event not found.",
  "Vai all’archivio": "Go to past events",
  "Tutte le {n} foto dell’album": "All {n} photos in the album",
  "Apri l’album": "Open the album",

  /* ---------- Condividi (pagina di un evento) ---------- */
  "Condividi": "Share",
  "Condividi…": "Share…",
  "Invia il link: nell’anteprima compaiono la locandina e il titolo.": "Send the link: the preview shows the poster and the title.",
  "Invia il link: nell’anteprima compaiono una foto e il titolo.": "Send the link: the preview shows a photo and the title.",
  "Invia il link: nell’anteprima compare il titolo.": "Send the link: the preview shows the title.",
  "Copia il link": "Copy the link",
  "Per Instagram e per i post: testo pronto e locandina da scaricare": "For Instagram and other posts: ready-made text and a poster to download",
  "Per Instagram e per i post: testo pronto": "For Instagram and other posts: ready-made text",
  "Testo per i social": "Text for social media",
  "Copia il testo": "Copy the text",
  "Scarica la locandina": "Download the poster",
  "Link copiato.": "Link copied.",
  "Testo copiato: ora puoi incollarlo nel post.": "Text copied: you can now paste it into your post.",
  "Non è stato possibile copiare: seleziona il testo e copialo a mano.": "Copying didn’t work: select the text and copy it manually.",
  "Foto e racconto sul nostro sito:": "Photos and story on our website:",
  "Tutte le informazioni sul nostro sito:": "All the details on our website:",

  /* ---------- Componenti e direttori ---------- */
  "Componenti": "Members",
  "L’elenco dei componenti verrà pubblicato presto.": "The list of members will be published soon.",
  "Leggi la biografia": "Read the biography",
  "Persona non trovata.": "Person not found.",
  "Vai ai componenti": "Go to members",
  "Collaboratore passato": "Former collaborator",

  /* Sezioni e strumenti della pagina Componenti (come sono scritti in
     PLAYERS, in data.js). Se in data.js aggiungi una sezione nuova,
     aggiungila anche qui per tradurla. */
  "Voci": "Voices",
  "Soprano": "Soprano",
  "Contralto": "Alto",
  "Tenore": "Tenor",
  "Baritono": "Baritone",
  "Flauti": "Flutes",
  "Clarinetti": "Clarinets",
  "Saxofoni": "Saxophones",
  "Violini": "Violins",
  "Chitarre": "Guitars",
  "Tastiere": "Keyboards",
  "Percussioni": "Percussion",
  "Basso Elettrico": "Electric Bass",
  "Trombe": "Trumpets",
  "Eufonio": "Euphonium",
  "Batteria": "Drums",

  /* ---------- Galleria e foto ---------- */
  "Foto": "Photos",
  "1 foto": "1 photo",
  "{n} foto": "{n} photos",
  "Foto in arrivo": "Photos coming soon",
  "Foto da aggiungere": "Photo coming soon",
  "Altre foto": "Other photos",
  "{album}, foto {n}": "{album}, photo {n}",
  "Ingrandisci la foto {n}": "Enlarge photo {n}",
  "Tutti gli album": "All albums",
  "Vai all’evento": "Go to the event",
  "Mostra altre foto": "Show more photos",
  "Mostra altre foto ({n})": "Show more photos ({n})",
  "Ancora nessun album.": "No albums yet.",

  /* ---------- Visualizzatore delle foto ---------- */
  "Ingrandisci": "Zoom in",
  "Riduci": "Zoom out",
  "Scarica la foto": "Download the photo",
  "Foto precedente": "Previous photo",
  "Foto successiva": "Next photo",
  "Link alla foto copiato": "Link to the photo copied",
  "Impossibile copiare il link": "Couldn’t copy the link",

  /* ---------- Attività ---------- */
  "Storia": "History",

  /* ---------- Pagina iniziale e Associazione ---------- */
  "Copia": "Copy",
  "Copiato": "Copied",

  /* ---------- Modulo contatti ---------- */
  "Il modulo non è ancora attivo. Scrivici a {email}.": "The form isn’t active yet. Write to us at {email}.",
  "Invio in corso…": "Sending…",
  "Messaggio inviato. Ti risponderemo presto.": "Message sent. We’ll get back to you soon.",
  "Invio non riuscito. Riprova oppure scrivi a {email}.": "Sending failed. Please try again or write to {email}.",
  "Connessione assente. Riprova tra poco.": "No connection. Please try again shortly.",

  /* ---------- Anteprima delle pagine nel menu ---------- */
  "Prossimo concerto": "Next concert",
  "{n} eventi dal {anno}": "{n} events since {anno}",
  "Ultimo: {titolo}": "Latest: {titolo}",
  "{n} musicisti": "{n} musicians",
  "Ultimo album": "Latest album",
  "{n} album": "{n} albums",
};
