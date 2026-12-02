/* =====================================================================
   SCRIPT DEL SITO
   Legge i dati da data.js e riempie le
   pagine. Ogni funzione "init…" si occupa di una parte del sito e non
   fa nulla se la pagina corrente non contiene l'elemento che le serve.
   ===================================================================== */


/* ---------- Utilità ---------- */

/* Cartella principale del sito (quella con index.html, photos/ e src/).
   site.js sta in src/scripts/, quindi la cartella principale è due
   livelli più su. Tutti i percorsi scritti in data.js partono da qui,
   così funzionano sia dalla pagina iniziale sia dalle pagine in src/pages/. */
const SITE_ROOT = new URL("../../", document.currentScript.src);

/** Percorso di data.js (es. "photos/Galleria/001.jpg") → indirizzo completo. */
const siteUrl = (path) => new URL(path, SITE_ROOT).href;

/** Indirizzo di una pagina del sito (es. "contatti.html"). */
const pageUrl = (name) => siteUrl(`src/pages/${name}`);

/** Rende sicuro un testo prima di inserirlo nell'HTML. */
function escapeHtml(value) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value ?? "").replace(/[&<>"']/g, (char) => entities[char]);
}

const byId = (id) => document.getElementById(id);

const MONTHS = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
const weekdayFormat = new Intl.DateTimeFormat("it-IT", { weekday: "long" });

/** Data di oggi in formato "AAAA-MM-GG", secondo l'ora locale. */
function todayISO() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Converte "AAAA-MM-GG" in una data a mezzanotte (ora locale). */
const parseDate = (iso) => new Date(`${iso}T00:00:00`);

/** "Oggi", "Domani" oppure "Tra N giorni". */
function countdownLabel(iso) {
  const days = Math.round((parseDate(iso) - parseDate(todayISO())) / 86_400_000);
  if (days === 0) return "Oggi";
  if (days === 1) return "Domani";
  return `Tra ${days} giorni`;
}


/* ---------- Intestazione con menu e piè di pagina ----------
   Sono uguali in tutte le pagine: vengono costruiti qui a partire da
   SITE e MENU (in data.js), così si modificano in un solo punto. */

/* svg di una nota musicale */
const NOTE_PATH = "M9 17.5a3 3 0 1 1-2-2.83V5l12-2v11.5a3 3 0 1 1-2-2.83V6.36L9 7.7z";

/** Toglie "index.html" finale, così "/" e "/index.html" coincidono. */
const normalizePath = (path) => path.replace(/index\.html$/, "");

function isCurrentPage(url) {
  return normalizePath(url.pathname) === normalizePath(location.pathname);
}

function initHeader() {
  const header = document.querySelector(".site-header");
  if (!header) return;

  const homeUrl = new URL("index.html", SITE_ROOT);

  const items = MENU.map((item) => {
    const url = new URL(item.href, SITE_ROOT);
    const current = isCurrentPage(url) ? ' aria-current="page"' : "";
    return `<li><a href="${url.href}"${current}>${escapeHtml(item.label)}</a></li>`;
  }).join("");

  header.innerHTML = `
    <div class="wrap">
      <a class="brand" href="${homeUrl.href}">
        <svg class="brand-mark" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path fill="currentColor" d="${NOTE_PATH}"/>
        </svg>
        <span>${escapeHtml(SITE.name)}</span>
      </a>
      <button class="menu-button" type="button" aria-expanded="false" aria-controls="main-menu">Menu</button>
      <nav class="main-nav" aria-label="Principale">
        <ul id="main-menu">${items}</ul>
      </nav>
    </div>`;
}

function initFooter() {
  const footer = document.querySelector(".site-footer");
  if (!footer) return;

  const homeUrl = new URL("index.html", SITE_ROOT);
  const privacyUrl = new URL(pageUrl("privacy.html"));
  const name = escapeHtml(SITE.name);
  const email = escapeHtml(SITE.email);

  footer.innerHTML = `
    <div class="wrap">
      <a class="brand" href="${homeUrl.href}">${name}</a>
      <p><a href="mailto:${email}">${email}</a></p>
      <p>
        © ${new Date().getFullYear()} ${name}. Tutti i diritti riservati.
        · <a href="${privacyUrl.href}">Informativa privacy</a>
      </p>
    </div>`;
}


/* ---------- Gruppi: orchestra, ensemble jazz, … ----------
   Nelle pagine con <div id="group-switch"> compare un selettore con i
   GROUPS di data.js. La scelta resta valida passando da una pagina
   all'altra (finché la scheda del browser è aperta) e si vede
   nell'indirizzo (es. concerti.html?gruppo=jazz), così si può
   condividere. Con data-all nel <div> c'è anche la voce "Tutti". */

const MAIN_GROUP = GROUPS[0]?.id ?? "";
const ALL = "tutti";
const GROUP_PARAM = "gruppo";

/** Gruppo di un evento o di un album: se non è indicato, il principale. */
const groupOf = (item) => item.group || MAIN_GROUP;
const groupName = (id) => GROUPS.find((group) => group.id === id)?.name ?? id;

/** Gruppo scelto nel selettore. null: la pagina non ha il selettore e mostra tutto. */
let activeGroup = null;
const groupRenderers = [];

/** Il gruppo scelto, oppure null se si vedono tutti. */
const selectedGroup = () => (activeGroup === ALL ? null : activeGroup);

const inActiveGroup = (item) => !selectedGroup() || groupOf(item) === selectedGroup();

/** Etichetta col nome del gruppo, solo per i gruppi diversi dal principale. */
function groupLabel(item) {
  const id = groupOf(item);
  return id === MAIN_GROUP ? "" : groupName(id);
}

/** Pagina di un gruppo, es. groupPageUrl("concerti.html", "jazz"). */
const groupPageUrl = (name, group) =>
  pageUrl(group === MAIN_GROUP ? name : `${name}?${GROUP_PARAM}=${encodeURIComponent(group)}`);

/** Registra una funzione che ridisegna una parte della pagina quando
    cambia il gruppo, e la esegue subito una prima volta. */
function onGroupChange(render) {
  groupRenderers.push(render);
  render();
}

function readStoredGroup() {
  try { return sessionStorage.getItem(GROUP_PARAM); } catch { return null; }
}

function storeGroup(id) {
  try { sessionStorage.setItem(GROUP_PARAM, id); } catch { /* navigazione privata: pazienza */ }
}

/** Mostra solo i blocchi scritti nell'HTML con data-group="…" del gruppo scelto
    (anche più gruppi separati da spazi: data-group="orchestra jazz"). */
function showGroupBlocks() {
  const group = selectedGroup() ?? MAIN_GROUP;
  document.querySelectorAll("[data-group]").forEach((el) => {
    el.hidden = !el.dataset.group.split(/\s+/).includes(group);
  });
}

function initGroupSwitch() {
  const box = byId("group-switch");
  if (!box) return;

  if (GROUPS.length < 2) {
    box.remove();
    activeGroup = MAIN_GROUP;
    showGroupBlocks();
    return;
  }

  const withAll = box.hasAttribute("data-all");
  const options = [...(withAll ? [{ id: ALL, name: "Tutti" }] : []), ...GROUPS];
  const pageDefault = withAll ? ALL : MAIN_GROUP;
  const isValid = (id) => options.some((option) => option.id === id);

  // Prima l'indirizzo (link condiviso), poi l'ultima scelta fatta
  const fromUrl = new URLSearchParams(location.search).get(GROUP_PARAM);
  const stored = readStoredGroup();
  activeGroup = [fromUrl, stored].find(isValid) ?? pageDefault;
  if (fromUrl === activeGroup) storeGroup(activeGroup);

  box.className = "group-switch";
  box.setAttribute("role", "group");
  box.setAttribute("aria-label", "Scegli il gruppo");
  box.innerHTML = options.map((option) => `
    <button type="button" data-group-id="${escapeHtml(option.id)}">${escapeHtml(option.name)}</button>`).join("");

  const updateButtons = () => box.querySelectorAll("button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.groupId === activeGroup));
  });
  updateButtons();
  showGroupBlocks();

  box.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button || button.dataset.groupId === activeGroup) return;

    activeGroup = button.dataset.groupId;
    storeGroup(activeGroup);

    const url = new URL(location.href);
    if (activeGroup === pageDefault) url.searchParams.delete(GROUP_PARAM);
    else url.searchParams.set(GROUP_PARAM, activeGroup);
    history.replaceState(history.state, "", url);

    updateButtons();
    showGroupBlocks();
    groupRenderers.forEach((render) => render());
  });
}


/* ---------- Eventi: dati e indirizzi ---------- */

/** Gli eventi di data.js, ordinati per data e con il loro indirizzo (vedi shared.js). */
const EVENT_LIST = prepareEvents(EVENTS, GALLERY);

EVENT_LIST.filter((e) => e.missingAlbum).forEach((e) =>
  console.warn(`Evento "${e.title}": l'album "${e.album}" non esiste in GALLERY`));

const isPastEvent = (event) => event.date < todayISO();

/** Pagina di un evento. Aprendo il sito direttamente dal computer (file://)
    le pagine in eventi/ non esistono, quindi si usa src/pages/evento.html. */
function eventUrl(event) {
  return location.protocol === "file:"
    ? pageUrl(`evento.html?e=${encodeURIComponent(event.id)}`)
    : siteUrl(eventPath(event));
}

/** Indirizzo da condividere: quello del sito pubblicato, se è indicato in SITE.url. */
function eventShareUrl(event) {
  const base = SITE.url && !SITE.url.includes("example.") ? `${SITE.url.replace(/\/$/, "")}/` : SITE_ROOT;
  return new URL(eventPath(event), base).href;
}

const albumUrl = (album) => `${pageUrl("galleria.html")}#${album.id}`;

/** "ore 21:00" oppure niente, se l'orario non c'è. */
const timeText = (event) => (event.time ? `ore ${event.time}` : "");


/* ---------- Concerti ---------- */

/** Indicazioni per arrivare: il link scritto in "map", altrimenti
    Google Maps con il percorso fino al luogo scritto in "place". */
function mapUrl(event) {
  if (event.map) return event.map;
  if (!event.place) return "";
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(event.place)}`;
}

/** Pulsante "Come arrivare" (vuoto se l'evento non ha né luogo né mappa). */
function mapLink(event, className) {
  const url = mapUrl(event);
  return url
    ? `<a class="${className}" href="${escapeHtml(url)}" target="_blank" rel="noopener">Come arrivare</a>`
    : "";
}

/** Volantino del concerto: miniatura cliccabile (immagine) oppure solo link (PDF). */
function concertPoster(concert) {
  if (!concert.poster) return { thumbnail: "", link: "" };

  const src = escapeHtml(siteUrl(concert.poster));
  const pdf = isPdf(concert.poster);
  const link = `<a class="text-link poster-link" href="${src}" download>${pdf ? "Volantino (PDF)" : "Scarica il volantino"}</a>`;
  if (pdf) return { thumbnail: "", link };

  const title = escapeHtml(concert.title);
  const thumbnail = `
    <button class="concert-poster" type="button" data-src="${src}" data-title="${title}" aria-label="Ingrandisci il volantino: ${title}">
      <img src="${src}" alt="Volantino: ${title}" loading="lazy">
    </button>`;
  return { thumbnail, link };
}

function concertCard(concert, { past = false, featured = false } = {}) {
  const date = parseDate(concert.date);
  const poster = concertPoster(concert);
  const classes = [
    "concert",
    past && "is-past",
    featured && "is-featured",
    poster.thumbnail && "has-poster",
  ].filter(Boolean).join(" ");

  const badge = featured ? `<span class="badge">${countdownLabel(concert.date)}</span>` : "";
  const mapButton = past ? "" : mapLink(concert, "btn btn-outline");
  const readLink = concert.paragraphs.length
    ? `<a class="text-link" href="${eventUrl(concert)}">${past ? "Leggi il racconto" : "Leggi di più"} →</a>`
    : "";
  const photosLink = concert.album?.photos?.length
    ? `<a class="text-link" href="${albumUrl(concert.album)}">Foto (${concert.album.photos.length})</a>`
    : "";
  const links = [mapButton, readLink, photosLink, poster.link].join("");
  const meta = [weekdayFormat.format(date), timeText(concert)].filter(Boolean).join(" · ");
  const type = [groupLabel(concert), concert.type].filter(Boolean)
    .map((label) => `<span class="tag">${escapeHtml(label)}</span>`).join("");

  return `
    <article class="${classes}">
      <time class="concert-date" datetime="${escapeHtml(concert.date)}">
        <span class="day">${date.getDate()}</span>
        <span class="month">${MONTHS[date.getMonth()]}</span>
        <span class="year">${date.getFullYear()}</span>
      </time>
      <div class="concert-body">
        <p class="concert-meta">${badge}${meta}${type}</p>
        <h3><a href="${eventUrl(concert)}">${escapeHtml(concert.title)}</a></h3>
        <p class="concert-place">${escapeHtml(concert.place)}</p>
        ${concert.program ? `<p class="concert-program">${escapeHtml(concert.program)}</p>` : ""}
        ${links ? `<div class="concert-actions">${links}</div>` : ""}
      </div>
      ${poster.thumbnail}
    </article>`;
}

/** Clic sui volantini e volantini non trovati, per un elenco di concerti. */
function enablePosters(container) {
  container.addEventListener("click", (event) => {
    const button = event.target.closest(".concert-poster");
    if (!button) return;
    openLightbox([{ src: button.dataset.src, caption: button.dataset.title }], 0);
  });

  // File del volantino non trovato: niente miniatura né link rotto
  container.addEventListener("error", (event) => {
    if (!event.target.closest?.(".concert-poster")) return;
    const card = event.target.closest(".concert, .event-poster");
    card.classList.remove("has-poster");
    card.querySelector(".concert-poster")?.remove();
    card.querySelector(".poster-link")?.remove();
  }, true);
}

/** Quanti eventi passati mostrare in "Concerti" (gli altri sono nell'Archivio). */
const RECENT_PAST_EVENTS = 3;

function initConcerts() {
  const nextList = byId("next");
  const pastList = byId("past");
  const homeNext = byId("home-next");
  if (!nextList && !pastList && !homeNext) return;

  onGroupChange(() => {
    const events = EVENT_LIST.filter(inActiveGroup);
    const upcoming = events.filter((e) => !isPastEvent(e));
    const past = events.filter(isPastEvent).reverse();
    const noConcerts = `
      <p class="empty-note">${selectedGroup() ? "Per ora nessun concerto in calendario." : "Il prossimo concerto verrà annunciato presto."}
      <a href="${pageUrl("contatti.html")}">Scrivici</a> per restare aggiornato.</p>`;

    if (nextList) {
      nextList.innerHTML = upcoming.length
        ? upcoming.map((c, i) => concertCard(c, { featured: i === 0 })).join("")
        : noConcerts;
    }

    if (pastList) {
      pastList.innerHTML = past.slice(0, RECENT_PAST_EVENTS).map((c) => concertCard(c, { past: true })).join("");
      // Nasconde il titolo "Eventi passati" se non ce ne sono
      byId("past-section")?.toggleAttribute("hidden", past.length === 0);
    }

    // Pagina iniziale: il prossimo concerto, di qualunque gruppo
    if (homeNext) {
      homeNext.innerHTML = upcoming.length ? concertCard(upcoming[0], { featured: true }) : noConcerts;
    }
  });

  [nextList, pastList, homeNext].filter(Boolean).forEach(enablePosters);
}


/* ---------- Archivio eventi ----------
   Gli eventi passati, dal più recente, divisi per anno. */

function eventCard(event) {
  const cover = event.image
    ? `<img src="${escapeHtml(siteUrl(event.image))}" alt="" loading="lazy">`
    : NOTE_ICON;
  const meta = [longDateFormat.format(parseDate(event.date)), groupLabel(event), event.type]
    .filter(Boolean).map(escapeHtml).join(" · ");
  const text = event.paragraphs.length ? `<p class="event-card-excerpt">${escapeHtml(excerpt(event.text, 140))}</p>` : "";
  const extras = [
    event.paragraphs.length && "Racconto",
    event.album?.photos?.length && `${event.album.photos.length} foto`,
  ].filter(Boolean).join(" · ");

  return `
    <a class="event-card" href="${eventUrl(event)}">
      <div class="event-card-cover${event.poster && event.image === event.poster ? " is-poster" : ""}">${cover}</div>
      <div class="event-card-body">
        <p class="event-card-meta">${meta}</p>
        <h3>${escapeHtml(event.title)}</h3>
        <p class="event-card-place">${escapeHtml(event.place)}</p>
        ${text}
        ${extras ? `<p class="event-card-extras">${extras}</p>` : ""}
      </div>
    </a>`;
}

function initArchive() {
  const archive = byId("archive");
  if (!archive) return;

  enableImageStates(archive);

  onGroupChange(() => {
    const past = EVENT_LIST.filter((event) => isPastEvent(event) && inActiveGroup(event)).reverse();
    if (!past.length) {
      archive.innerHTML = `<p class="empty-note">Ancora nessun evento in archivio.</p>`;
      return;
    }

    const years = new Map();
    past.forEach((event) => {
      const year = event.date.slice(0, 4);
      years.set(year, [...(years.get(year) ?? []), event]);
    });

    archive.innerHTML = [...years].map(([year, events]) => `
      <section class="archive-year" aria-labelledby="anno-${year}">
        <h2 id="anno-${year}" class="archive-year-title">${year}</h2>
        <div class="event-grid">${events.map(eventCard).join("")}</div>
      </section>`).join("");
  });
}


/* ---------- Componenti ---------- */

function initPlayers() {
  const container = byId("players");
  if (!container) return;

  onGroupChange(() => {
    const sections = Object.entries(PLAYERS[selectedGroup() ?? MAIN_GROUP] ?? {});
    if (!sections.length) {
      container.innerHTML = `<p class="empty-note">L’elenco dei componenti verrà pubblicato presto.</p>`;
      return;
    }

    container.innerHTML = sections.map(([section, players]) => `
      <section class="section-card">
        <h3>${escapeHtml(section)} <span class="count">${players.length}</span></h3>
        <ul>
          ${players.map((p) => `
            <li>
              <span class="player-name">${escapeHtml(p.name)}</span>
            </li>`).join("")}
        </ul>
      </section>`).join("");
  });
}


/* ---------- Direttori, maestri e collaboratori passati ----------
   Dati in CONDUCTORS (data.js). In componenti.html: chi c'è adesso in
   alto (#conductors), chi ha "past: true" in fondo (#past-conductors).
   Chi ha la biografia completa ("text") ha la sua pagina, persona.html. */

const CONDUCTOR_LIST = (() => {
  const list = typeof CONDUCTORS === "undefined" ? [] : CONDUCTORS;
  const ids = uniqueIds(list, (person) => slugify(person.name));
  return list.map((person, i) => ({
    ...person,
    id: ids[i],
    group: groupOf(person),
    paragraphs: textParagraphs(person.text),
  }));
})();

const hasPersonPage = (person) => person.paragraphs.length > 0;

const personUrl = (person) => pageUrl(`persona.html?p=${encodeURIComponent(person.id)}`);

/** "Davide Castellari" → "DC" */
const initials = (name) => {
  const words = String(name ?? "").trim().split(/\s+/).filter(Boolean);
  return words.length > 1 ? words[0][0] + words.at(-1)[0] : (words[0]?.[0] ?? "");
};

/** Ritratto: la foto, oppure il cerchio con le iniziali (anche se la foto non si trova). */
function portraitHtml(person, extraClass = "") {
  const className = `portrait${extraClass ? ` ${extraClass}` : ""}`;
  const fallback = `<div class="${className}" aria-hidden="true">${escapeHtml(initials(person.name))}</div>`;
  if (!person.photo) return fallback;
  return `<img class="${className}" src="${escapeHtml(siteUrl(person.photo))}" alt="${escapeHtml(person.name)}"
    data-initials="${escapeHtml(initials(person.name))}">`;
}

/** Dentro "container": un ritratto non trovato diventa il cerchio con le iniziali. */
function enablePortraitFallback(container) {
  container.addEventListener("error", (event) => {
    const img = event.target;
    if (img.tagName !== "IMG" || !img.classList.contains("portrait")) return;
    const div = document.createElement("div");
    div.className = img.className;
    div.setAttribute("aria-hidden", "true");
    div.textContent = img.dataset.initials ?? "";
    img.replaceWith(div);
  }, true);
}

function conductorCard(person) {
  const link = hasPersonPage(person) ? personUrl(person) : "";
  const portrait = portraitHtml(person);
  const headingId = `conductor-${person.id}`;
  return `
    <section class="conductor" aria-labelledby="${headingId}">
      ${link ? `<a class="portrait-link" href="${link}" tabindex="-1" aria-hidden="true">${portrait}</a>` : portrait}
      <div>
        <p class="role">${[person.role, person.years].filter(Boolean).map(escapeHtml).join(" · ")}</p>
        <h2 id="${headingId}">${link ? `<a href="${link}">${escapeHtml(person.name)}</a>` : escapeHtml(person.name)}</h2>
        ${person.summary ? `<p>${richTextHtml(person.summary)}</p>` : ""}
        ${link ? `<a class="text-link conductor-more" href="${link}">Leggi la biografia →</a>` : ""}
      </div>
    </section>`;
}

function pastCard(person) {
  const link = hasPersonPage(person) ? personUrl(person) : "";
  return `
    <li class="past-card${link ? " has-link" : ""}">
      ${portraitHtml(person, "is-small")}
      <div>
        <h3>${link ? `<a href="${link}">${escapeHtml(person.name)}</a>` : escapeHtml(person.name)}</h3>
        <p class="role">${escapeHtml(person.role ?? "")}</p>
        ${person.years ? `<p class="past-years">${escapeHtml(person.years)}</p>` : ""}
      </div>
    </li>`;
}

function initConductors() {
  const current = byId("conductors");
  const past = byId("past-conductors");
  if (!current && !past) return;

  [current, past].forEach((box) => box && enablePortraitFallback(box));

  onGroupChange(() => {
    const group = selectedGroup() ?? MAIN_GROUP;
    const people = CONDUCTOR_LIST.filter((person) => person.group === group);

    if (current) current.innerHTML = people.filter((p) => !p.past).map(conductorCard).join("");

    if (past) {
      const former = people.filter((p) => p.past);
      past.hidden = !former.length;
      past.querySelector(".past-grid").innerHTML = former.map(pastCard).join("");
    }
  });
}


/* ---------- Pagina di una persona (persona.html?p=nome-cognome) ---------- */

function initPersonPage() {
  const container = byId("person");
  if (!container) return;

  const id = new URLSearchParams(location.search).get("p");
  const person = CONDUCTOR_LIST.find((p) => p.id === id);
  const back = groupPageUrl("componenti.html", person?.group ?? MAIN_GROUP);

  if (!person) {
    container.innerHTML = `
      <p class="empty-note">Persona non trovata.
      <a href="${pageUrl("componenti.html")}">Vai ai componenti</a></p>`;
    return;
  }

  const eyebrow = [groupLabel(person), person.past ? "Collaboratore passato" : ""].filter(Boolean);
  const paragraphs = person.paragraphs.length ? person.paragraphs : textParagraphs(person.summary);

  container.innerHTML = `
    <a class="text-link back-link" href="${back}">← Componenti</a>

    <article class="person">
      <header class="person-header">
        ${portraitHtml(person, "is-large")}
        <div>
          ${eyebrow.length ? `<p class="eyebrow">${eyebrow.map(escapeHtml).join(" · ")}</p>` : ""}
          <p class="role">${escapeHtml(person.role ?? "")}</p>
          <h1>${escapeHtml(person.name)}</h1>
          ${person.years ? `<p class="person-years">${escapeHtml(person.years)}</p>` : ""}
        </div>
      </header>

      ${paragraphs.length ? `<div class="story">${paragraphsHtml(paragraphs)}</div>` : ""}
    </article>`;

  enablePortraitFallback(container);
  document.title = `${person.name} · ${SITE.name}`;
}


/* ---------- Galleria: album per evento ----------
   galleria.html mostra l'elenco degli album; cliccandone uno l'indirizzo
   diventa galleria.html#nome-album e compaiono le sue foto.
   Così ogni album ha un indirizzo che si può condividere. */

const NOTE_ICON = `
  <svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true">
    <path fill="currentColor" d="${NOTE_PATH}"/>
  </svg>`;

const PHOTO_PLACEHOLDER = `<div class="photo-placeholder">${NOTE_ICON}<span>Foto da aggiungere</span></div>`;

const longDateFormat = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long", year: "numeric" });

/** Prepara gli album di data.js: percorsi completi, copertina, ordine. */
function prepareAlbums() {
  // Indirizzo dell'album: titolo + anno, reso unico se serve (vedi shared.js)
  const ids = albumIds(GALLERY);

  const albums = GALLERY.map((album, i) => {
    const photos = (album.photos ?? []).map((photo) => {
      const { file, caption = "" } = typeof photo === "string" ? { file: photo } : photo;
      return { src: siteUrl(album.folder + file), caption };
    });
    const cover = albumCoverPath(album);

    return {
      ...album,
      id: ids[i],
      photos,
      cover: cover ? siteUrl(cover) : "",
      // Eventi che usano questo album (per il link "Leggi il racconto")
      events: EVENT_LIST.filter((event) => event.album?.id === ids[i]),
    };
  });

  // Prima gli album con la data, dal più recente; poi quelli senza data
  return albums.sort((a, b) => {
    if (!a.date || !b.date) return Boolean(b.date) - Boolean(a.date);
    return b.date.localeCompare(a.date);
  });
}

function albumMeta(album) {
  const count = album.photos.length;
  const countText = count === 0 ? "Foto in arrivo" : count === 1 ? "1 foto" : `${count} foto`;
  const date = album.date ? longDateFormat.format(parseDate(album.date)) : "";
  return [groupLabel(album), date, countText].filter(Boolean).map(escapeHtml).join(" · ");
}

function albumCard(album) {
  const cover = album.cover
    ? `<img src="${escapeHtml(album.cover)}" alt="" loading="lazy">`
    : NOTE_ICON;
  return `
    <a class="album-card" href="#${album.id}">
      <div class="album-cover">${cover}</div>
      <div class="album-info">
        <h2>${escapeHtml(album.title)}</h2>
        <p>${albumMeta(album)}</p>
      </div>
    </a>`;
}

/** Quante foto mostrare alla volta dentro un album. */
const PHOTOS_PER_BATCH = 24;

function photoFigure(album, photo, index) {
  const alt = photo.caption || `${album.title}, foto ${index + 1}`;
  return `
    <figure>
      <button class="zoom" type="button" data-index="${index}" aria-label="Ingrandisci la foto ${index + 1}">
        <img src="${escapeHtml(photo.src)}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async">
      </button>
      ${photo.caption ? `<figcaption>${escapeHtml(photo.caption)}</figcaption>` : ""}
    </figure>`;
}

/** Struttura della pagina di un album; le foto le aggiunge showMorePhotos(). */
function albumView(album) {
  const placeholders = album.photos.length ? "" : `<figure>${PHOTO_PLACEHOLDER}</figure>`.repeat(3);

  return `
    <a class="text-link back-link" href="#">← Tutti gli album</a>
    <header class="album-header">
      <h2>${escapeHtml(album.title)}</h2>
      <p class="album-meta">${albumMeta(album)}</p>
      ${album.description ? `<p>${escapeHtml(album.description)}</p>` : ""}
      ${album.events.map((event) => `
        <p class="album-event"><a class="text-link" href="${eventUrl(event)}">${
          event.paragraphs.length ? "Leggi il racconto" : "Vai all’evento"}: ${escapeHtml(event.title)} →</a></p>`).join("")}
    </header>
    <div class="photo-grid">${placeholders}</div>
    <div class="load-more">
      <button class="btn btn-outline" type="button" hidden>Mostra altre foto</button>
    </div>`;
}

function initGallery() {
  const gallery = byId("gallery");
  if (!gallery) return;

  const albums = prepareAlbums();
  const pageTitle = document.title;
  let currentAlbum = null;
  let shownPhotos = 0;

  // Quando il pulsante "Mostra altre foto" si avvicina allo schermo
  // (600 pixel prima), il gruppo successivo viene aggiunto da solo.
  const autoLoad = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) showMorePhotos();
      }, { rootMargin: "600px 0px" })
    : null;

  /** Aggiunge il prossimo gruppo di foto dell'album aperto. */
  function showMorePhotos() {
    const grid = gallery.querySelector(".photo-grid");
    const button = gallery.querySelector(".load-more button");
    if (!currentAlbum || !grid) return;

    const batch = currentAlbum.photos.slice(shownPhotos, shownPhotos + PHOTOS_PER_BATCH);
    grid.insertAdjacentHTML("beforeend",
      batch.map((photo, i) => photoFigure(currentAlbum, photo, shownPhotos + i)).join(""));
    shownPhotos += batch.length;

    const remaining = currentAlbum.photos.length - shownPhotos;
    button.hidden = remaining === 0;
    button.textContent = `Mostra altre foto (${remaining})`;

    if (remaining === 0) {
      autoLoad?.disconnect();
    } else {
      // Ricontrolla la posizione del pulsante: se è ancora vicino
      // allo schermo (schermo molto alto) arriva subito il gruppo dopo
      autoLoad?.unobserve(button);
      autoLoad?.observe(button);
    }
  }

  function render() {
    autoLoad?.disconnect();
    currentAlbum = albums.find((album) => `#${album.id}` === location.hash) ?? null;
    shownPhotos = 0;

    if (currentAlbum) {
      gallery.innerHTML = albumView(currentAlbum);
      document.title = `${currentAlbum.title} · ${pageTitle}`;
      gallery.querySelector(".load-more button").addEventListener("click", showMorePhotos);
      showMorePhotos();
    } else {
      const shown = albums.filter(inActiveGroup);
      gallery.innerHTML = shown.length
        ? `<div class="album-grid">${shown.map(albumCard).join("")}</div>`
        : `<p class="empty-note">Ancora nessun album.</p>`;
      document.title = pageTitle;
    }

    // Dentro un album il selettore del gruppo non serve
    byId("group-switch")?.toggleAttribute("hidden", Boolean(currentAlbum));
  }

  onGroupChange(render);

  window.addEventListener("hashchange", () => {
    render();
    gallery.scrollIntoView({ block: "start" });
  });

  // Clic su una foto: si apre il visualizzatore sulle foto dell'album
  gallery.addEventListener("click", (event) => {
    const button = event.target.closest(".zoom");
    if (!button || !currentAlbum) return;
    openLightbox(currentAlbum.photos, Number(button.dataset.index));
  });

  enableImageStates(gallery);
}

/** Dentro "container": le foto compaiono con una dissolvenza quando sono
    scaricate (vedi .is-loaded in style.css) e una foto non trovata (nome
    del file sbagliato?) lascia un riquadro al suo posto. */
function enableImageStates(container) {
  container.addEventListener("load", (event) => {
    if (event.target.tagName === "IMG") event.target.classList.add("is-loaded");
  }, true);

  container.addEventListener("error", (event) => {
    if (event.target.tagName !== "IMG") return;
    const box = event.target.closest(".zoom, .album-cover, .event-card-cover");
    if (!box) return;
    box.classList.add("is-missing");
    if (box.matches(".zoom")) box.disabled = true;
    event.target.remove();
  }, true);
}


/* ---------- Pagina di un evento ----------
   Le pagine eventi/<indirizzo>/index.html le crea, durante la
   pubblicazione, src/tools/genera-pagine-eventi.mjs: contengono i dati per
   le anteprime dei link e l'indirizzo dell'evento (data-event nel <body>).
   Il contenuto lo costruisce questa funzione, partendo da data.js. */

/** Quante foto dell'album mostrare nella pagina dell'evento. */
const EVENT_PHOTOS = 12;

/** **grassetto** e *corsivo* (il testo è già reso sicuro). */
const emphasisHtml = (text) => escapeHtml(text)
  .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
  .replace(/\*(.+?)\*/g, "<em>$1</em>");

/** [testo](indirizzo): i siti esterni si aprono in una nuova scheda; un
    indirizzo come "src/pages/concerti.html" porta a una pagina del sito. */
function textLinkHtml(label, url) {
  if (/^www\./i.test(url)) url = `https://${url}`;
  const external = /^https?:\/\//i.test(url);
  const contact = /^(mailto|tel):/i.test(url);
  if (!external && !contact && /^[a-z][a-z0-9+.-]*:/i.test(url)) return emphasisHtml(label); // indirizzi non validi
  const href = external || contact ? url : siteUrl(url);
  return `<a href="${escapeHtml(href)}"${external ? ' target="_blank" rel="noopener"' : ""}>${emphasisHtml(label)}</a>`;
}

/** Testo di data.js → HTML, con link, grassetto e corsivo. */
function richTextHtml(text) {
  let html = "";
  let last = 0;
  for (const match of String(text ?? "").matchAll(TEXT_LINK)) {
    html += emphasisHtml(text.slice(last, match.index)) + textLinkHtml(match[1], match[2]);
    last = match.index + match[0].length;
  }
  return html + emphasisHtml(String(text ?? "").slice(last));
}

const paragraphsHtml = (paragraphs) => paragraphs.map((p) => `<p>${richTextHtml(p)}</p>`).join("");

function eventView(event, album) {
  const past = isPastEvent(event);
  const date = formatFullDate(event.date);
  const when = [date.charAt(0).toUpperCase() + date.slice(1), timeText(event)].filter(Boolean).join(" · ");
  const badge = past ? "" : `<span class="badge">${countdownLabel(event.date)}</span>`;
  const poster = concertPoster(event);
  const map = past ? "" : mapLink(event, "btn");

  const index = EVENT_LIST.indexOf(event);
  const older = EVENT_LIST[index - 1];
  const newer = EVENT_LIST[index + 1];

  const photos = album?.photos ?? [];
  const photosSection = photos.length ? `
    <section class="event-photos" aria-labelledby="event-photos-title">
      <h2 id="event-photos-title" class="subheading">Foto</h2>
      <div class="photo-grid">
        ${photos.slice(0, EVENT_PHOTOS).map((photo, i) => photoFigure(album, photo, i)).join("")}
      </div>
      <p class="event-album-link">
        <a class="btn btn-outline" href="${albumUrl(album)}">${
          photos.length > EVENT_PHOTOS ? `Tutte le ${photos.length} foto dell’album` : "Apri l’album"} →</a>
      </p>
    </section>` : "";

  return `
    <a class="text-link back-link" href="${past ? pageUrl("archivio.html") : pageUrl("concerti.html")}">← ${past ? "Archivio eventi" : "Tutti i concerti"}</a>

    <article class="event${poster.thumbnail ? " has-poster" : ""}">
      <header class="event-header">
        <p class="eyebrow">${[groupLabel(event), event.type || (past ? "Evento passato" : "Prossimo concerto")]
          .filter(Boolean).map(escapeHtml).join(" · ")}</p>
        <h1>${escapeHtml(event.title)}</h1>
        <p class="event-when">${badge}<time datetime="${escapeHtml(event.date)}">${escapeHtml(when)}</time></p>
        <p class="event-place">${escapeHtml(event.place)}</p>
        ${event.program ? `<p class="concert-program">${escapeHtml(event.program)}</p>` : ""}
        ${map ? `<div class="concert-actions">${map}</div>` : ""}
      </header>

      ${poster.thumbnail || poster.link ? `
        <aside class="event-poster">${poster.thumbnail}${poster.link}</aside>` : ""}

      ${event.paragraphs.length ? `<div class="event-text story">${paragraphsHtml(event.paragraphs)}</div>` : ""}
    </article>

    ${photosSection}

    ${shareBox(event)}

    <nav class="event-nav" aria-label="Altri eventi">
      ${older ? `<a href="${eventUrl(older)}"><span>← Evento precedente</span>${escapeHtml(older.title)}</a>` : "<span></span>"}
      ${newer ? `<a class="is-next" href="${eventUrl(newer)}"><span>Evento successivo →</span>${escapeHtml(newer.title)}</a>` : ""}
    </nav>`;
}

function initEventPage() {
  const container = byId("event");
  if (!container) return;

  const id = document.body.dataset.event || new URLSearchParams(location.search).get("e");
  const event = EVENT_LIST.find((e) => e.id === id);

  if (!event) {
    container.innerHTML = `
      <p class="empty-note">Evento non trovato.
      <a href="${pageUrl("archivio.html")}">Vai all’archivio</a></p>`;
    return;
  }

  const album = event.album ? prepareAlbums().find((a) => a.id === event.album.id) : null;
  container.innerHTML = eventView(event, album);
  document.title = `${event.title} · ${SITE.name}`;

  enablePosters(container);
  enableImageStates(container);
  enableShareBox(container, event);

  container.addEventListener("click", (e) => {
    const button = e.target.closest(".zoom");
    if (button && album) openLightbox(album.photos, Number(button.dataset.index));
  });
}


/* ---------- Condividi ----------
   Link per WhatsApp e Facebook (anteprima con locandina e titolo, grazie
   alle pagine create durante la pubblicazione) e testo pronto per
   Instagram, dove i link nei post non funzionano. */

/** Quanto può essere lungo il racconto nel testo per i social. */
const SOCIAL_TEXT_LENGTH = 1500;

/** Testo pronto da incollare in un post. */
function socialText(event) {
  const date = formatFullDate(event.date);
  const when = [date.charAt(0).toUpperCase() + date.slice(1), timeText(event)].filter(Boolean).join(", ");

  // Il racconto intero se non è troppo lungo, altrimenti i primi paragrafi
  let story = "";
  for (const paragraph of event.paragraphs.map(plainText)) {
    if (story && story.length + paragraph.length > SOCIAL_TEXT_LENGTH) break;
    story += (story ? "\n\n" : "") + paragraph;
  }
  if (!story && event.program) story = event.program;

  const lines = [
    event.title,
    `📅 ${when}`,
    event.place && `📍 ${event.place}`,
    story && `\n${story}`,
    `\n${isPastEvent(event) ? "Foto e racconto" : "Tutte le informazioni"} sul nostro sito: ${eventShareUrl(event)}`,
    SITE.hashtags && `\n${SITE.hashtags}`,
  ];
  return lines.filter(Boolean).join("\n");
}

function shareBox(event) {
  const url = eventShareUrl(event);
  const shareText = `${event.title}\n${url}`;
  const poster = event.poster && !isPdf(event.poster) ? siteUrl(event.poster) : "";

  return `
    <section class="share" aria-labelledby="share-title">
      <h2 id="share-title">Condividi</h2>
      <div class="share-group">
        <p>Invia il link: nell’anteprima compaiono ${event.image ? (poster ? "la locandina" : "una foto") + " e il titolo" : "il titolo"}.</p>
        <div class="share-buttons">
          <button class="btn" type="button" data-share hidden>Condividi…</button>
          <a class="btn btn-outline" href="https://wa.me/?text=${encodeURIComponent(shareText)}" target="_blank" rel="noopener">WhatsApp</a>
          <a class="btn btn-outline" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" target="_blank" rel="noopener">Facebook</a>
          <button class="btn btn-outline" type="button" data-copy="link">Copia il link</button>
        </div>
      </div>
      <div class="share-group">
        <p>Per Instagram e per i post: testo già pronto${poster ? " e locandina da scaricare" : ""}.</p>
        <textarea class="share-text" rows="7" readonly aria-label="Testo per i social">${escapeHtml(socialText(event))}</textarea>
        <div class="share-buttons">
          <button class="btn btn-outline" type="button" data-copy="text">Copia il testo</button>
          ${poster ? `<a class="btn btn-outline" href="${escapeHtml(poster)}" download>Scarica la locandina</a>` : ""}
        </div>
      </div>
      <p class="share-status" role="status"></p>
    </section>`;
}

/** Copia negli appunti, anche dove navigator.clipboard non c'è (file://). */
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.cssText = "position:fixed;opacity:0";
    document.body.append(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

function enableShareBox(container, event) {
  const box = container.querySelector(".share");
  if (!box) return;
  const status = box.querySelector(".share-status");
  const url = eventShareUrl(event);

  // Sul telefono: il menu di condivisione del sistema (WhatsApp, Instagram, …)
  const shareButton = box.querySelector("[data-share]");
  if (navigator.share) {
    shareButton.hidden = false;
    shareButton.addEventListener("click", () => {
      navigator.share({ title: event.title, url }).catch(() => {});
    });
  }

  box.addEventListener("click", async (e) => {
    const button = e.target.closest("[data-copy]");
    if (!button) return;
    const what = button.dataset.copy;
    const ok = await copyText(what === "link" ? url : socialText(event));
    status.textContent = ok
      ? (what === "link" ? "Link copiato." : "Testo copiato: ora puoi incollarlo nel post.")
      : "Non è stato possibile copiare: seleziona il testo e copialo a mano.";
  });
}


/* ---------- Visualizzatore foto (a tutto schermo) ---------- */

let lightbox = null;

/** Apre il visualizzatore sulla foto "index" dell'elenco "photos". */
function openLightbox(photos, index) {
  lightbox ??= createLightbox();
  lightbox.photos = photos;
  lightbox.show(index);
  lightbox.dialog.showModal();
}

function createLightbox() {
  const dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.innerHTML = `
    <button class="lightbox-close" type="button" aria-label="Chiudi">×</button>
    <img alt="">
    <p class="lightbox-caption"></p>
    <button class="lightbox-prev" type="button" aria-label="Foto precedente">‹</button>
    <button class="lightbox-next" type="button" aria-label="Foto successiva">›</button>`;
  document.body.append(dialog);

  const image = dialog.querySelector("img");
  const caption = dialog.querySelector(".lightbox-caption");
  const prev = dialog.querySelector(".lightbox-prev");
  const next = dialog.querySelector(".lightbox-next");

  const box = {
    dialog,
    photos: [],
    current: 0,
    show(index) {
      const total = box.photos.length;
      box.current = (index + total) % total;
      const photo = box.photos[box.current];
      dialog.classList.remove("is-missing");
      image.src = photo.src;
      image.alt = photo.caption;
      caption.textContent = photo.caption || `${box.current + 1} / ${total}`;
      prev.hidden = next.hidden = total < 2;

      // Scarica in anticipo la foto precedente e la successiva,
      // così con le frecce compaiono subito
      if (total > 1) {
        new Image().src = box.photos[(box.current + 1) % total].src;
        new Image().src = box.photos[(box.current - 1 + total) % total].src;
      }
    },
  };

  // Foto non trovata: al posto dell'icona rotta compare una scritta
  image.addEventListener("error", () => dialog.classList.add("is-missing"));

  dialog.querySelector(".lightbox-close").addEventListener("click", () => dialog.close());
  prev.addEventListener("click", () => box.show(box.current - 1));
  next.addEventListener("click", () => box.show(box.current + 1));

  // Clic sullo sfondo scuro: chiude
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") box.show(box.current - 1);
    if (event.key === "ArrowRight") box.show(box.current + 1);
  });

  return box;
}


/* ---------- Attività ---------- */

function initActivities() {
  const list = byId("activities");
  if (!list) return;

  list.innerHTML = ACTIVITIES.map((activity) => {
    const media = activity.image
      ? `<img src="${escapeHtml(siteUrl(activity.image))}" alt="" loading="lazy">`
      : PHOTO_PLACEHOLDER;
    const details = (activity.details ?? []).map((line) => `<li>${escapeHtml(line)}</li>`).join("");

    // Attività che è anche un gruppo (es. l'ensemble jazz): link alle sue pagine
    const group = GROUPS.some((g) => g.id === activity.group) ? activity.group : "";
    const groupLinks = group ? `
      <p class="activity-links">${[
        ["concerti.html", "Concerti"],
        ["componenti.html", "Componenti"],
        ["galleria.html", "Foto"],
        ["storia.html", "Storia"],
      ].map(([page, label]) => `<a class="text-link" href="${groupPageUrl(page, group)}">${label}</a>`).join("")}</p>` : "";

    return `
      <article class="activity">
        <div class="activity-media">${media}</div>
        <div class="activity-body">
          <h2>${escapeHtml(activity.title)}</h2>
          <p>${escapeHtml(activity.description)}</p>
          ${details ? `<ul class="activity-details">${details}</ul>` : ""}
          ${groupLinks}
        </div>
      </article>`;
  }).join("");
}


/* ---------- Foto in alto nella pagina iniziale ----------
   Se photos/orchestra.jpg non c'è, resta lo sfondo colorato. */

function initHero() {
  const image = document.querySelector(".hero-image");
  if (!image) return;

  if (image.complete && image.naturalWidth === 0) image.remove();
  else image.addEventListener("error", () => image.remove());
}


/* ---------- Nome ed email dentro il testo delle pagine ---------- */

function initSiteInfo() {
  document.querySelectorAll(".site-name").forEach((el) => {
    el.textContent = SITE.name;
  });
  document.querySelectorAll(".site-email").forEach((link) => {
    link.href = `mailto:${SITE.email}`;
    link.textContent = SITE.email;
  });
  document.querySelectorAll(".site-fiscal-code").forEach((el) => {
    el.textContent = SITE.fiscalCode;
  });
}


/* ---------- Sostienici e social (pagina iniziale) ---------- */

const SOCIAL_ICONS = {
  facebook: `
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path fill="currentColor" d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4A21 21 0 0 0 14.3 4c-2.3 0-3.8 1.4-3.8 3.9v2.6H8v3h2.5V21z"/>
    </svg>`,
  instagram: `
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="3" y="3" width="18" height="18" rx="5"/>
      <circle cx="12" cy="12" r="4"/>
      <circle cx="17.3" cy="6.7" r=".6" fill="currentColor"/>
    </svg>`,
};

function initSupportAndSocial() {
  // Pulsanti dei social: solo quelli con un indirizzo in SITE
  const links = byId("social-links");
  if (links) {
    const networks = [["facebook", "Facebook"], ["instagram", "Instagram"]]
      .filter(([key]) => SITE[key]);
    links.innerHTML = networks.map(([key, label]) => `
      <a class="social-link is-${key}" href="${escapeHtml(SITE[key])}" target="_blank" rel="noopener">
        ${SOCIAL_ICONS[key]}<span>${label}</span>
      </a>`).join("");
    // Nessun social indicato: il riquadro non compare
    byId("social-card")?.toggleAttribute("hidden", networks.length === 0);
  }

  // "Copia" accanto al codice fiscale
  document.querySelectorAll("[data-copy-fiscal-code]").forEach((button) => {
    button.addEventListener("click", async () => {
      const ok = await copyText(SITE.fiscalCode);
      button.textContent = ok ? "Copiato" : "Copia";
      setTimeout(() => { button.textContent = "Copia"; }, 2000);
    });
  });
}


/* ---------- Modulo contatti (Web3Forms) ---------- */

function initContactForm() {
  const form = byId("contact-form");
  if (!form) return;

  const status = byId("form-status");
  const submitButton = form.querySelector("button[type=submit]");
  const keyField = form.querySelector("[name=access_key]");
  const isConfigured = !SITE.web3formsKey.startsWith("INSERISCI");

  keyField.value = SITE.web3formsKey;

  function setStatus(message, type = "") {
    status.textContent = message;
    status.dataset.type = type;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!isConfigured) {
      setStatus(`Il modulo non è ancora attivo. Scrivici a ${SITE.email}.`, "error");
      return;
    }

    submitButton.disabled = true;
    setStatus("Invio in corso…");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const result = await response.json();

      if (result.success) {
        setStatus("Messaggio inviato. Ti risponderemo presto.", "success");
        form.reset();
        keyField.value = SITE.web3formsKey; // reset() svuota anche il campo nascosto
      } else {
        setStatus(`Invio non riuscito. Riprova oppure scrivi a ${SITE.email}.`, "error");
      }
    } catch {
      setStatus("Connessione assente. Riprova tra poco.", "error");
    } finally {
      submitButton.disabled = false;
    }
  });
}

/* ---------- Comparsa graduale degli elementi durante lo scroll ---------- */

function initRevealOnScroll() {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15 });

  document
    .querySelectorAll(".concert, .event-card, .tappa, .section-card, .contacts .card, .activity, .reveal-me")
    .forEach((el) => {
      el.classList.add("reveal");
      observer.observe(el);
    });
}


/* ---------- Menu su schermi piccoli ---------- */

function initMobileMenu() {
  const header = document.querySelector(".site-header");
  const button = document.querySelector(".menu-button");
  if (!header || !button) return;

  function setOpen(open) {
    header.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", String(open));
    button.textContent = open ? "Chiudi" : "Menu";
  }

  button.addEventListener("click", () => setOpen(!header.classList.contains("is-open")));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
  // Se lo schermo si allarga, il menu torna normale
  matchMedia("(min-width: 64.01rem)").addEventListener("change", (event) => {
    if (event.matches) setOpen(false);
  });
}


/* ---------- Avvio ---------- */

initHeader();
initFooter();
initGroupSwitch();
initHero();
initSiteInfo();
initConcerts();
initArchive();
initEventPage();
initPlayers();
initConductors();
initPersonPage();
initGallery();
initActivities();
initSupportAndSocial();
initContactForm();
initRevealOnScroll();
initMobileMenu();
