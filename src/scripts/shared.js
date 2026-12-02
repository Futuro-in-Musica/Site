/* =====================================================================
   FUNZIONI CONDIVISE
   Usate sia dal sito (site.js) sia dallo script che crea le pagine
   degli eventi durante la pubblicazione (src/tools/genera-pagine-eventi.mjs).
   Qui non si usa la pagina (document): solo i dati di data.js.
   ===================================================================== */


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

/** Indirizzi degli album della galleria (galleria.html#…), nell'ordine di GALLERY. */
function albumIds(gallery) {
  return uniqueIds(gallery, (album) => slugify(`${album.title} ${album.date?.slice(0, 4) ?? ""}`));
}

/** Nome del file di una foto dell'album (le foto possono avere la didascalia). */
const photoFile = (photo) => (typeof photo === "string" ? photo : photo.file);

/** Copertina di un album, come percorso dalla cartella principale. */
function albumCoverPath(album) {
  const file = album.cover || (album.photos?.length ? photoFile(album.photos[0]) : "");
  return file ? album.folder + file : "";
}

const isPdf = (path) => /\.pdf$/i.test(path ?? "");

/**
 * Foto degli album. Se in data.js un album non ha l'elenco "photos",
 * si usano le foto trovate nella sua cartella durante la pubblicazione
 * (le elenca src/tools/genera-pagine-eventi.mjs in src/scripts/elenco-foto.js).
 */
function withFolderPhotos(gallery, folderFiles = {}) {
  return gallery.map((album) => (album.photos?.length
    ? album
    : { ...album, photos: folderFiles[album.folder] ?? [] }));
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
  const plain = plainText(textParagraphs(text).join(" ")).replace(/\s+/g, " ");
  if (plain.length <= maxLength) return plain;
  const cut = plain.slice(0, maxLength);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,.;:–-]+$/, "")}…`;
}

/** "martedì 8 dicembre 2026" */
const fullDateFormat = new Intl.DateTimeFormat("it-IT", {
  weekday: "long", day: "numeric", month: "long", year: "numeric",
});

function formatFullDate(iso) {
  return fullDateFormat.format(new Date(`${iso}T00:00:00`));
}

/** Indirizzo della pagina di un evento, a partire dalla cartella principale. */
const eventPath = (event) => `eventi/${event.id}/`;

/**
 * Prepara gli eventi di data.js: li ordina per data, dà a ognuno il suo
 * indirizzo (titolo + anno, oppure il campo "id" se c'è) e collega
 * l'album della galleria indicato in "album".
 */
function prepareEvents(events, gallery) {
  const ids = albumIds(gallery);
  const albumsByTitle = new Map(
    gallery.map((album, i) => [album.title.trim().toLowerCase(), { ...album, id: ids[i] }]));

  const sorted = [...events].sort((a, b) =>
    `${a.date} ${a.time ?? ""}`.localeCompare(`${b.date} ${b.time ?? ""}`));

  // Indirizzo: titolo + anno (se l'anno non è già nel titolo)
  const eventIds = uniqueIds(sorted, (event) => {
    const year = event.date.slice(0, 4);
    return slugify(event.id || (event.title.includes(year) ? event.title : `${event.title} ${year}`));
  });

  return sorted.map((event, i) => {
    const album = event.album ? albumsByTitle.get(event.album.trim().toLowerCase()) ?? null : null;
    const poster = event.poster && !isPdf(event.poster) ? event.poster : "";
    return {
      ...event,
      id: eventIds[i],
      album,
      missingAlbum: Boolean(event.album && !album),
      paragraphs: textParagraphs(event.text),
      // Immagine per schede e anteprime: volantino, altrimenti copertina dell'album
      image: poster || (album ? albumCoverPath(album) : ""),
    };
  });
}
