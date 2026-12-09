/* =====================================================================
   PAGINE DEGLI EVENTI
   Crea una pagina per ogni evento di data.js, in eventi/<indirizzo>/,
   partendo dal modello src/pages/evento.html.

   Ogni pagina contiene titolo, descrizione e immagine dell'evento, così
   quando si condivide il link (WhatsApp, Facebook, Telegram…) compare
   l'anteprima giusta, e i dati per Google (data, luogo).

   Elenca anche le foto delle cartelle degli album (src/scripts/elenco-foto.js),
   così in data.js non serve scrivere i nomi dei file.

   Aggiunge l'anteprima del link anche alla pagina iniziale e alle altre
   pagine di src/pages/, con il loro <title>, la loro descrizione e la
   foto photos/orchestra.jpg.

   Copia ogni pagina di src/pages/ in una cartella con il suo nome
   (concerti/index.html), così si apre con l'indirizzo corto sito.it/concerti/.

   Versione inglese: le pagine di src/pages/en/ diventano sito.it/en/…
   (en/concerti/index.html, e la pagina iniziale en/index.html), e ogni
   evento ha anche la pagina inglese en/eventi/<indirizzo>/, con titolo e
   testo inglesi (title_en, text_en… in data.js) per le anteprime dei link.
   La cartella en/ nella cartella principale la crea tutta questo script:
   le pagine inglesi si modificano in src/pages/en/, non lì.

   Controlla che le foto non contengano la posizione GPS; durante la
   pubblicazione la toglie dalle copie che vanno online (vedi gps.mjs).

   Controlla quali foto hanno la miniatura (la versione leggera in
   miniature/, che crea src/tools/crea-miniature.mjs) e avvisa per quelle
   che non ce l'hanno. Le miniature non le crea: questo script deve
   restare senza programmi esterni.

   Non va lanciato a mano: lo fa Cloudflare a ogni pubblicazione
   (comando di build: node src/tools/genera-pagine-eventi.mjs).
   Per provarlo sul computer, dalla cartella principale del sito:
       node src/tools/genera-pagine-eventi.mjs
   Serve solo Node.js, nessun pacchetto da installare.

   Se data.js contiene un errore (una virgola o una virgoletta mancante)
   lo script si ferma e la pubblicazione non avviene: il sito resta com'era.
   ===================================================================== */

import { readFileSync, writeFileSync, appendFileSync, readdirSync, mkdirSync, rmSync, existsSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { listPhotos, photosWithGps, removeGpsFromFile } from "./gps.mjs";
import { fileHash, readImpronte } from "./miniature.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const TEMPLATE = join(ROOT, "src/pages/evento.html");
const OUTPUT = join(ROOT, "eventi");
const TEMPLATE_EN = join(ROOT, "src/pages/en/evento.html");
const EN_DIR = join(ROOT, "en");
const OUTPUT_EN = join(EN_DIR, "eventi");

/** Oltre questo peso WhatsApp spesso non mostra l'immagine nell'anteprima. */
const MAX_PREVIEW_BYTES = 600 * 1024;

const warnings = [];
const warn = (message) => warnings.push(message);


/* ---------- Dati: data.js e shared.js, come nel browser ---------- */

const context = vm.createContext({ console, Intl, URL });
for (const file of ["src/scripts/data.js", "src/scripts/shared.js"]) {
  vm.runInContext(readFileSync(join(ROOT, file), "utf8"), context, { filename: file });
}
const { SITE, EVENTS, GALLERY, prepareEvents, withFolderPhotos, excerpt, eventDateText, eventEnd, isMultiDay, eventPath, isPdf, posterFolder, programFolder, groupList, miniPath } =
  vm.runInContext("({ SITE, EVENTS, GALLERY, prepareEvents, withFolderPhotos, excerpt, eventDateText, eventEnd, isMultiDay, eventPath, isPdf, posterFolder, programFolder, groupList, miniPath })", context);

// Gli stessi dati per le pagine inglesi: con PAGE_LANG = "en", shared.js
// usa title_en, text_en… e scrive le date in inglese
const contextEn = vm.createContext({ console, Intl, URL, PAGE_LANG: "en" });
for (const file of ["src/scripts/data.js", "src/scripts/shared.js"]) {
  vm.runInContext(readFileSync(join(ROOT, file), "utf8"), contextEn, { filename: file });
}
const en = vm.runInContext("({ EVENTS, GALLERY, prepareEvents, withFolderPhotos, excerpt, eventDateText })", contextEn);

// Gruppi scritti in "group" che non sono in GROUPS (es. "jaz" invece di "jazz"):
// l'evento o l'album non comparirebbe sotto il gruppo giusto
const { GROUPS, CONDUCTORS } = vm.runInContext(
  "({ GROUPS, CONDUCTORS: typeof CONDUCTORS === 'undefined' ? [] : CONDUCTORS })", context);
const groupIds = new Set(GROUPS.map((group) => group.id));
[["evento", EVENTS, "title"], ["album", GALLERY, "title"], ["persona", CONDUCTORS, "name"]]
  .forEach(([what, items, nameField]) => items.forEach((item) => {
    groupList(item.group).filter((id) => !groupIds.has(id)).forEach((id) =>
      warn(`${what} "${item[nameField]}": il gruppo "${id}" non è in GROUPS (gruppi validi: ${[...groupIds].join(", ")}).`));
  }));

// Date scritte male: l'evento si vede, ma su un giorno solo
EVENTS.forEach((event) => {
  if (!/^\d{4}(-\d{2}(-\d{2})?)?$/.test(String(event.date ?? "").trim())) {
    warn(`"${event.title}": la data "${event.date}" non è scritta come "AAAA-MM-GG", "AAAA-MM" o "AAAA".`);
  }
  const end = String(event.endDate ?? "").trim();
  if (end && eventEnd(event) !== end) {
    warn(`"${event.title}": endDate "${end}" non vale (deve essere "AAAA-MM-GG", dopo date, e date deve avere il giorno): l'evento è su un giorno solo.`);
  }
});

// Sostenitori del piè di pagina: controlla che gli stemmi ci siano
const SUPPORTERS = vm.runInContext("typeof SUPPORTERS === 'undefined' ? null : SUPPORTERS", context);
(SUPPORTERS?.list ?? []).forEach((supporter) => {
  if (supporter.logo && !existsSync(join(ROOT, supporter.logo))) {
    warn(`sostenitore "${supporter.name}": manca lo stemma ${supporter.logo} (compare solo il nome).`);
  }
});


/* ---------- Foto degli album, lette dalle cartelle ---------- */

// Per ogni album di GALLERY si elencano le foto della sua cartella
// (solo quella, non le sottocartelle), in ordine di nome: 2012_nome_2
// viene prima di 2012_nome_10. I file che iniziano con "00" sono icone
// o copertine e non compaiono tra le foto dell'album.
const PHOTO_EXTENSIONS = /\.(jpe?g|png|webp|gif|avif)$/i;
const byName = new Intl.Collator("it", { numeric: true, sensitivity: "base" }).compare;
const folderFiles = {};
const missingFolders = new Set();

for (const album of GALLERY) {
  const folder = album.folder;
  if (!folder || folder in folderFiles) continue;
  const dir = join(ROOT, folder);
  if (!existsSync(dir) || !statSync(dir).isDirectory()) {
    warn(`album "${album.title}": la cartella ${folder} non esiste.`);
    folderFiles[folder] = [];
    missingFolders.add(folder);
    continue;
  }
  folderFiles[folder] = readdirSync(dir)
    .filter((name) => PHOTO_EXTENSIONS.test(name) && !name.startsWith(".") && !name.startsWith("00"))
    .sort(byName);
  if (album.cover && !existsSync(join(dir, album.cover))) {
    warn(`album "${album.title}": la copertina ${folder}${album.cover} non esiste (si usa la prima foto).`);
  }
}

for (const album of GALLERY) {
  if (!album.photos?.length && !folderFiles[album.folder]?.length && !missingFolders.has(album.folder)) {
    warn(`album "${album.title}": nessuna foto in ${album.folder}.`);
  }
}

// Volantini: anche i PDF. Servono a dare il volantino agli eventi senza "poster".
const POSTERS = posterFolder();
const postersDir = join(ROOT, POSTERS);
folderFiles[POSTERS] = existsSync(postersDir) && statSync(postersDir).isDirectory()
  ? readdirSync(postersDir).filter((name) => /\.(jpe?g|png|webp|gif|avif|pdf)$/i.test(name) && !name.startsWith(".")).sort(byName)
  : [];

// Programmi in PDF: servono a dare il programma agli eventi senza "programFile".
// La cartella è facoltativa: se non c'è, nessun avviso.
const PROGRAMS = programFolder();
const programsDir = join(ROOT, PROGRAMS);
folderFiles[PROGRAMS] = existsSync(programsDir) && statSync(programsDir).isDirectory()
  ? readdirSync(programsDir).filter((name) => isPdf(name) && !name.startsWith(".")).sort(byName)
  : [];

// Miniature (versioni leggere delle foto, in miniature/): le crea
// src/tools/crea-miniature.mjs (di solito GitHub, da solo). Qui si guarda
// solo quali valgono: la miniatura deve esserci ed essere stata fatta
// dalla foto com'è adesso (stessa impronta, vedi miniature.mjs). Il sito
// mostra la miniatura dove vale, altrimenti l'originale.
// Nel sito finisce l'elenco delle foto SENZA miniatura, che di solito è
// corto (o vuoto); se la cartella miniature/ non c'è, MINIATURE è null.
const miniFolderExists = existsSync(join(ROOT, "miniature"));
const impronte = readImpronte(join(ROOT, "miniature")).foto;
const withoutMini = listPhotos(join(ROOT, "photos"))
  .map((path) => relative(ROOT, path).split(sep).join("/"))
  .filter((path) => {
    const mini = miniPath(path);
    return mini && (!existsSync(join(ROOT, mini)) || impronte[mini] !== fileHash(join(ROOT, path)));
  });
if (withoutMini.length) {
  const shown = withoutMini.slice(0, 10).map((path) => `\n      ${path}`).join("");
  const more = withoutMini.length > 10 ? `\n      … e altre ${withoutMini.length - 10}` : "";
  warn(`${withoutMini.length} foto senza miniatura (o con la miniatura di una foto vecchia): il sito mostra l'originale, più lento da scaricare. Di solito GitHub le crea da solo pochi minuti dopo (vedi "Versioni leggere delle foto" nel README); sul computer: node src/tools/crea-miniature.mjs${shown}${more}`);
}

writeFileSync(join(ROOT, "src/scripts/elenco-foto.js"), [
  "/* Foto delle cartelle degli album. Lo crea src/tools/genera-pagine-eventi.mjs",
  "   a ogni pubblicazione: non modificarlo, non serve salvarlo su GitHub. */",
  "",
  `const PHOTO_FILES = ${JSON.stringify(folderFiles, null, 2)};`,
  "",
  "/* Foto che non hanno la miniatura (null: nessuna miniatura). */",
  `const MINIATURE = ${miniFolderExists ? JSON.stringify({ mancanti: withoutMini }, null, 2) : "null"};`,
  "",
].join("\n"));

const gallery = withFolderPhotos(GALLERY, folderFiles, EVENTS);
const events = prepareEvents(EVENTS, gallery, folderFiles[POSTERS], folderFiles[PROGRAMS]);
const galleryEn = en.withFolderPhotos(en.GALLERY, folderFiles, en.EVENTS);
const eventsEn = en.prepareEvents(en.EVENTS, galleryEn, folderFiles[POSTERS], folderFiles[PROGRAMS]);

// Album creati dai nomi delle foto (split: true): due album con lo stesso
// titolo confondono gli eventi che li indicano in "album".
const autoAlbums = gallery.filter((album) => album.fromPhotoNames);
// Quelli che hanno preso il titolo di un evento sono già collegati al loro evento.
const titleCount = new Map();
gallery.filter((album) => !album.forEvent).forEach((album) => {
  const key = album.title.trim().toLowerCase();
  titleCount.set(key, (titleCount.get(key) ?? 0) + 1);
});
[...titleCount].filter(([, n]) => n > 1).forEach(([title]) =>
  warn(`ci sono più album con il titolo "${title}": gli eventi con album: "${title}" ne mostrano uno solo.`));


/* ---------- Indirizzo del sito ---------- */

// Le anteprime vogliono indirizzi completi (https://…). Se SITE.url non è
// ancora impostato si usa quello dato da Cloudflare a questa pubblicazione.
let siteUrl = SITE.url && !SITE.url.includes("example.") ? SITE.url : process.env.CF_PAGES_URL ?? "";
if (!siteUrl) {
  warn("SITE.url in data.js non è impostato: le anteprime dei link non avranno l'immagine.");
} else if (siteUrl !== SITE.url) {
  warn(`SITE.url in data.js non è impostato: uso ${siteUrl}.`);
}
if (siteUrl) siteUrl = siteUrl.replace(/\/?$/, "/");

const absolute = (path) => (siteUrl ? new URL(path, siteUrl).href : "");


/* ---------- Utilità ---------- */

function escapeHtml(value) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value ?? "").replace(/[&<>"']/g, (char) => entities[char]);
}

/** Dati per Google, dentro <script>: "<" non deve chiudere il tag. */
const jsonForHtml = (data) => JSON.stringify(data, null, 2).replace(/</g, "\\u003c");

/** Controlla che un file indicato in data.js esista (e non sia troppo pesante). */
function checkFile(path, what, event, { preview = false } = {}) {
  const file = join(ROOT, path);
  if (!existsSync(file)) {
    warn(`"${event.title}": manca il file (${what}): ${path}`);
    return;
  }
  /*
  if (preview && statSync(file).size > MAX_PREVIEW_BYTES) {
    const kb = Math.round(statSync(file).size / 1024);
    warn(`"${event.title}": ${path} pesa ${kb} KB, WhatsApp potrebbe non mostrarlo nell'anteprima (meglio sotto i 300 KB).`);
  }
  */
}

/** I percorsi di una pagina partono dalla sua cartella (src/pages/ o
    src/pages/en/): li adatta alla cartella in cui va la copia (eventi/<indirizzo>/…). */
function rebasePaths(html, outDir, fromDir = dirname(TEMPLATE)) {
  return html.replace(/\b(href|src|data-full)="([^"#:]+)"/g, (match, attr, path) => {
    if (path.startsWith("/")) return match;
    const target = resolve(fromDir, path);
    return `${attr}="${relative(outDir, target).split(sep).join("/")}"`;
  });
}

/** Link alla stessa pagina nelle due lingue, per Google (hreflang). */
const alternateLinks = (itPath, enPath) => (siteUrl ? [
  `<link rel="alternate" hreflang="it" href="${escapeHtml(absolute(itPath))}">`,
  `<link rel="alternate" hreflang="en" href="${escapeHtml(absolute(enPath))}">`,
  `<link rel="alternate" hreflang="x-default" href="${escapeHtml(absolute(itPath))}">`,
] : []);


/* ---------- Una pagina per evento ---------- */

function pageHead(event, lang = "it") {
  const english = lang === "en";
  const url = absolute(`${english ? "en/" : ""}${eventPath(event)}`);
  const date = (english ? en.eventDateText : eventDateText)(event, { weekday: true });
  const description = excerpt(event.text, 200)
    || [`${date.charAt(0).toUpperCase() + date.slice(1)}${event.time ? (english ? `, ${event.time}` : `, ore ${event.time}`) : ""}`, event.place, excerpt(event.program, 300)]
        .filter(Boolean).join(" · ");
  const image = event.image ? absolute(event.image) : absolute("photos/orchestra.jpg");
  const title = `${event.title} · ${SITE.name}`;

  // Dati strutturati per Google: https://schema.org/MusicEvent
  const structured = {
    "@context": "https://schema.org",
    "@type": "MusicEvent",
    name: event.title,
    startDate: event.time && event.date.length === 10 ? `${event.date}T${event.time}` : event.date,
    endDate: isMultiDay(event) ? eventEnd(event) : undefined,
    eventStatus: "https://schema.org/EventScheduled",
    location: { "@type": "Place", name: event.place, address: event.place },
    organizer: { "@type": "Organization", name: SITE.name, url: siteUrl || undefined },
    description,
    image: image ? [image] : undefined,
    url: url || undefined,
  };

  const meta = [
    url && `<link rel="canonical" href="${escapeHtml(url)}">`,
    ...(makeEnglish ? alternateLinks(eventPath(event), `en/${eventPath(event)}`) : []),
    `<meta property="og:type" content="article">`,
    `<meta property="og:locale" content="${english ? "en_GB" : "it_IT"}">`,
    `<meta property="og:site_name" content="${escapeHtml(SITE.name)}">`,
    `<meta property="og:title" content="${escapeHtml(event.title)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    url && `<meta property="og:url" content="${escapeHtml(url)}">`,
    image && `<meta property="og:image" content="${escapeHtml(image)}">`,
    image && `<meta property="og:image:alt" content="${escapeHtml(event.title)}">`,
    `<meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}">`,
    `<script type="application/ld+json">\n${jsonForHtml(structured)}\n  </script>`,
  ].filter(Boolean).map((line) => `  ${line}`).join("\n");

  return { title, description, meta };
}

const template = readFileSync(TEMPLATE, "utf8");
const MARKER = /^\s*<!-- DATI-EVENTO:.*-->$/m;
if (!MARKER.test(template)) throw new Error("In src/pages/evento.html manca il commento <!-- DATI-EVENTO: … -->");

// Le pagine vecchie si cancellano: così un evento tolto da data.js sparisce
rmSync(OUTPUT, { recursive: true, force: true });

// La cartella en/ (pagine inglesi e loro eventi) si ricrea da capo, ma solo
// se l'ha creata questo script (contiene il file EN_MARK)
const SHORT_PAGE_MARK = "<!-- PAGINA CORTA: la crea src/tools/genera-pagine-eventi.mjs a ogni pubblicazione, non modificarla -->";
const EN_MARK = join(EN_DIR, "LEGGIMI.txt");
if (existsSync(EN_MARK)) rmSync(EN_DIR, { recursive: true, force: true });
const hasEnglish = existsSync(join(ROOT, "src/pages/en"));
if (hasEnglish && existsSync(EN_DIR)) {
  warn("esiste già una cartella en/ nella cartella principale non creata da questo script: le pagine inglesi non sono state create (spostala o rinominala).");
}
const makeEnglish = hasEnglish && !existsSync(EN_DIR);
if (makeEnglish) {
  mkdirSync(EN_DIR);
  writeFileSync(EN_MARK, "Questa cartella la crea src/tools/genera-pagine-eventi.mjs a ogni pubblicazione:\nnon modificarla. Le pagine inglesi si modificano in src/pages/en/.\n");
}

for (const event of events) {
  const outDir = join(OUTPUT, event.id);
  const { title, description, meta } = pageHead(event);

  if (event.missingAlbum) warn(`"${event.title}": l'album "${event.album}" non esiste in GALLERY.`);
  if (event.poster) checkFile(event.poster, "volantino", event, { preview: !isPdf(event.poster) });
  if (event.programFile) checkFile(event.programFile, "programma", event);
  if (event.image && event.image !== event.poster) checkFile(event.image, "copertina dell'album", event, { preview: true });

  const html = rebasePaths(template, outDir)
    .replace(/<title>.*<\/title>/, `<title>${escapeHtml(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${escapeHtml(description)}">`)
    .replace(MARKER, meta)
    .replace("<body>", `<body data-event="${escapeHtml(event.id)}">`);

  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "index.html"), html);
}

// Le stesse pagine in inglese, dal modello src/pages/en/evento.html
if (makeEnglish && !existsSync(TEMPLATE_EN)) {
  warn("manca src/pages/en/evento.html: gli eventi non hanno la pagina inglese.");
} else if (makeEnglish) {
  const templateEn = readFileSync(TEMPLATE_EN, "utf8");
  if (!MARKER.test(templateEn)) throw new Error("In src/pages/en/evento.html manca il commento <!-- DATI-EVENTO: … -->");
  for (const event of eventsEn) {
    const outDir = join(OUTPUT_EN, event.id);
    const { title, description, meta } = pageHead(event, "en");
    const html = rebasePaths(templateEn, outDir, dirname(TEMPLATE_EN))
      .replace(/<title>.*<\/title>/, `<title>${escapeHtml(title)}</title>`)
      .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${escapeHtml(description)}">`)
      .replace(MARKER, meta)
      .replace("<body>", `<body data-event="${escapeHtml(event.id)}">`);
    mkdirSync(outDir, { recursive: true });
    writeFileSync(join(outDir, "index.html"), html);
  }
}



/* ---------- Anteprima dei link per le altre pagine ---------- */

// Pagina iniziale e pagine di src/pages/ (tranne il modello degli eventi).
// L'anteprima si scrive tra i due commenti ANTEPRIMA, subito prima di
// </head>: lanciando lo script più volte viene solo aggiornata.
const PREVIEW_BLOCK = /\n?[ \t]*<!-- ANTEPRIMA[^]*?<!-- \/ANTEPRIMA -->/;
const PREVIEW_IMAGE = "photos/orchestra.jpg";
const pagesIn = (dir) => (existsSync(join(ROOT, dir)) ? readdirSync(join(ROOT, dir)) : [])
  .filter((name) => name.endsWith(".html") && name !== "evento.html")
  .sort()
  .map((name) => `${dir}/${name}`);
const pages = ["index.html", ...pagesIn("src/pages"), ...(hasEnglish ? pagesIn("src/pages/en") : [])];

/** "src/pages/concerti.html" → "concerti", "src/pages/en/concerti.html" →
    "en/concerti", "src/pages/en/index.html" → "en" */
const shortName = (page) => {
  const name = page.split("/").pop().replace(/\.html$/, "");
  if (!page.startsWith("src/pages/en/")) return name;
  return name === "index" ? "en" : `en/${name}`;
};

/** La stessa pagina nell'altra lingua (per i link hreflang): indirizzi corti. */
const pagePath = (page) => (page === "index.html" ? "" : `${shortName(page)}/`);
const counterpart = (page) => {
  if (page === "index.html") return "src/pages/en/index.html";
  if (page === "src/pages/en/index.html") return "index.html";
  return page.startsWith("src/pages/en/") ? page.replace("src/pages/en/", "src/pages/") : page.replace("src/pages/", "src/pages/en/");
};

const decodeHtml = (text) => text
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

const hasPreviewImage = existsSync(join(ROOT, PREVIEW_IMAGE));
if (!hasPreviewImage) {
  warn(`manca ${PREVIEW_IMAGE}: le anteprime delle pagine non avranno l'immagine.`);
}/* else if (statSync(join(ROOT, PREVIEW_IMAGE)).size > MAX_PREVIEW_BYTES) {
  const kb = Math.round(statSync(join(ROOT, PREVIEW_IMAGE)).size / 1024);
  warn(`${PREVIEW_IMAGE} pesa ${kb} KB, WhatsApp potrebbe non mostrarla nell'anteprima delle pagine (meglio sotto i 300 KB).`);
} */

for (const page of pages) {
  const file = join(ROOT, page);
  const original = readFileSync(file, "utf8");
  const html = original.replace(PREVIEW_BLOCK, "");

  const pageTitle = decodeHtml(html.match(/<title>(.*?)<\/title>/s)?.[1].trim() ?? SITE.name);
  const description = decodeHtml(html.match(/<meta name="description" content="([^"]*)">/)?.[1] ?? "");
  const title = pageTitle.replace(` · ${SITE.name}`, "");
  // L'indirizzo ufficiale è quello corto (sito.it/concerti/), anche per la
  // pagina in src/pages/ da cui è copiata
  const url = absolute(pagePath(page));
  const image = hasPreviewImage ? absolute(PREVIEW_IMAGE) : "";
  const english = page.startsWith("src/pages/en/");
  const other = counterpart(page);
  const bothLanguages = makeEnglish && pages.includes(other);
  const [itPage, enPage] = english ? [other, page] : [page, other];

  const meta = [
    `<!-- ANTEPRIMA: la scrive src/tools/genera-pagine-eventi.mjs a ogni pubblicazione, non modificarla -->`,
    url && `<link rel="canonical" href="${escapeHtml(url)}">`,
    ...(bothLanguages ? alternateLinks(pagePath(itPage), pagePath(enPage)) : []),
    `<meta property="og:type" content="website">`,
    `<meta property="og:locale" content="${english ? "en_GB" : "it_IT"}">`,
    `<meta property="og:site_name" content="${escapeHtml(SITE.name)}">`,
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    description && `<meta property="og:description" content="${escapeHtml(description)}">`,
    url && `<meta property="og:url" content="${escapeHtml(url)}">`,
    image && `<meta property="og:image" content="${escapeHtml(image)}">`,
    image && `<meta property="og:image:alt" content="${escapeHtml(SITE.name)}">`,
    `<meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}">`,
    `<!-- /ANTEPRIMA -->`,
  ].filter(Boolean).map((line) => `  ${line}`).join("\n");

  if (!html.includes("</head>")) {
    warn(`${page}: manca </head>, anteprima non aggiunta.`);
    continue;
  }
  const updated = html.replace("</head>", `${meta}\n</head>`);
  if (updated !== original) writeFileSync(file, updated);
}


/* ---------- Indirizzi corti delle pagine ---------- */

// Ogni pagina di src/pages/ (tranne il modello degli eventi) viene copiata
// in una cartella con il suo nome: src/pages/concerti.html → concerti/index.html,
// che si apre come sito.it/concerti/. I percorsi si sistemano come per gli
// eventi. site.js porta tutti i link agli indirizzi corti, ma solo per le
// pagine elencate in PAGINE_CORTE (in elenco-foto.js).
// Le cartelle create hanno in cima il commento SHORT_PAGE_MARK: solo quelle
// si possono sostituire o cancellare, mai una cartella vera con lo stesso nome.
const isShortPageDir = (dir) => {
  const index = join(dir, "index.html");
  return existsSync(index) && readFileSync(index, "utf8").includes(SHORT_PAGE_MARK);
};

const shortPages = [];
for (const page of pages.filter((page) => page !== "index.html")) {
  const name = shortName(page);
  const outDir = join(ROOT, name);
  const english = page.startsWith("src/pages/en/");
  if (english && !makeEnglish) continue;
  // La pagina iniziale inglese va in en/index.html: la cartella en/ c'è già
  if (name === "en") {
    const html = rebasePaths(readFileSync(join(ROOT, page), "utf8"), outDir, join(ROOT, "src/pages/en"))
      .replace(/^(<!DOCTYPE html>)/i, `$1\n${SHORT_PAGE_MARK}`);
    writeFileSync(join(outDir, "index.html"), html);
    shortPages.push(name);
    continue;
  }
  if (!/^(en\/)?[a-z0-9][a-z0-9-]*$/.test(name)) {
    warn(`${page}: il nome contiene lettere maiuscole, spazi o accenti, quindi la pagina non ha l'indirizzo corto (rinominala, es. "${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.html").`);
    continue;
  }
  if (existsSync(outDir) && !isShortPageDir(outDir)) {
    warn(`${page}: esiste già una cartella "${name}/" nella cartella principale, quindi la pagina non ha l'indirizzo corto (rinomina la pagina).`);
    continue;
  }
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  const html = rebasePaths(readFileSync(join(ROOT, page), "utf8"), outDir, dirname(join(ROOT, page)))
    .replace(/^(<!DOCTYPE html>)/i, `$1\n${SHORT_PAGE_MARK}`);
  writeFileSync(join(outDir, "index.html"), html);
  shortPages.push(name);
}

// Cartelle di pagine che non ci sono più (pagina tolta o rinominata)
for (const name of readdirSync(ROOT)) {
  const dir = join(ROOT, name);
  if (!shortPages.includes(name) && statSync(dir).isDirectory() && isShortPageDir(dir)) {
    rmSync(dir, { recursive: true, force: true });
  }
}

appendFileSync(join(ROOT, "src/scripts/elenco-foto.js"), [
  "",
  "/* Pagine con l'indirizzo corto (es. sito.it/concerti/), create nella cartella principale. */",
  `const PAGINE_CORTE = ${JSON.stringify(shortPages)};`,
  "",
].join("\n"));


/* ---------- Posizione GPS nelle foto ---------- */

// Le foto del telefono spesso contengono il luogo in cui sono state
// scattate. Durante la pubblicazione (GitHub o Cloudflare) la posizione
// si toglie dalle copie che vanno online, così non finisce mai sul sito
// anche se nessuno legge questi avvisi; sul computer lo script avvisa
// soltanto. In entrambi i casi gli originali vanno puliti con togli-gps.mjs.
const PUBLISHING = Boolean(process.env.GITHUB_ACTIONS || process.env.CF_PAGES);
const gpsPhotos = photosWithGps([...listPhotos(join(ROOT, "photos")), ...listPhotos(join(ROOT, "miniature"))]);
if (gpsPhotos.length) {
  if (PUBLISHING) gpsPhotos.forEach(removeGpsFromFile);
  const shown = gpsPhotos.slice(0, 10).map((path) => `\n      ${relative(ROOT, path).split(sep).join("/")}`).join("");
  const more = gpsPhotos.length > 10 ? `\n      … e altre ${gpsPhotos.length - 10}` : "";
  warn(PUBLISHING
    ? `${gpsPhotos.length} foto contenevano la posizione GPS (dove sono state scattate): è stata tolta dalle copie pubblicate, ma resta nelle foto su GitHub. Per toglierla anche lì, sul computer: node src/tools/togli-gps.mjs${shown}${more}`
    : `${gpsPhotos.length} foto contengono la posizione GPS (dove sono state scattate). Per toglierla: node src/tools/togli-gps.mjs${shown}${more}`);
}


console.log(`Create ${events.length} pagine in eventi/${makeEnglish && existsSync(TEMPLATE_EN) ? ` (e in en/eventi/, in inglese)` : ""}:`);
events.forEach((event) => console.log(`  ${eventPath(event)}`));
console.log(`\nAnteprima dei link aggiornata in ${pages.length} pagine.`);
console.log(`Indirizzi corti per ${shortPages.length} pagine: ${shortPages.map((name) => `${name}/`).join(", ")}.`);
const photoCount = gallery.reduce((sum, album) => sum + album.photos.length, 0);
console.log(`Foto negli album: ${photoCount} (elenco in src/scripts/elenco-foto.js).`);
const posterEvents = events.filter((event) => event.autoPoster);
if (posterEvents.length) {
  console.log(`\nVolantini trovati da soli (${posterEvents.length}):`);
  posterEvents.forEach((event) => console.log(`  ${event.date} ${event.title} → ${event.poster}`));
  console.log(`  (se uno è sbagliato, scrivi nell'evento poster: "percorso giusto", oppure poster: "nessuno")`);
}
const programEvents = events.filter((event) => event.autoProgram);
if (programEvents.length) {
  console.log(`\nProgrammi in PDF trovati da soli (${programEvents.length}):`);
  programEvents.forEach((event) => console.log(`  ${event.date} ${event.title} → ${event.programFile}`));
  console.log(`  (se uno è sbagliato, scrivi nell'evento programFile: "percorso giusto", oppure programFile: "nessuno")`);
}
// (quelli con l'album creato dai nomi delle foto sono nell'elenco più sotto)
const linkedEvents = events.filter((event) => event.autoAlbum && !event.album.forEvent);
if (linkedEvents.length) {
  console.log(`\nEventi collegati da soli a un album (${linkedEvents.length}):`);
  linkedEvents.forEach((event) => console.log(`  ${event.date} ${event.title} → ${event.album.title}`));
  console.log(`  (se uno è sbagliato, scrivi nell'evento album: "titolo giusto", oppure album: "nessuno")`);
}
if (autoAlbums.length) {
  console.log(`\nAlbum creati dai nomi delle foto (${autoAlbums.length}):`);
  autoAlbums.forEach((album) => console.log(album.forEvent
    ? `  ${album.title} (${album.photos.length} foto) ← ${album.mergedTitles.join(" + ")}: album dell'evento del ${album.forEvent.date}`
    : `  ${album.title} (${album.photos.length} foto)`));
}
// Album scritti in GALLERY che un evento indica in "album": hanno ricevuto
// le foto degli album creati dai nomi delle foto di quell'evento
const filledAlbums = gallery.filter((album) => !album.fromPhotoNames && album.mergedTitles);
if (filledAlbums.length) {
  console.log(`\nFoto aggiunte all'album di un evento (${filledAlbums.length}):`);
  filledAlbums.forEach((album) => console.log(`  ${album.title} ← ${album.mergedTitles.join(" + ")}`));
}
if (autoAlbums.some((album) => album.forEvent) || filledAlbums.length) {
  console.log(`  (se le foto sono finite nell'evento sbagliato, scrivi nell'evento giusto album: "…" con il titolo dopo ←,`);
  console.log(`   oppure album: "nessuno" nell'evento sbagliato)`);
}
if (warnings.length) {
  console.log(`\nDa controllare (${warnings.length}):`);
  warnings.forEach((message) => console.log(`  ⚠ ${message}`));
}
