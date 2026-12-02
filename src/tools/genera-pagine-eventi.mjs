/* =====================================================================
   PAGINE DEGLI EVENTI
   Crea una pagina per ogni evento di data.js, in eventi/<indirizzo>/,
   partendo dal modello src/pages/evento.html.

   Ogni pagina contiene titolo, descrizione e immagine dell'evento, così
   quando si condivide il link (WhatsApp, Facebook, Telegram…) compare
   l'anteprima giusta, e i dati per Google (data, luogo).

   Non va lanciato a mano: lo fa Cloudflare a ogni pubblicazione
   (comando di build: node src/tools/genera-pagine-eventi.mjs).
   Per provarlo sul computer, dalla cartella principale del sito:
       node src/tools/genera-pagine-eventi.mjs
   Serve solo Node.js, nessun pacchetto da installare.

   Se data.js contiene un errore (una virgola o una virgoletta mancante)
   lo script si ferma e la pubblicazione non avviene: il sito resta com'era.
   ===================================================================== */

import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const TEMPLATE = join(ROOT, "src/pages/evento.html");
const OUTPUT = join(ROOT, "eventi");

/** Oltre questo peso WhatsApp spesso non mostra l'immagine nell'anteprima. */
const MAX_PREVIEW_BYTES = 600 * 1024;

const warnings = [];
const warn = (message) => warnings.push(message);


/* ---------- Dati: data.js e shared.js, come nel browser ---------- */

const context = vm.createContext({ console, Intl, URL });
for (const file of ["src/scripts/data.js", "src/scripts/shared.js"]) {
  vm.runInContext(readFileSync(join(ROOT, file), "utf8"), context, { filename: file });
}
const { SITE, EVENTS, GALLERY, prepareEvents, excerpt, formatFullDate, eventPath, isPdf } =
  vm.runInContext("({ SITE, EVENTS, GALLERY, prepareEvents, excerpt, formatFullDate, eventPath, isPdf })", context);

const events = prepareEvents(EVENTS, GALLERY);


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
  if (preview && statSync(file).size > MAX_PREVIEW_BYTES) {
    const kb = Math.round(statSync(file).size / 1024);
    warn(`"${event.title}": ${path} pesa ${kb} KB, WhatsApp potrebbe non mostrarlo nell'anteprima (meglio sotto i 300 KB).`);
  }
}

/** I percorsi del modello partono da src/pages/: li adatta a eventi/<indirizzo>/. */
function rebasePaths(html, outDir) {
  return html.replace(/\b(href|src)="([^"#:]+)"/g, (match, attr, path) => {
    if (path.startsWith("/")) return match;
    const target = resolve(dirname(TEMPLATE), path);
    return `${attr}="${relative(outDir, target).split(sep).join("/")}"`;
  });
}


/* ---------- Una pagina per evento ---------- */

function pageHead(event) {
  const url = absolute(eventPath(event));
  const date = formatFullDate(event.date);
  const description = excerpt(event.text, 200)
    || [`${date.charAt(0).toUpperCase() + date.slice(1)}${event.time ? `, ore ${event.time}` : ""}`, event.place, event.program]
        .filter(Boolean).join(" · ");
  const image = event.image ? absolute(event.image) : absolute("photos/orchestra.jpg");
  const title = `${event.title} · ${SITE.name}`;

  // Dati strutturati per Google: https://schema.org/MusicEvent
  const structured = {
    "@context": "https://schema.org",
    "@type": "MusicEvent",
    name: event.title,
    startDate: event.time ? `${event.date}T${event.time}` : event.date,
    eventStatus: "https://schema.org/EventScheduled",
    location: { "@type": "Place", name: event.place, address: event.place },
    organizer: { "@type": "Organization", name: SITE.name, url: siteUrl || undefined },
    description,
    image: image ? [image] : undefined,
    url: url || undefined,
  };

  const meta = [
    url && `<link rel="canonical" href="${escapeHtml(url)}">`,
    `<meta property="og:type" content="article">`,
    `<meta property="og:locale" content="it_IT">`,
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

for (const event of events) {
  const outDir = join(OUTPUT, event.id);
  const { title, description, meta } = pageHead(event);

  if (event.missingAlbum) warn(`"${event.title}": l'album "${event.album}" non esiste in GALLERY.`);
  if (event.poster) checkFile(event.poster, "volantino", event, { preview: !isPdf(event.poster) });
  if (event.image && event.image !== event.poster) checkFile(event.image, "copertina dell'album", event, { preview: true });

  const html = rebasePaths(template, outDir)
    .replace(/<title>.*<\/title>/, `<title>${escapeHtml(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${escapeHtml(description)}">`)
    .replace(MARKER, meta)
    .replace("<body>", `<body data-event="${escapeHtml(event.id)}">`);

  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "index.html"), html);
}

console.log(`Create ${events.length} pagine in eventi/:`);
events.forEach((event) => console.log(`  ${eventPath(event)}`));
if (warnings.length) {
  console.log(`\nDa controllare (${warnings.length}):`);
  warnings.forEach((message) => console.log(`  ⚠ ${message}`));
}
