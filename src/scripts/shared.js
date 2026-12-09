/* =====================================================================
   FUNZIONI CONDIVISE
   Usate sia dal sito (site.js) sia dallo script che crea le pagine
   degli eventi durante la pubblicazione (src/tools/genera-pagine-eventi.mjs).
   Qui non si usa la pagina (document): solo i dati di data.js.
   ===================================================================== */


/* ---------- Lingua: italiano o inglese ----------
   Le pagine inglesi (in src/pages/en/) hanno <html lang="en">. Lo script
   di pubblicazione, per creare le pagine inglesi degli eventi, imposta
   PAGE_LANG = "en" prima di leggere questo file. */
const LANG = typeof PAGE_LANG !== "undefined" ? PAGE_LANG
  : typeof document !== "undefined" && /^en\b/i.test(document.documentElement.lang) ? "en"
  : "it";

/* Voci di data.js che non si traducono: indirizzi, collegamenti, date,
   file. Anche se in data.js ci fosse "type_en" o "group_en", qui
   resterebbe quella italiana ("type" decide i filtri e gli indirizzi
   ?tipo=…; il nome inglese del tipo lo mostra site.js). */
const NOT_TRANSLATED = new Set(["id", "group", "type", "album", "date", "endDate", "time",
  "folder", "cover", "photos", "poster", "programFile", "image", "href", "url", "logo",
  "map", "photo", "split", "view", "past"]);

/**
 * Nelle pagine inglesi: le voci con "_en" in data.js prendono il posto di
 * quelle italiane (title_en → title, text_en → text…), se non sono vuote.
 * Nelle pagine italiane l'elemento resta com'è.
 *   localized({ title: "Concerto", title_en: "Concert" }) → { title: "Concert", … }
 */
function localized(item) {
  if (LANG !== "en" || !item || typeof item !== "object") return item;
  const result = { ...item };
  for (const [key, value] of Object.entries(item)) {
    const base = key.endsWith("_en") ? key.slice(0, -3) : "";
    const empty = value == null || (typeof value === "string" ? !value.trim() : Array.isArray(value) && !value.length);
    if (base && !NOT_TRANSLATED.has(base) && !empty) result[base] = value;
  }
  return result;
}

/** "Concerto di Natale 2025" → "concerto-di-natale-2025" */
function slugify(text) {
  return String(text ?? "")
    .toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "")  // toglie gli accenti
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Un indirizzo per ogni elemento, reso unico aggiungendo "-2" se serve. */
function uniqueIds(items, makeId) {
  const used = new Set();
  return items.map((item) => {
    let id = makeId(item) || "senza-titolo";
    while (used.has(id)) id += "-2";
    used.add(id);
    return id;
  });
}

/** Indirizzi degli album della galleria (galleria.html#…), nell'ordine di GALLERY:
    titolo + anno (se l'anno non è già nel titolo). */
function albumIds(gallery) {
  return uniqueIds(gallery, (album) => {
    const year = album.date?.slice(0, 4) ?? "";
    return slugify(album.title.includes(year) ? album.title : `${album.title} ${year}`);
  });
}

/** Nome del file di una foto dell'album (le foto possono avere la didascalia). */
const photoFile = (photo) => (typeof photo === "string" ? photo : photo.file);

/* ----- Versioni leggere delle foto (miniature) -----
   Ogni foto di photos/ può avere una copia piccola e leggera nella
   cartella miniature/, con lo stesso percorso: il sito mostra subito
   quella e poi, ingrandendo la foto, la sostituisce con l'originale.
   Le crea src/tools/crea-miniature.mjs. Le miniature sono sempre JPG:
       photos/Galleria/2012_natale_1.jpg → miniature/Galleria/2012_natale_1.jpg
       photos/Galleria/2013_peer_gynt.png → miniature/Galleria/2013_peer_gynt.png.jpg */
const MINI_FOLDER = "miniature/";
const MINI_EXTENSIONS = /\.(jpe?g|png|webp)$/i;
// Gli stemmi dei sostenitori sono già piccoli e hanno lo sfondo trasparente
// (che in un JPG diventerebbe nero): restano senza miniatura.
const MINI_SKIP = /^photos\/Sostenitori\//i;

/** Toglie i "../" da un percorso: le foto che un album prende da un'altra
    cartella hanno percorsi come "photos/Festival/2026/../../../photos/Galleria/a.jpg"
    → "photos/Galleria/a.jpg". */
function cleanPath(path) {
  const parts = [];
  String(path ?? "").split("/").forEach((part) => {
    if (part === "..") parts.pop();
    else if (part !== ".") parts.push(part);
  });
  return parts.join("/");
}

/** Percorso della miniatura di una foto ("photos/…"), oppure "" se non può averla. */
function miniPath(path) {
  path = cleanPath(path);
  const match = path.match(/^photos\/(.+)$/);
  if (!match || !MINI_EXTENSIONS.test(path) || MINI_SKIP.test(path)) return "";
  return MINI_FOLDER + match[1] + (/\.jpe?g$/i.test(path) ? "" : ".jpg");
}

/** Copertina di un album, come percorso dalla cartella principale. */
function albumCoverPath(album) {
  const file = album.cover || (album.photos?.length ? photoFile(album.photos[0]) : "");
  return file ? album.folder + file : "";
}

const isPdf = (path) => /\.pdf$/i.test(path ?? "");

/** Il campo "group" come elenco: "jazz" → ["jazz"]. Più gruppi che
    suonano insieme si scrivono come elenco, group: ["orchestra", "jazz"]
    (va bene anche "orchestra, jazz"). Senza "group": [] */
const groupList = (value) => [...new Set((Array.isArray(value) ? value : [value])
  .flatMap((id) => String(id ?? "").split(/[\s,]+/))
  .map((id) => id.trim().toLowerCase())
  .filter(Boolean))];

/* ---------- Anno, data e nome dal nome del file della foto ----------
   Dal nome del file "2012_concerto_natale_3.jpg" si ricavano l'anno
   (2012) e il nome ("Concerto natale"). Dopo l'anno possono esserci
   anche mese e giorno, oppure solo il mese:
     2012_05_27_concerto_3.jpg → nome "27 Maggio Concerto"
     2012_05_concerto_3.jpg    → nome "Maggio Concerto"
     2012_05_27_3.jpg          → nome "27 Maggio"
   Il numero finale non conta, così tutte le foto con lo stesso nome
   finiscono insieme. */

const PHOTO_NAME = /^(\d{4})[_-](.+?)(?:[_-]\d+)?\.[a-z0-9]+$/i;
const PHOTO_MONTHS = ["Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno",
  "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"];
/** Nomi dei mesi da mostrare, nella lingua della pagina. */
const MONTH_NAMES = LANG === "en"
  ? ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
  : PHOTO_MONTHS.map((month) => month.toLowerCase());
const PHOTO_DAY_MONTH = /^(\d{2})[_-](\d{1,2})(?:[_-](.*))?$/;   // mese, giorno, resto
const PHOTO_MONTH = /^(\d{2})[_-](\D.*)$/;                       // mese, resto

const isMonth = (text) => Number(text) >= 1 && Number(text) <= 12;
const isDay = (text) => Number(text) >= 1 && Number(text) <= 31;

/**
 * "2012_05_27_concerto_natale_3.jpg"
 *   → { year: "2012", month: 5, day: 27, place: "Concerto natale",
 *       name: "27 Maggio Concerto natale", sort: "concerto natale 0527",
 *       date: "27 Maggio 2012" }
 * "place" è il nome senza la data (di solito il posto).
 * "date" compare nella didascalia della foto ingrandita: "27 Maggio 2012",
 * "Maggio 2012" oppure solo "2012", secondo quello che c'è nel nome del file.
 * "sort" serve a mettere in ordine le sezioni "Per nome": prima il nome,
 * poi la data (così "Concerto" del 3 giugno viene dopo quello del 27 maggio).
 */
function photoNameParts(file) {
  const none = { year: "", month: 0, day: 0, place: "", name: "", sort: "", date: "" };
  const base = String(file).split("/").pop();
  const match = base.match(/^(\d{4})[_-](.+)\.[a-z0-9]+$/i);
  if (!match) return none;

  let rest = match[2];
  let month = 0;
  let day = 0;
  const dayMonth = rest.match(PHOTO_DAY_MONTH);
  const onlyMonth = rest.match(PHOTO_MONTH);
  if (dayMonth && isMonth(dayMonth[1]) && isDay(dayMonth[2])) {
    [month, day, rest] = [Number(dayMonth[1]), Number(dayMonth[2]), dayMonth[3] ?? ""];
  } else if (onlyMonth && isMonth(onlyMonth[1])) {
    [month, rest] = [Number(onlyMonth[1]), onlyMonth[2]];
  }

  // Il numero finale (2012_concerto_3) non fa parte del nome
  const words = (month ? rest.replace(/(^|[_-])\d+$/, "") : base.match(PHOTO_NAME)?.[2] ?? rest)
    .replace(/[_-]+/g, " ").trim();
  const title = words.charAt(0).toUpperCase() + words.slice(1);
  // Il mese come si legge nella pagina: "27 Maggio", in inglese "27 May"
  const date = month ? [day || "", (LANG === "en" ? MONTH_NAMES : PHOTO_MONTHS)[month - 1]].filter(Boolean).join(" ") : "";
  if (!title && !date) return none;

  const pad = (n) => String(n).padStart(2, "0");
  return {
    year: match[1],
    month,
    day,
    place: title,
    name: [date, title].filter(Boolean).join(" "),
    sort: `${words.toLowerCase()} ${pad(month)}${pad(day)}`,
    date: [date, match[1]].filter(Boolean).join(" "),
  };
}


/* ---------- Album creati dai nomi delle foto ----------
   Un album di GALLERY con split: true non compare così com'è: le foto
   della sua cartella diventano tanti album, uno per ogni anno, data e
   posto scritti nel nome del file (Anno_Mese_Giorno_Posto_numero).
     2012_05_27_reggio_emilia_1.jpg  → album "Reggio emilia 2012", 27 maggio 2012
     2012_05_reggio_emilia_1.jpg     → album "Reggio emilia 2012", maggio 2012
     2012_reggio_emilia_1.jpg        → album "Reggio emilia 2012"
     2012_05_27_1.jpg                → album "27 Maggio 2012"
   Le foto con lo stesso anno, la stessa data e lo stesso posto stanno
   nello stesso album, qualunque sia il numero finale. Se due album
   avrebbero lo stesso titolo (stesso posto, stesso anno, giorni diversi)
   si aggiunge la data: "Reggio emilia, 27 Maggio 2012". Le foto il cui
   nome non segue lo schema restano nell'album con il titolo di
   GALLERY (che sparisce se non ne resta nessuna). */

/** Le foto di un album con split: true → un album per ogni anno/data/posto. */
function splitByPhotoName(album) {
  const pad = (n) => String(n).padStart(2, "0");
  const albums = new Map();
  const others = [];

  album.photos.forEach((photo) => {
    const { year, month, day, place } = photoNameParts(photoFile(photo));
    const placeName = /^\d*$/.test(place) ? "" : place;   // "2012_3.jpg": nessun posto
    if (!year || (!placeName && !month)) return others.push(photo);

    const key = `${year}-${pad(month)}-${pad(day)} ${placeName.toLowerCase()}`;
    if (!albums.has(key)) {
      const dateText = month ? [day || "", PHOTO_MONTHS[month - 1]].filter(Boolean).join(" ") : "";
      albums.set(key, {
        title: `${placeName || dateText} ${year}`,
        fullTitle: placeName && dateText ? `${placeName}, ${dateText} ${year}` : `${placeName || dateText} ${year}`,
        description: "",
        group: album.group,
        view: album.view,
        folder: album.folder,
        cover: "",
        date: [year, month && pad(month), day && pad(day)].filter(Boolean).join("-"),
        fromPhotoNames: true,
        photos: [],
      });
    }
    albums.get(key).photos.push(photo);
  });

  // Stesso posto e stesso anno ma giorni diversi: si aggiunge la data al titolo
  const result = [...albums.values()];
  const sameTitle = (title) => result.filter((a) => a.title === title).length > 1;
  result.filter((a) => sameTitle(a.title)).forEach((a) => { a.title = a.fullTitle; });
  result.forEach((a) => delete a.fullTitle);
  if (others.length) result.push({ ...album, split: false, photos: others });
  return result;
}

/**
 * Foto degli album. Se in data.js un album non ha l'elenco "photos",
 * si usano le foto trovate nella sua cartella durante la pubblicazione
 * (le elenca src/tools/genera-pagine-eventi.mjs in src/scripts/elenco-foto.js).
 * Gli album con split: true diventano un album per ogni anno/data/posto;
 * quelli che corrispondono a un evento di EVENTS diventano l'album
 * dell'evento, con il suo titolo (vedi mergeIntoEvents).
 */
function withFolderPhotos(gallery, folderFiles = {}, events = []) {
  const albums = gallery
    .map((album) => ({ ...album, photos: album.photos?.length ? album.photos : folderFiles[album.folder] ?? [] }))
    .flatMap((album) => (album.split ? splitByPhotoName(album) : [album]));
  return mergeIntoEvents(mergeIntoExistingAlbums(albums), events);
}

const albumKey = (album) => album.title.trim().toLowerCase();

/**
 * Aggiunge in fondo all'album "target" le foto di "source", tranne quelle
 * che ci sono già (stesso nome del file). Se le cartelle sono diverse, il
 * percorso delle foto aggiunte parte dalla cartella di "target".
 * target deve essere una copia: GALLERY non cambia.
 */
function appendPhotos(target, source) {
  const baseName = (photo) => photoFile(photo).split("/").pop().toLowerCase();
  const prefix = source.folder === target.folder
    ? ""
    : "../".repeat(target.folder.split("/").filter(Boolean).length) + source.folder;
  const present = new Set(target.photos.map(baseName));
  const added = source.photos
    .filter((photo) => !present.has(baseName(photo)))
    .map((photo) => (typeof photo === "string" ? prefix + photo : { ...photo, file: prefix + photo.file }));
  target.photos = [...target.photos, ...added];
}

/**
 * Un album creato dai nomi delle foto con lo stesso titolo di un album già
 * scritto in GALLERY (es. "Weilburg 2023") non diventa un secondo album:
 * le sue foto si aggiungono in fondo a quello, tranne quelle che ci sono
 * già (stesso nome del file).
 */
function mergeIntoExistingAlbums(albums) {
  const existing = new Map(albums.filter((a) => !a.fromPhotoNames).map((a) => [albumKey(a), a]));
  return albums.filter((album) => {
    const target = album.fromPhotoNames && existing.get(albumKey(album));
    if (!target) return true;
    appendPhotos(target, album);
    return false;
  });
}

/* ---------- Album creati dai nomi delle foto → album dell'evento ----------
   Un album creato dai nomi delle foto (split: true) che corrisponde a un
   evento di EVENTS, con le stesse regole del collegamento automatico
   (stesso giorno, oppure stesso mese o anno con una parola in comune;
   vedi matchScore più sotto), diventa l'album dell'evento:
     foto 2026_12_08_rivalta_1.jpg + evento "Concerto di Natale" del
     2026-12-08 a Rivalta → album "Concerto di Natale", 8 dicembre 2026
   - il titolo dell'album diventa quello dell'evento, la data quella
     dell'evento;
   - se più album vanno allo stesso evento (es. una trasferta con foto
     di giorni diversi) diventano un album solo;
   - se l'evento indica in "album" un album scritto in GALLERY (es.
     "Weilburg 2023"), le foto si aggiungono a quello, che tiene il suo
     titolo;
   - un evento con album: "nessuno" non prende foto.
   Ogni album va all'evento che corrisponde meglio. */

/* Il campo "album" di un evento, come il campo "poster":
   - assente o "" → l'album si trova da solo;
   - "nessuno"    → nessun album;
   - "Titolo"     → quell'album. */
const wantsNoAlbum = (event) => String(event.album ?? "").trim().toLowerCase() === "nessuno";
const wantsAutoAlbum = (event) => !String(event.album ?? "").trim();
/** Titolo dell'album scritto nell'evento, in minuscolo ("" se non c'è). */
const namedAlbumKey = (event) =>
  (wantsAutoAlbum(event) || wantsNoAlbum(event) ? "" : event.album.trim().toLowerCase());

/** Evento a cui va un album creato dai nomi delle foto (null se nessuno).
    Un album con il giorno va anche a un evento dello stesso mese, se hanno
    una parola in comune: le foto del 14 e del 16 luglio di "Weilburg"
    vanno alla "Trasferta a Weilburg" del 15 luglio. */
function eventForAlbum(album, events) {
  const when = albumWhen(album);
  return bestMatch(events.filter((event) => !wantsNoAlbum(event)), (event) =>
    // album: "Reggio emilia 2012" scritto nell'evento: va sempre a quello
    (namedAlbumKey(event) === albumKey(album) ? 100 : 0)
      || matchScore(event, when, album.title)
      || (when.length === 10 ? matchScore(event, when.slice(0, 7), album.title) : 0));
}

function mergeIntoEvents(albums, events) {
  const handWritten = new Map(albums.filter((a) => !a.fromPhotoNames).map((a) => [albumKey(a), a]));
  const byEvent = new Map();
  albums.filter((album) => album.fromPhotoNames && album.photos.length).forEach((album) => {
    const event = eventForAlbum(album, events);
    if (!event) return;
    if (!byEvent.has(event)) byEvent.set(event, []);
    byEvent.get(event).push(album);
  });

  const removed = new Set();
  byEvent.forEach((matched, event) => {
    matched.sort((a, b) => albumWhen(a).localeCompare(albumWhen(b)));
    // L'evento indica un album scritto in GALLERY: le foto vanno lì
    const named = handWritten.get(namedAlbumKey(event));
    const target = named || matched[0];
    // Titoli degli album uniti, per l'elenco dello script di pubblicazione
    target.mergedTitles = [...(target.mergedTitles ?? []), ...matched.map((album) => album.title)];
    matched.filter((album) => album !== target).forEach((album) => {
      appendPhotos(target, album);
      removed.add(album);
    });
    if (named) return;
    target.title = event.title;
    target.date = event.date;
    if (isMultiDay(event)) target.endDate = eventEnd(event);
    target.forEvent = event;   // prepareEvents lo collega a questo evento
  });
  return albums.filter((album) => !removed.has(album));
}

/** Testo dell'articolo → paragrafi. Una riga vuota separa i paragrafi;
    un "a capo" semplice vale come uno spazio, così in data.js si possono
    spezzare le righe lunghe senza cambiare il testo. */
function textParagraphs(text) {
  return String(text ?? "")
    .trim()
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

/* ---------- Testi: titoletti, elenchi, citazioni, a capo ----------
   Nei testi di data.js (racconti, biografie, programmi, descrizioni…):
     riga vuota                → nuovo paragrafo
     "a capo" semplice         → uno spazio (le righe lunghe si possono spezzare)
     riga che finisce con " /" → a capo, restando nello stesso paragrafo
     ## Titoletto              → titoletto
     - voce                    → elenco puntato, una voce per riga
     > citazione               → citazione (in carattere da macchina da scrivere)
   Una riga normale subito sotto una voce dell'elenco o sotto una
   citazione (senza riga vuota in mezzo) continua quella voce o quella
   citazione. Il "/" a fine riga va staccato con uno spazio, così un
   indirizzo come "www.sito.it/" a fine riga resta com'è. */

const FORCED_BREAK = /\s\/$/;

/** Righe di un blocco → testo: "a capo" semplice = spazio,
    riga che finisce con " /" = a capo ("\n"). */
const joinLines = (lines) => lines.map((line, i) => {
  if (i === lines.length - 1) return line.replace(FORCED_BREAK, "");
  return FORCED_BREAK.test(line) ? line.replace(FORCED_BREAK, "\n") : `${line} `;
}).join("");

/**
 * Testo → blocchi:
 *   { type: "paragraph" | "heading" | "quote", text }  oppure  { type: "list", items }
 * Nel testo restano link, grassetto e corsivo; "\n" vuol dire "a capo".
 */
function textBlocks(text) {
  const blocks = [];
  let open = null;
  const close = () => {
    if (open) blocks.push(open);
    open = null;
  };

  String(text ?? "").split("\n").forEach((raw) => {
    const line = raw.trim();
    let match;
    if (!line) return close();

    // "## Titolo" (anche con uno o tre #); "#Natale" senza spazio è un hashtag
    if ((match = line.match(/^#+\s+(.+)$/))) {
      close();
      blocks.push({ type: "heading", lines: [match[1]] });
      return;
    }
    if ((match = line.match(/^[-•]\s+(.+)$/))) {
      if (open?.type !== "list") { close(); open = { type: "list", items: [] }; }
      open.items.push([match[1]]);
      return;
    }
    if ((match = line.match(/^>\s*(.*)$/))) {
      if (open?.type !== "quote") { close(); open = { type: "quote", lines: [] }; }
      if (match[1]) open.lines.push(match[1]);
      return;
    }
    if (!open) open = { type: "paragraph", lines: [] };
    if (open.type === "list") open.items.at(-1).push(line);
    else open.lines.push(line);
  });
  close();

  return blocks
    .map((block) => (block.type === "list"
      ? { type: "list", items: block.items.map(joinLines) }
      : { type: block.type, text: joinLines(block.lines) }))
    .filter((block) => block.items?.length || block.text);
}

/** Un blocco come testo semplice (per i social): elenchi con "•", a capo mantenuti. */
function blockPlainText(block) {
  if (block.type === "list") return block.items.map((item) => `• ${plainText(item)}`).join("\n");
  return plainText(block.text);
}

/** Nei testi si possono scrivere [link](indirizzo), **grassetto** e *corsivo*. */
const TEXT_LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/** Toglie link, grassetto e corsivo: resta il testo semplice (per anteprime e social). */
function plainText(text) {
  return String(text ?? "")
    .replace(TEXT_LINK, "$1")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1");
}

/** Le prime parole del testo, per anteprime e schede. */
function excerpt(text, maxLength = 180) {
  // Titoletto seguito da " – ", voci dell'elenco separate da virgole
  const flat = textBlocks(text).map((block) => (block.type === "list"
    ? block.items.join(", ")
    : block.type === "heading" ? `${block.text} –` : block.text)).join(" ");
  const plain = plainText(flat).replace(/\s+/g, " ").trim();
  if (plain.length <= maxLength) return plain;
  const cut = plain.slice(0, maxLength);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,.;:–-]+$/, "")}…`;
}

/** "martedì 8 dicembre 2026" */
const DATE_LOCALE = LANG === "en" ? "en-GB" : "it-IT";
const fullDateFormat = new Intl.DateTimeFormat(DATE_LOCALE, {
  weekday: "long", day: "numeric", month: "long", year: "numeric",
});

function formatFullDate(iso) {
  return fullDateFormat.format(new Date(`${iso}T00:00:00`));
}

/* ---------- Date degli eventi ----------
   date:    "AAAA-MM-GG" (un giorno), "AAAA-MM" (solo il mese) o
            "AAAA" (solo l'anno)
   endDate: facoltativo, "AAAA-MM-GG": l'ultimo giorno di un evento su
            più giorni (una trasferta, un festival). Vale solo se anche
            date ha il giorno e se viene dopo date. */

/** "27 maggio 2012" */
const longDateFormat = new Intl.DateTimeFormat(DATE_LOCALE, { day: "numeric", month: "long", year: "numeric" });
const weekdayName = new Intl.DateTimeFormat(DATE_LOCALE, { weekday: "long" });

const isFullDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(String(value ?? "").trim());
const dateParts = (iso) => iso.split("-").map(Number);
const asDate = (iso) => new Date(`${iso}T00:00:00`);

/** Ultimo giorno dell'evento: endDate, se c'è ed è giusto; altrimenti date. */
function eventEnd(event) {
  const end = String(event.endDate ?? "").trim();
  return isFullDate(event.date) && isFullDate(end) && end > event.date ? end : event.date;
}

const isMultiDay = (event) => eventEnd(event) !== event.date;

/** L'evento cade in "AAAA-MM-GG", "AAAA-MM" o "AAAA"? Per un evento su più
    giorni vale qualunque giorno (o mese) tra il primo e l'ultimo. */
function eventCovers(event, when) {
  const n = when.length;
  if (event.date.length < n) return false;
  return event.date.slice(0, n) <= when && when <= eventEnd(event).slice(0, n);
}

/**
 * La data dell'evento da leggere:
 *   "8 dicembre 2026", "14–16 luglio 2023", "30 giugno – 2 luglio 2023",
 *   "maggio 2014" (solo mese), "2014" (solo anno).
 * Con weekday: "martedì 8 dicembre 2026", "da venerdì 14 a domenica 16
 * luglio 2023". Per gli eventi con solo mese o anno il giorno non c'è.
 */
function eventDateText(event, { weekday = false } = {}) {
  const start = String(event.date ?? "").trim();
  const [year, month] = dateParts(start);
  if (!month) return String(year || "");
  if (!isFullDate(start)) return `${MONTH_NAMES[month - 1]} ${year}`;

  const single = weekday ? fullDateFormat : longDateFormat;
  if (!isMultiDay(event)) return single.format(asDate(start));

  const end = eventEnd(event);
  const [endYear, endMonth, endDay] = dateParts(end);
  const day = dateParts(start)[2];
  const wd = (iso) => (weekday ? `${weekdayName.format(asDate(iso))} ` : "");
  const monthName = (m) => MONTH_NAMES[m - 1];
  // "da … a …" / "from … to …"
  const [from, to] = LANG === "en" ? ["from", "to"] : ["da", "a"];

  if (year !== endYear) {
    return weekday
      ? `${from} ${single.format(asDate(start))} ${to} ${single.format(asDate(end))}`
      : `${single.format(asDate(start))} – ${single.format(asDate(end))}`;
  }
  if (month !== endMonth) {
    return weekday
      ? `${from} ${wd(start)}${day} ${monthName(month)} ${to} ${wd(end)}${endDay} ${monthName(endMonth)} ${year}`
      : `${day} ${monthName(month)} – ${endDay} ${monthName(endMonth)} ${year}`;
  }
  return weekday
    ? `${from} ${wd(start)}${day} ${to} ${wd(end)}${endDay} ${monthName(month)} ${year}`
    : `${day}–${endDay} ${monthName(month)} ${year}`;
}

/** Indirizzo della pagina di un evento, a partire dalla cartella principale. */
const eventPath = (event) => `eventi/${event.id}/`;

/* ---------- Album di un evento, trovato da solo ----------
   Un evento senza il campo "album" viene collegato da solo all'album
   giusto, confrontando la data dell'evento con quella dell'album (letta
   dal nome delle foto, dal campo "date" o dall'anno nel titolo):
   - stesso giorno: album "Reggio emilia 2012" con foto 2012_05_27_… e
     evento del 2012-05-27;
   - stesso mese o stesso anno (se l'album non ha il giorno), ma solo se
     una parola del luogo o del titolo dell'evento è anche nel titolo
     dell'album: evento "Trasferta a Weilburg" del 2023-07-15, luogo
     "Weilburg, Germania" → album "Weilburg 2023".
   Per un evento su più giorni (endDate) vale qualunque giorno tra il
   primo e l'ultimo.
   Se più album vanno bene vince quello con più parole in comune.
   Con album: "nessuno" l'evento non viene collegato a nessun album. */

// Parole troppo comuni per dire che evento e album sono la stessa cosa
const COMMON_WORDS = new Set(["concerto", "concerti", "chiesa", "della", "delle", "dello", "degli",
  "nella", "nelle", "presso", "trasferta", "orchestra", "italia", "provincia"]);

const significantWords = (text) => new Set(slugify(text).split("-")
  .filter((word) => word.length >= 4 && !/^\d+$/.test(word) && !COMMON_WORDS.has(word)));

/** Data dell'album: "AAAA-MM-GG", "AAAA-MM", "AAAA" oppure l'anno del titolo. */
const albumWhen = (album) => album.date || album.title.match(/\b(?:19|20)\d{2}\b/)?.[0] || "";

/**
 * Quanto un album o un volantino va bene per un evento (0 = per niente).
 * when: "AAAA-MM-GG", "AAAA-MM" o "AAAA"; text: titolo dell'album o
 * posto scritto nel nome del volantino.
 */
function matchScore(event, when, text) {
  if (!when || !eventCovers(event, when)) return 0;
  const eventWords = significantWords(`${event.title} ${event.place}`);
  const common = [...significantWords(text)].filter((word) => eventWords.has(word)).length;
  const sameDay = when.length === 10;
  if (!sameDay && !common) return 0;
  return (sameDay ? 10 : when.length === 7 ? 5 : 1) + common;
}

/** L'elemento con il punteggio più alto (null se nessuno va bene). */
function bestMatch(items, score) {
  let best = null;
  let bestScore = 0;
  items.forEach((item) => {
    const value = score(item);
    if (value > bestScore) [best, bestScore] = [item, value];
  });
  return best;
}

function findAlbumFor(event, albums) {
  return bestMatch(albums.filter((album) => album.photos?.length),
    (album) => matchScore(event, albumWhen(album), album.title));
}

/* ---------- Volantino di un evento, trovato da solo ----------
   Un evento senza "poster" (o con poster: "") prende da solo il
   volantino della cartella SITE.posters (photos/Volantini/) che ha nel
   nome la sua data, con le stesse regole degli album:
     2026_12_08_Rivalta.jpg → evento del 2026-12-08
     2026_12_concerto_natale.pdf → evento di dicembre 2026 con
                                   "natale" nel titolo o nel luogo
   Se per lo stesso evento ci sono un'immagine e un PDF, vince l'immagine.
   Ogni volantino va a un solo evento; quelli già scritti a mano in un
   evento non vengono dati ad altri.
   Con poster: "nessuno" l'evento resta senza volantino. */

/** Cartella dei volantini (SITE.posters in data.js), con la "/" finale. */
const posterFolder = () => (SITE.posters || "photos/Volantini/").replace(/\/?$/, "/");

/**
 * File trovati da soli (volantini, programmi): Map evento → percorso.
 * chosen(event) è il file scritto a mano nell'evento ("" se va cercato da
 * solo, "nessuno" se non lo vuole). Ogni file va a un solo evento, quello
 * che corrisponde meglio (due concerti lo stesso giorno: vince quello con
 * il posto del nome del file nel luogo o nel titolo); i file già scritti a
 * mano in un evento non vengono dati ad altri.
 */
function assignFiles(events, files, folder, chosen) {
  const pad = (n) => String(n).padStart(2, "0");
  const taken = new Set(events.map((event) => chosen(event).split("/").pop().toLowerCase()).filter(Boolean));
  const candidates = [];
  files.filter((name) => !taken.has(name.toLowerCase())).forEach((name) => {
    const { year, month, day, place } = photoNameParts(name);
    const when = [year, month && pad(month), day && pad(day)].filter(Boolean).join("-");
    events.filter((event) => !chosen(event)).forEach((event) => {
      const score = matchScore(event, when, place);
      // a parità, meglio un'immagine (si vede nella scheda) di un PDF
      if (score) candidates.push({ event, name, score: score + (isPdf(name) ? 0 : 0.5) });
    });
  });

  const result = new Map();
  const used = new Set();
  candidates.sort((x, y) => y.score - x.score).forEach(({ event, name }) => {
    if (result.has(event) || used.has(name)) return;
    result.set(event, folder + name);
    used.add(name);
  });
  return result;
}

/** Volantini trovati da soli: Map evento → percorso. */
const assignPosters = (events, files) =>
  assignFiles(events, files, posterFolder(), (event) => String(event.poster ?? "").trim());

/* ---------- Programma di un evento in PDF, trovato da solo ----------
   Oltre al testo in "program", un evento può avere il programma in PDF,
   che compare come link "Programma (PDF)" da scaricare. Un evento senza
   "programFile" (o con programFile: "") prende da solo il PDF della
   cartella SITE.programs (photos/Programma/) che ha nel nome la sua data,
   con le stesse regole dei volantini:
     2026_12_08_Rivalta.pdf → evento del 2026-12-08
     2026_12_programma_natale.pdf → evento di dicembre 2026 con "natale"
                                    nel titolo o nel luogo
   programFile: "percorso" vale sempre; programFile: "nessuno" vuol dire
   nessun PDF. Va bene anche scrivere il percorso direttamente in
   "program" (program: "photos/Programma/natale.pdf"): allora l'evento ha
   il PDF e nessun testo. */

/** Cartella dei programmi (SITE.programs in data.js), con la "/" finale. */
const programFolder = () => (SITE.programs || "photos/Programma/").replace(/\/?$/, "/");

/** Il PDF del programma scritto a mano nell'evento ("" se va cercato da solo). */
const chosenProgramFile = (event) =>
  String(event.programFile ?? "").trim() || (isPdf(String(event.program ?? "").trim()) ? event.program.trim() : "");

/**
 * Prepara gli eventi di data.js: li ordina per data, dà a ognuno il suo
 * indirizzo (titolo + anno, oppure il campo "id" se c'è) e collega
 * l'album della galleria indicato in "album".
 */
function prepareEvents(events, gallery, posterFiles = [], programFiles = []) {
  const ids = albumIds(gallery);
  const albumsByTitle = new Map(
    gallery.map((album, i) => [album.title.trim().toLowerCase(), { ...album, id: ids[i] }]));

  // Gli eventi con solo il mese (o l'anno) vanno dopo quelli con il giorno
  // dello stesso mese: "~" viene dopo le cifre
  const sortKey = (event) => `${event.date.length < 10 ? `${event.date}~` : event.date} ${event.time ?? ""}`;
  const sorted = [...events].sort((a, b) => sortKey(a).localeCompare(sortKey(b)));

  // Indirizzo: titolo + anno (se l'anno non è già nel titolo)
  const eventIds = uniqueIds(sorted, (event) => {
    const year = event.date.slice(0, 4);
    return slugify(event.id || (event.title.includes(year) ? event.title : `${event.title} ${year}`));
  });

  const albumsWithId = gallery.map((album, i) => ({ ...album, id: ids[i] }));
  const autoPosters = assignPosters(events, posterFiles);
  const autoPrograms = assignFiles(events, programFiles.filter(isPdf), programFolder(), chosenProgramFile);

  // Gli album fatti per un evento (vedi mergeIntoEvents) non vanno ad altri eventi
  const freeAlbums = albumsWithId.filter((album) => !album.forEvent);

  return sorted.map((event, i) => {
    // Album creato dai nomi delle foto per questo evento; altrimenti
    // album: "Titolo" → quell'album; album: "nessuno" → nessuno; senza album (o "") → lo cerca da solo
    const ownAlbum = albumsWithId.find((album) => album.forEvent === event) ?? null;
    const autoAlbum = ownAlbum ?? (wantsAutoAlbum(event) ? findAlbumFor(event, freeAlbums) : null);
    const album = autoAlbum
      ?? (namedAlbumKey(event) ? albumsByTitle.get(namedAlbumKey(event)) ?? null : null);
    const autoPoster = autoPosters.get(event) ?? "";
    const posterPath = event.poster === "nessuno" ? "" : event.poster || autoPoster;
    const poster = posterPath && !isPdf(posterPath) ? posterPath : "";
    const autoProgram = autoPrograms.get(event) ?? "";
    const programPath = chosenProgramFile(event) === "nessuno" ? "" : chosenProgramFile(event) || autoProgram;
    // Nelle pagine inglesi: title_en, text_en, program_en… (vedi localized)
    const shown = localized(event);
    return {
      ...shown,
      poster: posterPath,
      autoPoster: Boolean(autoPoster),
      // program: solo il testo; programFile: il PDF del programma
      program: isPdf(String(shown.program ?? "").trim()) ? "" : shown.program ?? "",
      programFile: programPath,
      autoProgram: Boolean(autoProgram),
      id: eventIds[i],
      album,
      missingAlbum: Boolean(namedAlbumKey(event) && !album),
      autoAlbum: Boolean(autoAlbum) && wantsAutoAlbum(event),
      // Il racconto diviso in blocchi: paragrafi, titoletti, elenchi, citazioni
      paragraphs: textBlocks(shown.text),
      // Immagine per schede e anteprime: volantino, altrimenti copertina dell'album
      image: poster || (album ? albumCoverPath(album) : ""),
    };
  });
}
