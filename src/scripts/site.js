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

/* Indirizzi corti: lo script di pubblicazione copia ogni pagina di
   src/pages/ in una cartella con il suo nome (concerti/index.html) e le
   elenca in PAGINE_CORTE (in elenco-foto.js). Allora i link portano a
   sito.it/concerti/ invece di sito.it/src/pages/concerti.html, e il nome
   del sito a sito.it/ invece di sito.it/index.html.
   Aprendo il sito dal computer (file://) restano gli indirizzi lunghi. */
const SHORT_PAGES = location.protocol !== "file:" && typeof PAGINE_CORTE !== "undefined"
  ? new Set(PAGINE_CORTE)
  : new Set();
const PAGES_PATH = new URL("src/pages/", SITE_ROOT).pathname;

/** Indirizzo di una pagina del sito → il suo indirizzo corto, se c'è
    (con gli eventuali ?… e #… di prima). Gli altri indirizzi restano uguali. */
function shortUrl(href) {
  const url = new URL(href, SITE_ROOT);
  if (url.origin !== SITE_ROOT.origin || !SHORT_PAGES.size) return url.href;
  // "concerti.html" → "concerti", "en/concerti.html" → "en/concerti",
  // "en/index.html" (pagina iniziale inglese) → "en"
  const page = url.pathname.startsWith(PAGES_PATH) && url.pathname.slice(PAGES_PATH.length).match(/^((?:en\/)?[^/]+)\.html$/);
  const name = page && page[1].replace(/^en\/index$/, "en");
  if (name && SHORT_PAGES.has(name)) url.pathname = `${SITE_ROOT.pathname}${name}/`;
  else if (url.pathname === `${SITE_ROOT.pathname}index.html`) url.pathname = SITE_ROOT.pathname;
  return url.href;
}

/** Percorso di data.js (es. "photos/Galleria/001.jpg") → indirizzo completo. */
const siteUrl = (path) => shortUrl(new URL(path, SITE_ROOT).href);

/* Miniature: la versione leggera di una foto (vedi miniPath in shared.js),
   se c'è. MINIATURE è in elenco-foto.js, creato a ogni pubblicazione:
   elenca le foto che non hanno ancora la miniatura. Se manca, o se la
   cartella miniature/ non c'è, si usano sempre gli originali. */
const MINI_MISSING = typeof MINIATURE !== "undefined" && MINIATURE
  ? new Set(MINIATURE.mancanti)
  : null;

/** Percorso di data.js → indirizzo della sua miniatura, oppure della foto
    stessa se non ha la miniatura. */
function miniUrl(path) {
  const mini = MINI_MISSING && !MINI_MISSING.has(cleanPath(path)) ? miniPath(path) : "";
  return siteUrl(mini || path);
}

/* ---------- Lingua della pagina ----------
   LANG ("it" o "en") viene da shared.js: le pagine inglesi stanno in
   src/pages/en/ e hanno <html lang="en">. In quelle pagine i link
   portano alle altre pagine inglesi. */

/**
 * Percorso di una pagina nella lingua di questa pagina:
 *   "src/pages/concerti.html" → "src/pages/en/concerti.html"
 *   "index.html" → "src/pages/en/index.html" (pagina iniziale inglese)
 * Gli altri percorsi (foto, PDF…) restano uguali.
 */
function localPath(path) {
  if (LANG !== "en") return path;
  const clean = String(path).replace(/^\.\//, "");
  if (/^(index\.html)?([?#].*)?$/.test(clean)) return clean.replace(/^(index\.html)?/, "src/pages/en/index.html");
  return clean.replace(/^src\/pages\/(?!en\/)([^/?#]+\.html)/, "src/pages/en/$1");
}

/** Indirizzo di una pagina del sito (es. "contatti.html"), nella lingua di questa pagina. */
const pageUrl = (name) => siteUrl(localPath(`src/pages/${name}`));

/** Pagina iniziale, nella lingua di questa pagina. */
const homeUrl = () => siteUrl(localPath("index.html"));

/** La stessa pagina nell'altra lingua (con gli stessi ?… e #…):
    concerti/ ↔ en/concerti/, eventi/x/ ↔ en/eventi/x/,
    src/pages/storia.html ↔ src/pages/en/storia.html, index.html ↔ src/pages/en/index.html */
function otherLanguageUrl() {
  const url = new URL(location.href);
  const root = SITE_ROOT.pathname;
  if (!url.pathname.startsWith(root)) return homeUrl();
  let rest = url.pathname.slice(root.length);
  if (LANG === "en") {
    rest = rest === "src/pages/en/index.html" ? (SHORT_PAGES.size ? "" : "index.html")
      : rest.startsWith("src/pages/en/") ? rest.replace("src/pages/en/", "src/pages/")
      : rest.replace(/^en(\/|$)/, "");
  } else if (rest === "" || rest === "index.html") {
    rest = SHORT_PAGES.has("en") ? "en/" : "src/pages/en/index.html";
  } else if (rest.startsWith("src/pages/")) {
    rest = rest.replace("src/pages/", "src/pages/en/");
  } else {
    rest = `en/${rest}`;
  }
  url.pathname = root + rest;
  return url.href;
}

/**
 * Le scritte del sito nella lingua della pagina. Nelle pagine inglesi la
 * traduzione si prende da TESTI (src/scripts/testi.js); se manca, resta
 * l'italiano. {n}, {nome}… si sostituiscono con i valori:
 *   t("Tra {n} giorni", { n: 3 }) → "Tra 3 giorni" / "In 3 days"
 */
function t(text, values = {}) {
  const translated = LANG === "en" && typeof TESTI !== "undefined" && TESTI[text] ? TESTI[text] : text;
  return translated.replace(/\{(\w+)\}/g, (match, key) => (key in values ? values[key] : match));
}

/** Rende sicuro un testo prima di inserirlo nell'HTML. */
function escapeHtml(value) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value ?? "").replace(/[&<>"']/g, (char) => entities[char]);
}

const byId = (id) => document.getElementById(id);

/** Mesi abbreviati del riquadro con la data. */
const MONTHS = LANG === "en"
  ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
  : ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
const weekdayFormat = new Intl.DateTimeFormat(DATE_LOCALE, { weekday: "long" });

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
  if (days === 0) return t("Oggi");
  if (days === 1) return t("Domani");
  return t("Tra {n} giorni", { n: days });
}

/** Etichetta di un evento in programma: "Tra N giorni", "In corso" (evento
    su più giorni già iniziato), "Questo mese" (evento con solo il mese).
    "" se non serve. */
function eventBadgeText(event) {
  const today = todayISO();
  if (event.date.length < 10) {
    if (event.date !== today.slice(0, event.date.length)) return "";
    return event.date.length === 7 ? t("Questo mese") : t("Quest’anno");
  }
  if (event.date < today && today <= eventEnd(event)) return t("In corso");
  return countdownLabel(event.date);
}

const eventBadge = (event) => {
  const text = eventBadgeText(event);
  return text ? `<span class="badge">${text}</span>` : "";
};

/** La data dell'evento con la maiuscola: "Martedì 8 dicembre 2026", "Maggio 2014". */
function eventWhenText(event, separator) {
  const date = eventDateText(event, { weekday: true });
  return [date.charAt(0).toUpperCase() + date.slice(1), timeText(event)].filter(Boolean).join(separator);
}


/* ---------- Intestazione con menu e piè di pagina ----------
   Sono uguali in tutte le pagine: vengono costruiti qui a partire da
   SITE e MENU (in data.js), così si modificano in un solo punto. */

/* svg di una nota musicale */
const NOTE_PATH = "M9 17.5a3 3 0 1 1-2-2.83V5l12-2v11.5a3 3 0 1 1-2-2.83V6.36L9 7.7z";

/** Toglie "index.html" finale, così "/" e "/index.html" coincidono. */
const normalizePath = (path) => path.replace(/index\.html$/, "");

/** Vale anche se la pagina è aperta con il vecchio indirizzo lungo. */
function isCurrentPage(url) {
  const path = (href) => normalizePath(new URL(shortUrl(href)).pathname);
  return path(url.href) === path(location.href);
}

/** Link scritti direttamente nelle pagine HTML → indirizzi corti. */
function initShortLinks() {
  if (!SHORT_PAGES.size) return;
  for (const link of document.querySelectorAll("a[href]")) {
    const short = shortUrl(link.href);
    if (short !== link.href) link.href = short;
  }
}

function initHeader() {
  const header = document.querySelector(".site-header");
  if (!header) return;

  const items = MENU.map(localized).map((item, i) => {
    const url = new URL(siteUrl(localPath(item.href)));
    const current = isCurrentPage(url) ? ' aria-current="page"' : "";
    return `<li><a href="${url.href}" data-menu="${i}"${current}>${escapeHtml(item.label)}</a></li>`;
  }).join("");

  // Tasto della lingua: porta alla stessa pagina nell'altra lingua
  const other = LANG === "en"
    ? { code: "it", label: "IT", name: "Versione italiana" }
    : { code: "en", label: "EN", name: "English version" };
  const languageLink = `
    <a class="lang-switch" href="${escapeHtml(otherLanguageUrl())}" hreflang="${other.code}" lang="${other.code}"
      aria-label="${other.name}" title="${other.name}">${other.label}</a>`;

  header.innerHTML = `
    <div class="wrap">
      <a class="brand" href="${homeUrl()}">
        <svg class="brand-mark" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path fill="currentColor" d="${NOTE_PATH}"/>
        </svg>
        <span>${escapeHtml(SITE.name)}</span>
      </a>
      <div class="header-tools">
        ${languageLink}
        <button class="menu-button" type="button" aria-expanded="false" aria-controls="main-menu">${t("Menu")}</button>
      </div>
      <nav class="main-nav" aria-label="${t("Principale")}">
        <ul id="main-menu">${items}</ul>
      </nav>
    </div>`;
}

function initFooter() {
  const footer = document.querySelector(".site-footer");
  if (!footer) return;

  const privacyUrl = new URL(pageUrl("privacy.html"));
  const name = escapeHtml(SITE.name);
  const email = escapeHtml(SITE.email);

  footer.innerHTML = `
    ${supportersHtml()}
    <div class="wrap">
      <a class="brand" href="${homeUrl()}">${name}</a>
      <p><a href="mailto:${email}">${email}</a></p>
      <p>
        © ${new Date().getFullYear()} ${name}. ${t("Tutti i diritti riservati.")}
        · <a href="${privacyUrl.href}">${t("Informativa privacy")}</a>
      </p>
    </div>`;

  // Stemma non trovato: resta solo il nome, senza l'icona rotta
  footer.querySelectorAll(".supporter img").forEach((img) =>
    img.addEventListener("error", () => img.remove(), { once: true }));
}

/** Sostenitori (SUPPORTERS in data.js): stemmi e ringraziamenti. */
function supportersHtml() {
  if (typeof SUPPORTERS === "undefined") return "";
  const supporters = localized(SUPPORTERS);   // title_en, thanks_en
  const list = (supporters.list ?? []).map(localized);
  const thanks = textBlocks(supporters.thanks);
  if (!list.length && !thanks.length) return "";

  const items = list.map((supporter) => {
    const name = escapeHtml(supporter.name);
    const logo = supporter.logo
      ? `<img src="${escapeHtml(siteUrl(supporter.logo))}" alt="" loading="lazy" decoding="async">`
      : "";
    const content = `${logo}<span>${name}</span>`;
    const inner = supporter.url
      ? `<a href="${escapeHtml(supporter.url)}" target="_blank" rel="noopener">${content}</a>`
      : content;
    return `<li class="supporter">${inner}</li>`;
  }).join("");

  const title = supporters.title
    ? `<h2 class="supporters-title">${escapeHtml(supporters.title)}</h2>`
    : "";

  return `
    <section class="supporters" aria-label="${escapeHtml(supporters.title || t("Sostenitori"))}">
      <div class="wrap">
        ${title}
        ${items ? `<ul class="supporters-list">${items}</ul>` : ""}
        ${thanks.length ? `<div class="supporters-thanks">${blocksHtml(thanks, { heading: "h3" })}</div>` : ""}
      </div>
    </section>`;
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

/** Gruppi di un evento, di un album o di una persona, nell'ordine di
    GROUPS: se non sono indicati, il principale. */
function groupsOf(item) {
  const ids = groupList(item.group);
  if (!ids.length) return [MAIN_GROUP];
  const order = (id) => { const i = GROUPS.findIndex((group) => group.id === id); return i < 0 ? GROUPS.length : i; };
  return ids.sort((a, b) => order(a) - order(b));
}

/** Il primo gruppo (per i link "← Componenti" e simili). */
const groupOf = (item) => groupsOf(item)[0];
const groupName = (id) => localized(GROUPS.find((group) => group.id === id))?.name ?? id;

/** Gruppo scelto nel selettore. null: la pagina non ha il selettore e mostra tutto. */
let activeGroup = null;
const groupRenderers = [];

/** Il gruppo scelto, oppure null se si vedono tutti. */
const selectedGroup = () => (activeGroup === ALL ? null : activeGroup);

/** L'elemento compare se il gruppo scelto è uno dei suoi (un concerto
    di orchestra ed ensemble jazz compare per entrambi). */
const inActiveGroup = (item) => !selectedGroup() || groupsOf(item).includes(selectedGroup());

/** Nomi dei gruppi per le etichette: nessuno se è solo il principale.
    ["orchestra", "jazz"] → ["Orchestra", "Ensemble jazz"] */
function groupLabels(item) {
  const ids = groupsOf(item);
  return ids.length === 1 && ids[0] === MAIN_GROUP ? [MAIN_GROUP].map(groupName) : ids.map(groupName);
}

/** "Ensemble jazz", "Orchestra ed Ensemble jazz", "Orchestra, Coro e Ensemble jazz" */
function groupLabel(item) {
  const names = groupLabels(item);
  if (names.length < 2) return names[0] ?? "";
  const last = names.at(-1);
  const and = LANG === "en" ? "and" : /^e/i.test(last) ? "ed" : "e";
  return `${names.slice(0, -1).join(", ")} ${and} ${last}`;
}

/** Vero se il gruppo ha il suo pulsante nella pagina (vedi "hide" in GROUPS):
    groupShownOn("classico", "concerti.html") → false */
const groupShownOn = (id, page) =>
  !(GROUPS.find((group) => group.id === id)?.hide ?? []).includes(page.replace(/\.html$/, ""));

/** Nome della pagina aperta ("concerti.html"), anche con l'indirizzo corto. */
const currentPageName = () => ["concerti", "archivio", "componenti", "galleria", "storia"]
  .map((name) => `${name}.html`)
  .find((page) => isCurrentPage(new URL(pageUrl(page)))) ?? "";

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

  // I gruppi con questa pagina in "hide" (vedi GROUPS in data.js) non hanno il pulsante
  const page = currentPageName();
  const groups = GROUPS.filter((group) => groupShownOn(group.id, page)).map(localized);

  if (groups.length < 2) {
    box.remove();
    activeGroup = MAIN_GROUP;
    showGroupBlocks();
    return;
  }

  const withAll = box.hasAttribute("data-all");
  const options = [...(withAll ? [{ id: ALL, name: t("Tutti") }] : []), ...groups];
  const pageDefault = withAll ? ALL : MAIN_GROUP;
  const isValid = (id) => options.some((option) => option.id === id);

  // Prima l'indirizzo (link condiviso), poi l'ultima scelta fatta
  const fromUrl = new URLSearchParams(location.search).get(GROUP_PARAM);
  const stored = readStoredGroup();
  activeGroup = [fromUrl, stored].find(isValid) ?? pageDefault;
  if (fromUrl === activeGroup) storeGroup(activeGroup);

  box.className = "group-switch";
  box.setAttribute("role", "group");
  box.setAttribute("aria-label", t("Scegli il gruppo"));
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


/* ---------- Tipi: concerti, festival, trasferte, … ----------
   Nelle pagine con <div id="type-switch"> (Archivio e Galleria) compare,
   sotto quello dei gruppi, un selettore con i tipi scritti in "type"
   negli eventi: "Concerti" (gli eventi senza "type"), "Festival",
   "Trasferte"… Compaiono solo i tipi che ci sono davvero nel gruppo
   scelto. Gli album prendono il tipo dei loro eventi (più quello scritto
   nel loro "type"); gli album senza eventi né "type" sono "Altro".
   La scelta si vede nell'indirizzo (es. archivio.html?tipo=festival). */

const TYPE_PARAM = "tipo";
const CONCERT_TYPE = "concerto";
const OTHER_TYPE = "altro";

/** "Festival" → "festival"; nessun tipo (o "Concerto") → "concerto". */
function typeKey(type) {
  const key = slugify(type);
  return !key || key === "concerti" ? CONCERT_TYPE : key;
}

/** Tipi di un evento o di un album (gli album hanno "types", vedi prepareAlbums). */
const typesOf = (item) => item.types ?? [typeKey(item.type)];

/** Il tipo come è scritto in data.js (la prima volta che compare).
    Nelle pagine inglesi quello scritto in "type_en", se c'è. */
const TYPE_TEXT = new Map();
const ENGLISH_TYPES = new Set();   // tipi con il nome inglese ("type_en")
[...EVENTS, ...GALLERY].forEach((item) => {
  const text = String(item.type ?? "").trim();
  const english = String(item.type_en ?? "").trim();
  if (LANG === "en" && text && english && !ENGLISH_TYPES.has(typeKey(text))) {
    TYPE_TEXT.set(typeKey(text), english);
    ENGLISH_TYPES.add(typeKey(text));
  }
});
[...EVENTS, ...GALLERY].forEach((item) => {
  const text = String(item.type ?? "").trim();
  if (text && !TYPE_TEXT.has(typeKey(text))) TYPE_TEXT.set(typeKey(text), text);
});

/** Il tipo di un evento come si legge nella pagina ("Trasferta", "Trip"). */
const typeText = (item) => (item.type ? TYPE_TEXT.get(typeKey(item.type)) ?? item.type : "");

/** Plurale per i pulsanti: "Trasferta" → "Trasferte", "Laboratorio" →
    "Laboratori", "Festival" resta "Festival". I tipi di più parole
    restano come sono scritti. */
function pluralType(text, english = false) {
  if (/\s/.test(text)) return text;
  // Inglese: "Trip" → "Trips", "Festival" → "Festivals", "Activity" → "Activities"
  if (english) return text.replace(/([^aeiou])y$/i, "$1ie").replace(/(s|x|z|ch|sh)$/i, "$1e") + "s";
  const endings = { io: "i", ca: "che", ga: "ghe", a: "e", o: "i", e: "i" };
  return text.replace(/(io|ca|ga|a|o|e)$/i, (end) => endings[end.toLowerCase()]);
}

function typeButtonName(key) {
  if (key === CONCERT_TYPE) return t("Concerti");
  if (key === OTHER_TYPE) return t("Altro");
  // Nelle pagine inglesi il plurale inglese, ma solo per i tipi con "type_en"
  return pluralType(TYPE_TEXT.get(key) ?? key, ENGLISH_TYPES.has(key));
}

/** Etichette dei tipi di un elemento ("Festival"), senza concerti e "altro". */
const typeLabels = (item) => typesOf(item)
  .filter((key) => key !== CONCERT_TYPE && key !== OTHER_TYPE)
  .map((key) => TYPE_TEXT.get(key) ?? key);

/**
 * Selettore del tipo nel <div id="type-switch">. rerender viene chiamata
 * quando si sceglie un tipo. filter(items) disegna i pulsanti per i tipi
 * presenti in items e restituisce solo quelli del tipo scelto.
 */
function typeSwitch(rerender) {
  const box = byId("type-switch");
  let active = new URLSearchParams(location.search).get(TYPE_PARAM) || ALL;
  if (!box) return { filter: (items) => items, current: () => ALL };

  const allLabel = box.dataset.allLabel || t("Tutti");
  box.className = "group-switch type-switch";
  box.setAttribute("role", "group");
  box.setAttribute("aria-label", t("Scegli il tipo"));

  const setActive = (key) => {
    active = key;
    const url = new URL(location.href);
    if (key === ALL) url.searchParams.delete(TYPE_PARAM);
    else url.searchParams.set(TYPE_PARAM, key);
    history.replaceState(history.state, "", url);
  };

  box.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button || button.dataset.typeId === active) return;
    setActive(button.dataset.typeId);
    rerender();
  });

  return {
    filter(items) {
      // Concerti per primi, "Altro" in fondo, gli altri in ordine alfabetico
      const rank = (key) => (key === CONCERT_TYPE ? 0 : key === OTHER_TYPE ? 2 : 1);
      const keys = [...new Set(items.flatMap(typesOf))].sort((a, b) =>
        rank(a) - rank(b) || typeButtonName(a).localeCompare(typeButtonName(b), "it"));

      // Tipo che nel gruppo scelto non c'è (o un solo tipo): si vede tutto
      if (active !== ALL && (!keys.includes(active) || keys.length < 2)) setActive(ALL);

      box.hidden = keys.length < 2;
      box.innerHTML = [[ALL, allLabel], ...keys.map((key) => [key, typeButtonName(key)])]
        .map(([key, name]) => `
          <button type="button" data-type-id="${escapeHtml(key)}" aria-pressed="${key === active}">${escapeHtml(name)}</button>`)
        .join("");

      return active === ALL ? items : items.filter((item) => typesOf(item).includes(active));
    },
    /** Il tipo scelto (ALL se tutti), dopo l'ultimo filter(). */
    current: () => active,
  };
}


/* ---------- Anno e ricerca: Archivio e Galleria ----------
   Nelle pagine con <div id="list-filters">, sotto i selettori di gruppo
   e tipo, compaiono un menu con gli anni e una casella di ricerca.
   Gli anni sono solo quelli che ci sono davvero con il gruppo e il tipo
   scelti. La ricerca non distingue maiuscole e accenti ("citta" trova
   "Città") e trova gli elementi che contengono tutte le parole scritte,
   in qualsiasi ordine ("natale rivalta").
   Le scelte si vedono nell'indirizzo (es. archivio.html?anno=2019&cerca=natale). */

const YEAR_PARAM = "anno";
const SEARCH_PARAM = "cerca";

/** "Città d’Italia" → "citta d'italia": per confrontare senza accenti né maiuscole. */
const searchNormalize = (text) => String(text ?? "")
  .normalize("NFD").replace(/\p{Diacritic}/gu, "")
  .replace(/[’‘`]/g, "'")
  .toLowerCase();

/** Le parole cercate, già normalizzate. */
const searchWords = (query) => searchNormalize(query).split(/\s+/).filter(Boolean);

/** Vero se il testo contiene tutte le parole (nessuna parola: sempre vero). */
const matchesSearch = (text, words) => {
  const haystack = searchNormalize(text);
  return words.every((word) => haystack.includes(word));
};

/** Anno scritto bene ("2019") oppure null. */
const validYear = (value) => (/^\d{4}$/.test(value ?? "") ? value : null);

/**
 * Menu degli anni e casella di ricerca nel <div id="list-filters">.
 * rerender viene chiamata a ogni cambiamento. Le funzioni yearsOf(item)
 * (gli anni dell'elemento, es. ["2019"]) e textOf(item) (il testo in cui
 * cercare) dicono come leggere gli elementi della pagina.
 * filter(items) aggiorna il menu degli anni con quelli presenti in items
 * e restituisce solo gli elementi dell'anno scelto che contengono le parole cercate.
 */
function listFilters(rerender, { yearsOf, textOf }) {
  const box = byId("list-filters");
  const params = new URLSearchParams(location.search);
  let year = validYear(params.get(YEAR_PARAM)) ?? ALL;
  let query = params.get(SEARCH_PARAM) ?? "";
  const none = { filter: (items) => items, active: () => false, reset() {}, describe: () => "", state: () => ({ year: null, query: "" }) };
  if (!box) return none;

  const placeholder = box.dataset.placeholder || t("Cerca…");
  const uid = box.id;
  box.className = "list-filters";
  box.innerHTML = `
    <div class="list-filter list-filter-search">
      <label class="visually-hidden" for="${uid}-cerca">${t("Cerca")}</label>
      <svg class="list-filter-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/>
        <path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </svg>
      <input id="${uid}-cerca" type="search" placeholder="${escapeHtml(placeholder)}" autocomplete="off" enterkeyhint="search">
    </div>
    <div class="list-filter list-filter-year">
      <label class="visually-hidden" for="${uid}-anno">${t("Anno")}</label>
      <select id="${uid}-anno"></select>
    </div>
    <p class="list-filter-count" aria-live="polite"></p>`;

  const input = box.querySelector("input");
  const select = box.querySelector("select");
  const count = box.querySelector(".list-filter-count");
  input.value = query;
  let shownYears = "";

  const updateUrl = () => {
    const url = new URL(location.href);
    if (year === ALL) url.searchParams.delete(YEAR_PARAM);
    else url.searchParams.set(YEAR_PARAM, year);
    if (query.trim()) url.searchParams.set(SEARCH_PARAM, query.trim());
    else url.searchParams.delete(SEARCH_PARAM);
    history.replaceState(history.state, "", url);
  };

  input.addEventListener("input", () => {
    query = input.value;
    updateUrl();
    rerender();
  });
  // Invio sul telefono: chiude la tastiera per vedere i risultati
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") input.blur();
  });
  select.addEventListener("change", () => {
    year = select.value;
    updateUrl();
    rerender();
  });

  const itemYears = (item) => (yearsOf(item) ?? []).map(String).filter(validYear);

  return {
    filter(items) {
      // Anni presenti, dal più recente
      const years = [...new Set(items.flatMap(itemYears))].sort((a, b) => b.localeCompare(a));
      if (year !== ALL && !years.includes(year)) { year = ALL; updateUrl(); }

      // Il menu si ridisegna solo se gli anni cambiano (così non si chiude mentre lo si usa)
      if (years.join() !== shownYears) {
        shownYears = years.join();
        select.innerHTML = [[ALL, t("Tutti gli anni")], ...years.map((y) => [y, y])]
          .map(([value, name]) => `<option value="${value}">${name}</option>`).join("");
      }
      select.value = year;
      box.querySelector(".list-filter-year").hidden = years.length < 2;

      const words = searchWords(query);
      const result = items.filter((item) =>
        (year === ALL || itemYears(item).includes(year)) && matchesSearch(textOf(item), words));

      const filtering = year !== ALL || words.length > 0;
      count.textContent = filtering ? (result.length === 1 ? t("1 risultato") : t("{n} risultati", { n: result.length })) : "";
      return result;
    },
    /** Vero se c'è un anno scelto o qualcosa nella ricerca. */
    active: () => year !== ALL || searchWords(query).length > 0,
    /** Toglie anno e ricerca. */
    reset() {
      year = ALL;
      query = "";
      input.value = "";
      updateUrl();
      rerender();
    },
    /** "per «natale» nel 2019", per il messaggio "Nessun risultato". */
    describe() {
      const parts = [];
      if (query.trim()) parts.push(t("per «{testo}»", { testo: escapeHtml(query.trim()) }));
      if (year !== ALL) parts.push(t("nel {anno}", { anno: year }));
      return parts.join(" ");
    },
    /** Anno (null se tutti) e testo cercato, per i link alle pagine degli eventi. */
    state: () => ({ year: year === ALL ? null : year, query: query.trim() }),
  };
}

/** Messaggio quando anno e ricerca non trovano niente, con il pulsante per azzerarli.
    message: "Nessun evento trovato" oppure "Nessun album trovato". */
function noResultsHtml(filters, message) {
  return `
    <div class="empty-note no-results">
      <p>${[t(message), filters.describe()].filter(Boolean).join(" ")}.</p>
      <button class="btn btn-outline" type="button" data-reset-filters>${t("Azzera la ricerca")}</button>
    </div>`;
}

/** Il pulsante "Azzera la ricerca" dentro container. */
function enableFiltersReset(container, filters) {
  container.addEventListener("click", (event) => {
    if (!event.target.closest("[data-reset-filters]")) return;
    filters.reset();
    byId("list-filters")?.querySelector("input")?.focus();
  });
}


/* ---------- Eventi: dati e indirizzi ---------- */

/** Gli album di data.js, con le foto trovate nelle cartelle (vedi shared.js).
    PHOTO_FILES è in elenco-foto.js, creato a ogni pubblicazione: se manca
    (sito aperto dal computer senza aver lanciato lo script) restano solo
    le foto scritte a mano in data.js. Gli album creati dai nomi delle foto
    che corrispondono a un evento prendono il titolo dell'evento. */
const ALBUM_LIST = withFolderPhotos(GALLERY, typeof PHOTO_FILES === "undefined" ? {} : PHOTO_FILES, EVENTS);

/** Gli eventi di data.js, ordinati per data e con il loro indirizzo (vedi shared.js). */
const EVENT_LIST = prepareEvents(EVENTS, ALBUM_LIST,
  (typeof PHOTO_FILES === "undefined" ? {} : PHOTO_FILES)[posterFolder()] ?? [],
  (typeof PHOTO_FILES === "undefined" ? {} : PHOTO_FILES)[programFolder()] ?? []);

EVENT_LIST.filter((e) => e.missingAlbum).forEach((e) =>
  console.warn(`Evento "${e.title}": l'album "${e.album}" non esiste in GALLERY`));

/** Evento finito: dopo l'ultimo giorno (per gli eventi con solo il mese,
    dopo la fine del mese). */
const isPastEvent = (event) => {
  const end = eventEnd(event);
  return end < todayISO().slice(0, end.length);
};

/** Pagina di un evento. Aprendo il sito direttamente dal computer (file://)
    le pagine in eventi/ non esistono, quindi si usa src/pages/evento.html. */
function eventUrl(event) {
  return location.protocol === "file:"
    ? pageUrl(`evento.html?e=${encodeURIComponent(event.id)}`)
    : siteUrl(`${LANG === "en" ? "en/" : ""}${eventPath(event)}`);
}

/** Indirizzo da condividere: quello del sito pubblicato, se è indicato in SITE.url. */
function eventShareUrl(event) {
  const base = SITE.url && !SITE.url.includes("example.") ? `${SITE.url.replace(/\/$/, "")}/` : SITE_ROOT;
  return new URL(`${LANG === "en" ? "en/" : ""}${eventPath(event)}`, base).href;
}

const albumUrl = (album) => `${pageUrl("galleria.html")}#${album.id}`;

/** "ore 21:00" oppure niente, se l'orario non c'è. */
const timeText = (event) => (event.time ? t("ore {ora}", { ora: event.time }) : "");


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
    ? `<a class="${className}" href="${escapeHtml(url)}" target="_blank" rel="noopener">${t("Come arrivare")}</a>`
    : "";
}

/** Volantino del concerto: miniatura cliccabile (immagine) oppure solo link (PDF). */
function concertPoster(concert) {
  if (!concert.poster) return { thumbnail: "", link: "" };

  const src = escapeHtml(siteUrl(concert.poster));
  const pdf = isPdf(concert.poster);
  const link = `<a class="text-link poster-link" href="${src}" download>${pdf ? t("Volantino (PDF)") : t("Scarica il volantino")}</a>`;
  if (pdf) return { thumbnail: "", link };

  const title = escapeHtml(concert.title);
  const mini = escapeHtml(miniUrl(concert.poster));
  const thumbnail = `
    <button class="concert-poster" type="button" data-src="${src}" data-mini="${mini}" data-title="${title}" aria-label="${t("Ingrandisci il volantino: {titolo}", { titolo: title })}">
      <img src="${mini}" alt="${t("Volantino: {titolo}", { titolo: title })}" loading="lazy">
    </button>`;
  return { thumbnail, link };
}

/** Link al programma in PDF, da scaricare (vedi programFile in data.js). */
function programLink(concert) {
  return concert.programFile
    ? `<a class="text-link program-link" href="${escapeHtml(siteUrl(concert.programFile))}" download>${t("Programma (PDF)")}</a>`
    : "";
}

/** Il riquadro con la data a sinistra della scheda: giorno, mese, anno.
    Su più giorni "14–16"; con solo il mese, niente giorno. */
function dateBlock(event) {
  const [year, month, day] = event.date.split("-").map(Number);
  const [endYear, endMonth, endDay] = eventEnd(event).split("-").map(Number);
  const multi = isMultiDay(event);
  const days = day ? (multi ? `${day}–${endDay}` : String(day)) : "";
  const months = month ? (multi && endMonth !== month ? `${MONTHS[month - 1]}–${MONTHS[endMonth - 1]}` : MONTHS[month - 1]) : "";
  const years = multi && endYear !== year ? `${year}–${String(endYear).slice(2)}` : String(year);
  const classes = ["concert-date", !day && "no-day", !month && "no-month", days.length > 3 && "is-range"]
    .filter(Boolean).join(" ");
  return `
      <time class="${classes}" datetime="${escapeHtml(event.date)}" aria-label="${escapeHtml(eventDateText(event))}">
        ${days ? `<span class="day">${days}</span>` : ""}
        ${months ? `<span class="month">${months}</span>` : ""}
        <span class="year">${years}</span>
      </time>`;
}

/** Il giorno della settimana sopra il titolo: "sabato", "da venerdì a domenica". */
function weekdayText(event) {
  if (event.date.length < 10) return "";
  const start = weekdayFormat.format(parseDate(event.date));
  return isMultiDay(event)
    ? t("da {inizio} a {fine}", { inizio: start, fine: weekdayFormat.format(parseDate(eventEnd(event))) })
    : start;
}

function concertCard(concert, { past = false, featured = false } = {}) {
  const poster = concertPoster(concert);
  const classes = [
    "concert",
    past && "is-past",
    featured && "is-featured",
    poster.thumbnail && "has-poster",
  ].filter(Boolean).join(" ");

  const badge = featured ? eventBadge(concert) : "";
  const mapButton = past ? "" : mapLink(concert, "btn btn-outline");
  const readLink = concert.paragraphs.length
    ? `<a class="text-link" href="${eventUrl(concert)}">${past ? t("Leggi il racconto") : t("Leggi di più")} →</a>`
    : "";
  const photosLink = concert.album?.photos?.length
    ? `<a class="text-link" href="${albumUrl(concert.album)}">${t("Foto ({n})", { n: concert.album.photos.length })}</a>`
    : "";
  const links = [mapButton, readLink, photosLink, programLink(concert), poster.link].join("");
  const meta = [weekdayText(concert), timeText(concert)].filter(Boolean).join(" · ");
  const type = [...groupLabels(concert), typeText(concert)].filter(Boolean)
    .map((label) => `<span class="tag">${escapeHtml(label)}</span>`).join("");

  return `
    <article class="${classes}">
      ${dateBlock(concert)}
      <div class="concert-body">
        <p class="concert-meta">${badge}${meta}${type}</p>
        <h3><a href="${eventUrl(concert)}">${escapeHtml(concert.title)}</a></h3>
        <p class="concert-place">${escapeHtml(concert.place)}</p>
        ${concert.program ? `<div class="concert-program">${blocksHtml(concert.program, { heading: "h4" })}</div>` : ""}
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
    openLightbox([{ src: button.dataset.src, mini: button.dataset.mini, caption: button.dataset.title }], 0);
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
      <p class="empty-note">${selectedGroup() ? t("Per ora nessun concerto in calendario.") : t("Il prossimo concerto verrà annunciato presto.")}
      <a href="${pageUrl("contatti.html")}">${t("Scrivici")}</a> ${t("per restare aggiornato.")}</p>`;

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

/* Dall'archivio alla pagina di un evento, l'indirizzo porta con sé le
   scelte fatte nell'archivio (es. eventi/…/?da=archivio&gruppo=jazz&tipo=festival).
   Così le frecce "Evento precedente / successivo" restano tra gli eventi
   passati dello stesso gruppo e tipo, e si fermano al primo e all'ultimo;
   "← Archivio eventi" riporta all'archivio con gli stessi filtri.
   Arrivando da altre pagine le frecce passano per tutti gli eventi. */
const FROM_PARAM = "da";
const FROM_ARCHIVE = "archivio";

/** Indirizzo con dei parametri in più (quelli vuoti si saltano). */
function withParams(href, params) {
  const url = new URL(href);
  for (const [key, value] of Object.entries(params)) if (value) url.searchParams.set(key, value);
  return url.href;
}

const archiveParams = ({ group, type, year, query }) =>
  ({ [FROM_PARAM]: FROM_ARCHIVE, [GROUP_PARAM]: group, [TYPE_PARAM]: type, [YEAR_PARAM]: year, [SEARCH_PARAM]: query });

/** Le scelte dell'archivio scritte nell'indirizzo di questa pagina, oppure null. */
function archiveContext() {
  const params = new URLSearchParams(location.search);
  if (params.get(FROM_PARAM) !== FROM_ARCHIVE) return null;
  const group = params.get(GROUP_PARAM);
  const type = params.get(TYPE_PARAM);
  return {
    group: GROUPS.some((g) => g.id === group) ? group : null,
    type: type && type !== ALL ? type : null,
    year: validYear(params.get(YEAR_PARAM)),
    query: params.get(SEARCH_PARAM) ?? "",
  };
}

/** Anni di un evento: quello d'inizio e, se diverso, quello di fine. */
const eventYears = (event) => [...new Set([event.date, event.endDate || event.date].map((d) => String(d).slice(0, 4)))];

/** Il testo in cui la ricerca dell'archivio cerca: titolo, luogo, data
    (anche il mese in lettere: "maggio"), gruppo, tipo, programma e racconto. */
const eventSearchText = (event) => [
  event.title, event.place, eventDateText(event), groupLabel(event), event.type, typeText(event),
  event.program, event.text, event.album?.title,
].filter(Boolean).join(" ");

/** Gli eventi che l'archivio mostra con quelle scelte, dal più vecchio. */
const archiveEvents = ({ group, type, year, query }) => {
  const words = searchWords(query);
  return EVENT_LIST.filter((event) =>
    isPastEvent(event)
    && (!group || groupsOf(event).includes(group))
    && (!type || typesOf(event).includes(type))
    && (!year || eventYears(event).includes(year))
    && matchesSearch(eventSearchText(event), words));
};

function eventCard(event, context = null) {
  const cover = event.image
    ? `<img src="${escapeHtml(miniUrl(event.image))}" alt="" loading="lazy">`
    : NOTE_ICON;
  const meta = [eventDateText(event), groupLabel(event), typeText(event)]
    .filter(Boolean).map(escapeHtml).join(" · ");
  const text = event.paragraphs.length ? `<p class="event-card-excerpt">${escapeHtml(excerpt(event.text, 140))}</p>` : "";
  const extras = [
    event.paragraphs.length && t("Racconto"),
    event.album?.photos?.length && photoCount(event.album.photos.length),
  ].filter(Boolean).join(" · ");

  return `
    <a class="event-card" href="${context ? withParams(eventUrl(event), archiveParams(context)) : eventUrl(event)}">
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

  const types = typeSwitch(render);
  const filters = listFilters(render, { yearsOf: eventYears, textOf: eventSearchText });
  enableFiltersReset(archive, filters);

  function render() {
    const past = filters.filter(types.filter(EVENT_LIST.filter((event) => isPastEvent(event) && inActiveGroup(event)).reverse()));
    if (!past.length) {
      archive.innerHTML = filters.active()
        ? noResultsHtml(filters, "Nessun evento trovato")
        : `<p class="empty-note">${t("Ancora nessun evento in archivio.")}</p>`;
      return;
    }

    const choice = types.current();
    const context = { group: selectedGroup(), type: choice === ALL ? null : choice, ...filters.state() };

    const years = new Map();
    past.forEach((event) => {
      const year = event.date.slice(0, 4);
      years.set(year, [...(years.get(year) ?? []), event]);
    });

    archive.innerHTML = [...years].map(([year, events]) => `
      <section class="archive-year" aria-labelledby="anno-${year}">
        <h2 id="anno-${year}" class="archive-year-title">${year}</h2>
        <div class="event-grid">${events.map((event) => eventCard(event, context)).join("")}</div>
      </section>`).join("");
  }

  onGroupChange(render);
}


/* ---------- Componenti ---------- */

function initPlayers() {
  const container = byId("players");
  if (!container) return;

  onGroupChange(() => {
    const sections = Object.entries(PLAYERS[selectedGroup() ?? MAIN_GROUP] ?? {});
    if (!sections.length) {
      container.innerHTML = `<p class="empty-note">${t("L’elenco dei componenti verrà pubblicato presto.")}</p>`;
      return;
    }

    container.innerHTML = sections.map(([section, players]) => `
      <section class="section-card">
        <h3>${escapeHtml(t(section))} <span class="count">${players.length}</span></h3>
        <ul>
          ${players.map((p) => `
            <li>
              <span class="player-name">${escapeHtml(p.name)}</span>
              ${p.instrument ? `<span class="player-role">${escapeHtml(t(p.instrument))}</span>` : ""}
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
  // Nelle pagine inglesi: role_en, summary_en, text_en… (vedi localized in shared.js)
  return list.map(localized).map((person, i) => ({
    ...person,
    id: ids[i],
    groups: groupsOf(person),
    paragraphs: textBlocks(person.text),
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
  return `<img class="${className}" src="${escapeHtml(miniUrl(person.photo))}" alt="${escapeHtml(person.name)}"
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
        ${person.summary ? `<div class="conductor-summary">${blocksHtml(person.summary, { heading: "h3" })}</div>` : ""}
        ${link ? `<a class="text-link conductor-more" href="${link}">${t("Leggi la biografia")} →</a>` : ""}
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
    const people = CONDUCTOR_LIST.filter((person) => person.groups.includes(group));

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
  const back = groupPageUrl("componenti.html",
    (person ? groupsOf(person) : []).find((id) => groupShownOn(id, "componenti.html")) ?? MAIN_GROUP);

  if (!person) {
    container.innerHTML = `
      <p class="empty-note">${t("Persona non trovata.")}
      <a href="${pageUrl("componenti.html")}">${t("Vai ai componenti")}</a></p>`;
    return;
  }

  const eyebrow = [groupLabel(person), person.past ? t("Collaboratore passato") : ""].filter(Boolean);
  const paragraphs = person.paragraphs.length ? person.paragraphs : textBlocks(person.summary);

  container.innerHTML = `
    <a class="text-link back-link" href="${back}">← ${t("Componenti")}</a>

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

      ${paragraphs.length ? `<div class="story">${blocksHtml(paragraphs)}</div>` : ""}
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

const PHOTO_PLACEHOLDER = `<div class="photo-placeholder">${NOTE_ICON}<span>${t("Foto da aggiungere")}</span></div>`;


/* Link a una singola foto: galleria.html#nome-album/nome-del-file.jpg
   apre l'album e, sopra, il visualizzatore su quella foto. */
const photoShareUrl = (albumId, file) => `${pageUrl("galleria.html")}#${albumId}/${encodeURIComponent(file)}`;

/** "#nome-album/foto.jpg" → { albumId: "nome-album", file: "foto.jpg" } */
function parseGalleryHash(hash) {
  const [albumId = "", ...rest] = hash.replace(/^#/, "").split("/");
  let file = rest.join("/");
  try { file = decodeURIComponent(file); } catch { /* indirizzo storpiato: pazienza */ }
  return { albumId, file };
}

/** Prepara gli album di data.js: percorsi completi, copertina, ordine. */
function prepareAlbums() {
  // Indirizzo dell'album: titolo + anno, reso unico se serve (vedi shared.js)
  const ids = albumIds(ALBUM_LIST);

  const albums = ALBUM_LIST.map((raw, i) => {
    // Nelle pagine inglesi: title_en, description_en (vedi localized in
    // shared.js). Un album creato per un evento prende il titolo inglese
    // dell'evento. La data serve prima, finché il titolo è quello italiano.
    const when = albumWhen(raw);
    const album = localized(raw.forEvent ? { ...raw, title_en: raw.title_en || raw.forEvent.title_en } : raw);
    const photos = (album.photos ?? []).map((photo) => {
      const { file, caption = "" } = typeof photo === "string" ? { file: photo } : photo;
      // src: la foto originale; mini: la versione leggera (o l'originale, se non c'è)
      return {
        src: siteUrl(album.folder + file), mini: miniUrl(album.folder + file), caption, ...photoNameParts(file),
        // Per il pulsante "Condividi" del visualizzatore: il link alla foto nella galleria
        file, shareUrl: photoShareUrl(ids[i], file), shareTitle: album.title,
      };
    });
    const cover = albumCoverPath(album);
    // Eventi che usano questo album (per il link "Leggi il racconto")
    const events = EVENT_LIST.filter((event) => event.album?.id === ids[i]);

    return {
      ...album,
      id: ids[i],
      when,
      photos,
      cover: cover ? miniUrl(cover) : "",
      events,
      // L'album è dei gruppi dei suoi eventi (un concerto di orchestra ed
      // ensemble jazz: l'album compare per entrambi), più quelli scritti
      // nel suo "group". Senza eventi né "group": il gruppo principale.
      group: [...groupList(album.group), ...events.flatMap(groupsOf)],
      // Allo stesso modo il tipo (Festival, Trasferta…): quello dei suoi
      // eventi più quello scritto nel suo "type"; senza nessuno dei due, "Altro"
      types: (() => {
        const keys = new Set([...(album.type ? [typeKey(album.type)] : []), ...events.map((event) => typeKey(event.type))]);
        return keys.size ? [...keys] : [OTHER_TYPE];
      })(),
    };
  });

  // Dal più recente: vale la data, oppure l'anno scritto nel titolo
  // ("Weilburg 2023"); gli album senza nessuno dei due vanno in fondo
  const when = (album) => album.when;   // vedi albumWhen in shared.js
  return albums.sort((a, b) => {
    if (!when(a) || !when(b)) return Boolean(when(b)) - Boolean(when(a));
    return when(b).localeCompare(when(a));
  });
}

function albumMeta(album) {
  const count = album.photos.length;
  const countText = count === 0 ? t("Foto in arrivo") : photoCount(count);
  // Data dell'album: "27 maggio 2012", "14–16 luglio 2023" (album di un
  // evento su più giorni), "maggio 2012" (solo mese) o "2012" (solo anno)
  const date = album.date ? eventDateText(album) : "";
  return [groupLabel(album), ...typeLabels(album), date, countText].filter(Boolean).map(escapeHtml).join(" · ");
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

/** Anni di un album: quello della sua data (o del titolo, "Weilburg 2023"),
    quelli dei suoi eventi e quelli scritti nei nomi delle foto
    (un album con foto di più anni compare in ognuno di quegli anni). */
const albumYears = (album) => [...new Set([
  (album.when ?? albumWhen(album)).slice(0, 4),
  ...album.events.flatMap(eventYears),
  ...album.photos.map((photo) => photo.year),
].filter(Boolean))];

/** Il testo in cui la ricerca della galleria cerca: titolo, descrizione,
    data, gruppo, tipo, titoli e luoghi dei suoi eventi, didascalie e nomi delle foto. */
const albumSearchText = (album) => [
  album.title, album.description, album.date ? eventDateText(album) : "",
  groupLabel(album), ...typeLabels(album),
  ...album.events.flatMap((event) => [event.title, event.place]),
  ...new Set(album.photos.flatMap((photo) => [photo.caption, photo.name])),
].filter(Boolean).join(" ");

/** Quante foto mostrare alla volta dentro un album. */
const PHOTOS_PER_BATCH = 24;

/* ----- Foto divise per anno e per nome -----
   Dal nome del file "2012_concerto_natale_3.jpg" si ricavano l'anno
   (2012) e il nome ("Concerto natale"); se dopo l'anno ci sono mese e
   giorno (2012_05_27_concerto_3.jpg) il nome diventa "27 Maggio Concerto".
   Il numero finale non conta, così tutte le foto con lo stesso nome
   finiscono insieme.
   Dentro un album le foto sono divise per anno, dal più recente, e dentro
   ogni anno per nome, nell'ordine dei file (prima quelli con la data, in
   ordine di data). Le foto con un nome diverso da questo schema vanno in
   fondo, sotto "Altre foto". Un album con un solo anno e un solo nome
   non viene diviso. */

/* Anno, data e nome di ogni foto li legge photoNameParts() in shared.js. */

/** Dal più recente al più vecchio. Per l'ordine contrario: a.year.localeCompare(b.year) */
const byYear = (a, b) => b.year.localeCompare(a.year);

function photoCount(n) {
  return n === 1 ? t("1 foto") : t("{n} foto", { n });
}

/**
 * Le foto dell'album divise per anno e, dentro l'anno, per nome:
 * [{ year, yearMeta, title, meta, photos }], una voce per ogni nome.
 * Album con un solo anno e un solo nome (o con view: "tutte" in data.js):
 * una sola voce, senza titoli.
 */
function photoSections(album) {
  const distinct = (key) => new Set(album.photos.map((photo) => photo[key].toLowerCase()).filter(Boolean)).size;
  if (album.view === "tutte" || (distinct("year") < 2 && distinct("name") < 2)) {
    return [{ year: "", yearMeta: "", title: "", meta: "", photos: album.photos }];
  }

  const years = new Map();
  const others = [];
  album.photos.forEach((photo) => {
    if (!photo.year) return others.push(photo);
    if (!years.has(photo.year)) years.set(photo.year, { year: photo.year, names: new Map() });
    const names = years.get(photo.year).names;
    const id = photo.name.toLowerCase();
    if (!names.has(id)) names.set(id, { title: photo.name, photos: [] });
    names.get(id).photos.push(photo);
  });

  const sections = [...years.values()].sort(byYear).flatMap(({ year, names }) => {
    const groups = [...names.values()];
    const yearMeta = photoCount(groups.reduce((sum, group) => sum + group.photos.length, 0));
    return groups.map((group) => ({ year, yearMeta, ...group, meta: photoCount(group.photos.length) }));
  });
  if (others.length) {
    sections.push({ year: t("Altre foto"), yearMeta: photoCount(others.length), title: "", meta: "", photos: others });
  }
  return sections;
}

function photoFigure(album, photo, index) {
  const alt = photo.caption || t("{album}, foto {n}", { album: album.title, n: index + 1 });
  return `
    <figure>
      <button class="zoom" type="button" data-index="${index}" aria-label="${t("Ingrandisci la foto {n}", { n: index + 1 })}">
        <img src="${escapeHtml(photo.mini ?? photo.src)}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async">
      </button>
      ${photo.caption ? `<figcaption>${escapeHtml(photo.caption)}</figcaption>` : ""}
    </figure>`;
}

/** Struttura della pagina di un album; le foto le aggiunge showMorePhotos(). */
function albumView(album) {
  const placeholders = album.photos.length
    ? ""
    : `<div class="photo-grid">${`<figure>${PHOTO_PLACEHOLDER}</figure>`.repeat(3)}</div>`;

  return `
    <a class="text-link back-link" href="#">← ${t("Tutti gli album")}</a>
    <header class="album-header">
      <h2>${escapeHtml(album.title)}</h2>
      <p class="album-meta">${albumMeta(album)}</p>
      ${album.description ? `<div class="album-description">${blocksHtml(album.description, { heading: "h3" })}</div>` : ""}
      ${album.events.map((event) => `
        <p class="album-event"><a class="text-link" href="${eventUrl(event)}">${
          event.paragraphs.length ? t("Leggi il racconto") : t("Vai all’evento")}: ${escapeHtml(event.title)} →</a></p>`).join("")}
    </header>
    <div class="album-photos">${placeholders}</div>
    <div class="load-more">
      <button class="btn btn-outline" type="button" hidden>${t("Mostra altre foto")}</button>
    </div>`;
}

function initGallery() {
  const gallery = byId("gallery");
  if (!gallery) return;

  const albums = prepareAlbums();
  const pageTitle = document.title;
  let currentAlbum = null;
  let shownPhotos = 0;
  let viewPhotos = [];        // foto dell'album nell'ordine mostrato (per il visualizzatore)
  let viewSections = [];
  let lastSection = -1;       // ultima sezione già comparsa

  // Quando il pulsante "Mostra altre foto" si avvicina allo schermo
  // (600 pixel prima), il gruppo successivo viene aggiunto da solo.
  const autoLoad = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) showMorePhotos();
      }, { rootMargin: "600px 0px" })
    : null;

  /** Aggiunge il prossimo gruppo di foto dell'album aperto
      (con il titolo di ogni nuova sezione, se le foto sono divise). */
  function showMorePhotos() {
    const container = gallery.querySelector(".album-photos");
    const button = gallery.querySelector(".load-more button");
    if (!currentAlbum || !container) return;

    const batch = viewPhotos.slice(shownPhotos, shownPhotos + PHOTOS_PER_BATCH);
    let html = "";
    batch.forEach(({ photo, section }, i) => {
      if (section !== lastSection) {
        if (html) container.lastElementChild.querySelector(".photo-grid").insertAdjacentHTML("beforeend", html);
        html = "";
        lastSection = section;
        const { year, yearMeta, title, meta } = viewSections[section];
        // Titolo dell'anno, solo all'inizio di un anno nuovo
        if (year && year !== viewSections[section - 1]?.year) {
          container.insertAdjacentHTML("beforeend", `
            <h3 class="photo-year">${escapeHtml(year)} <span>${escapeHtml(yearMeta)}</span></h3>`);
        }
        container.insertAdjacentHTML("beforeend", `
          <section class="photo-section">
            ${title ? `<header class="photo-section-header"><h4>${escapeHtml(title)}</h4><p>${escapeHtml(meta)}</p></header>` : ""}
            <div class="photo-grid"></div>
          </section>`);
      }
      html += photoFigure(currentAlbum, photo, shownPhotos + i);
    });
    if (html) container.lastElementChild.querySelector(".photo-grid").insertAdjacentHTML("beforeend", html);
    shownPhotos += batch.length;

    const remaining = viewPhotos.length - shownPhotos;
    button.hidden = remaining === 0;
    button.textContent = t("Mostra altre foto ({n})", { n: remaining });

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
    const target = parseGalleryHash(location.hash);
    currentAlbum = albums.find((album) => album.id === target.albumId) ?? null;
    shownPhotos = 0;
    lastSection = -1;

    if (currentAlbum) {
      viewSections = photoSections(currentAlbum);
      viewPhotos = viewSections.flatMap((section, i) => section.photos.map((photo) => ({ photo, section: i })));
      gallery.innerHTML = albumView(currentAlbum);
      document.title = `${currentAlbum.title} · ${pageTitle}`;
      gallery.querySelector(".load-more button").addEventListener("click", showMorePhotos);
      showMorePhotos();

      // Link a una foto (galleria.html#album/foto.jpg): si apre il visualizzatore
      // su quella foto, e nell'indirizzo resta solo l'album
      if (target.file) {
        history.replaceState(history.state, "", `#${currentAlbum.id}`);
        const index = viewPhotos.findIndex(({ photo }) => photo.file === target.file);
        if (index >= 0) openLightbox(viewPhotos.map(({ photo }) => photo), index);
      }
    } else {
      const shown = filters.filter(types.filter(albums.filter(inActiveGroup)));
      gallery.innerHTML = shown.length
        ? `<div class="album-grid">${shown.map(albumCard).join("")}</div>`
        : filters.active()
          ? noResultsHtml(filters, "Nessun album trovato")
          : `<p class="empty-note">${t("Ancora nessun album.")}</p>`;
      document.title = pageTitle;
    }

    // Dentro un album i selettori del gruppo e del tipo, l'anno e la ricerca non servono
    byId("group-switch")?.toggleAttribute("hidden", Boolean(currentAlbum));
    byId("list-filters")?.toggleAttribute("hidden", Boolean(currentAlbum));
    if (currentAlbum) byId("type-switch")?.setAttribute("hidden", "");
  }

  const types = typeSwitch(render);
  const filters = listFilters(render, { yearsOf: albumYears, textOf: albumSearchText });
  enableFiltersReset(gallery, filters);
  onGroupChange(render);

  window.addEventListener("hashchange", () => {
    render();
    gallery.scrollIntoView({ block: "start" });
  });

  // Clic su una foto: si apre il visualizzatore sulle foto dell'album,
  // nello stesso ordine in cui sono mostrate
  gallery.addEventListener("click", (event) => {
    const button = event.target.closest(".zoom");
    if (!button || !currentAlbum) return;
    openLightbox(viewPhotos.map(({ photo }) => photo), Number(button.dataset.index));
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
  const href = external || contact ? url : siteUrl(localPath(url));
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

/** Testo con link, grassetto e corsivo, e gli "a capo" (riga che finisce con " /"). */
const inlineTextHtml = (text) => richTextHtml(text).replace(/\n/g, "<br>");

/**
 * Testo di data.js (o i suoi blocchi, vedi textBlocks in shared.js) → HTML:
 * paragrafi, titoletti, elenchi puntati e citazioni. heading: il tag dei
 * titoletti, più piccolo nelle schede (h3, h4) che nelle pagine (h2).
 */
function blocksHtml(text, { heading = "h2" } = {}) {
  const blocks = Array.isArray(text) ? text : textBlocks(text);
  return blocks.map((block) => {
    if (block.type === "heading") return `<${heading} class="text-heading">${inlineTextHtml(block.text)}</${heading}>`;
    if (block.type === "list") return `<ul class="text-list">${block.items.map((item) => `<li>${inlineTextHtml(item)}</li>`).join("")}</ul>`;
    if (block.type === "quote") return `<blockquote class="text-quote">${inlineTextHtml(block.text)}</blockquote>`;
    return `<p>${inlineTextHtml(block.text)}</p>`;
  }).join("");
}

function eventView(event, album) {
  const past = isPastEvent(event);
  const when = eventWhenText(event, " · ");
  const badge = past ? "" : eventBadge(event);
  const poster = concertPoster(event);
  const map = past ? "" : mapLink(event, "btn");

  // Arrivando dall'archivio: solo gli eventi passati con gli stessi filtri
  const context = archiveContext();
  const filtered = context && archiveEvents(context);
  const fromArchive = Boolean(filtered?.includes(event));
  const list = fromArchive ? filtered : EVENT_LIST;
  const index = list.indexOf(event);
  const older = list[index - 1];
  const newer = list[index + 1];
  const neighbourUrl = (other) => (fromArchive ? withParams(eventUrl(other), archiveParams(context)) : eventUrl(other));
  const archiveUrl = fromArchive
    ? withParams(pageUrl("archivio.html"), {
        [GROUP_PARAM]: context.group ?? ALL, [TYPE_PARAM]: context.type,
        [YEAR_PARAM]: context.year, [SEARCH_PARAM]: context.query,
      })
    : pageUrl("archivio.html");

  const photos = album?.photos ?? [];
  const photosSection = photos.length ? `
    <section class="event-photos" aria-labelledby="event-photos-title">
      <h2 id="event-photos-title" class="subheading">${t("Foto")}</h2>
      <div class="photo-grid">
        ${photos.slice(0, EVENT_PHOTOS).map((photo, i) => photoFigure(album, photo, i)).join("")}
      </div>
      <p class="event-album-link">
        <a class="btn btn-outline" href="${albumUrl(album)}">${
          photos.length > EVENT_PHOTOS ? t("Tutte le {n} foto dell’album", { n: photos.length }) : t("Apri l’album")} →</a>
      </p>
    </section>` : "";

  return `
    <a class="text-link back-link" href="${past ? archiveUrl : pageUrl("concerti.html")}">← ${past ? t("Archivio eventi") : t("Tutti i concerti")}</a>

    <article class="event${poster.thumbnail ? " has-poster" : ""}">
      <header class="event-header">
        <p class="eyebrow">${[groupLabel(event), typeText(event) || (past ? t("Evento passato") : t("Prossimo concerto"))]
          .filter(Boolean).map(escapeHtml).join(" · ")}</p>
        <h1>${escapeHtml(event.title)}</h1>
        <p class="event-when">${badge}<time datetime="${escapeHtml(event.date)}">${escapeHtml(when)}</time></p>
        <p class="event-place">${escapeHtml(event.place)}</p>
        ${event.program ? `<div class="concert-program">${blocksHtml(event.program, { heading: "h3" })}</div>` : ""}
        ${map || event.programFile ? `<div class="concert-actions">${map}${programLink(event)}</div>` : ""}
      </header>

      ${poster.thumbnail || poster.link ? `
        <aside class="event-poster">${poster.thumbnail}${poster.link}</aside>` : ""}

      ${event.paragraphs.length ? `
        <div class="event-story">
          <div class="event-text story" id="event-text">${blocksHtml(event.paragraphs)}</div>
        </div>` : ""}
    </article>

    ${photosSection}

    ${shareBox(event)}

    <nav class="event-nav" aria-label="${t("Altri eventi")}">
      ${older ? `<a href="${neighbourUrl(older)}"><span>← ${t("Evento precedente")}</span>${escapeHtml(older.title)}</a>` : "<span></span>"}
      ${newer ? `<a class="is-next" href="${neighbourUrl(newer)}"><span>${t("Evento successivo")} →</span>${escapeHtml(newer.title)}</a>` : ""}
    </nav>`;
}

/* ----- Racconti lunghi: "Leggi di più" -----
   Se il racconto di un evento è più lungo di STORY_PREVIEW_LINES righe,
   si vedono solo le prime (l'ultima sfuma) e sotto compare il pulsante
   "Leggi di più", che mostra tutto il testo ("Mostra meno" lo richiude).
   Le righe si contano come appaiono sullo schermo: sul telefono, con le
   righe più corte, il taglio arriva prima nel testo. */
const STORY_PREVIEW_LINES = 12;

function enableReadMore(container) {
  const text = container.querySelector(".event-text");
  if (!text) return;
  const lineHeight = parseFloat(getComputedStyle(text).lineHeight) || 30;
  const limit = STORY_PREVIEW_LINES * lineHeight;
  // Se il taglio nasconderebbe solo poche righe, il testo resta intero
  if (text.scrollHeight < limit + 4 * lineHeight) return;

  text.style.setProperty("--preview-height", `${limit}px`);
  text.classList.add("is-collapsed");

  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn btn-outline read-more";
  button.setAttribute("aria-controls", text.id);
  button.setAttribute("aria-expanded", "false");
  button.textContent = t("Leggi di più");
  text.after(button);

  button.addEventListener("click", () => {
    const collapsed = text.classList.toggle("is-collapsed");
    button.setAttribute("aria-expanded", String(!collapsed));
    button.textContent = collapsed ? t("Leggi di più") : t("Mostra meno");
    // Richiudendo, se l'inizio del testo è fuori dallo schermo si torna lì
    if (collapsed && text.getBoundingClientRect().top < 0) text.scrollIntoView({ block: "start" });
  });
}

function initEventPage() {
  const container = byId("event");
  if (!container) return;

  const id = document.body.dataset.event || new URLSearchParams(location.search).get("e");
  const event = EVENT_LIST.find((e) => e.id === id);

  if (!event) {
    container.innerHTML = `
      <p class="empty-note">${t("Evento non trovato.")}
      <a href="${pageUrl("archivio.html")}">${t("Vai all’archivio")}</a></p>`;
    return;
  }

  const album = event.album ? prepareAlbums().find((a) => a.id === event.album.id) : null;
  container.innerHTML = eventView(event, album);
  document.title = `${event.title} · ${SITE.name}`;

  enablePosters(container);
  enableImageStates(container);
  enableShareBox(container, event);
  enableReadMore(container);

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
  const when = eventWhenText(event, ", ");

  // Il racconto intero se non è troppo lungo, altrimenti i primi paragrafi
  let story = "";
  for (const paragraph of event.paragraphs.map(blockPlainText)) {
    if (story && story.length + paragraph.length > SOCIAL_TEXT_LENGTH) break;
    story += (story ? "\n\n" : "") + paragraph;
  }
  if (!story && event.program) story = textBlocks(event.program).map(blockPlainText).join("\n");

  const lines = [
    event.title,
    `📅 ${when}`,
    event.place && `📍 ${event.place}`,
    story && `\n${story}`,
    `\n${isPastEvent(event) ? t("Foto e racconto sul nostro sito:") : t("Tutte le informazioni sul nostro sito:")} ${eventShareUrl(event)}`,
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
      <h2 id="share-title">${t("Condividi")}</h2>
      <div class="share-group">
        <p>${event.image
          ? (poster ? t("Invia il link: nell’anteprima compaiono la locandina e il titolo.") : t("Invia il link: nell’anteprima compaiono una foto e il titolo."))
          : t("Invia il link: nell’anteprima compare il titolo.")}</p>
        <div class="share-buttons">
          <button class="btn" type="button" data-share hidden>${t("Condividi…")}</button>
          <a class="btn btn-outline" href="https://wa.me/?text=${encodeURIComponent(shareText)}" target="_blank" rel="noopener">WhatsApp</a>
          <a class="btn btn-outline" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" target="_blank" rel="noopener">Facebook</a>
          <button class="btn btn-outline" type="button" data-copy="link">${t("Copia il link")}</button>
        </div>
      </div>
      <div class="share-group">
        <p>${poster ? t("Per Instagram e per i post: testo pronto e locandina da scaricare") : t("Per Instagram e per i post: testo pronto")}</p>
        <textarea class="share-text" rows="7" readonly aria-label="${t("Testo per i social")}">${escapeHtml(socialText(event))}</textarea>
        <div class="share-buttons">
          <button class="btn btn-outline" type="button" data-copy="text">${t("Copia il testo")}</button>
          ${poster ? `<a class="btn btn-outline" href="${escapeHtml(poster)}" download>${t("Scarica la locandina")}</a>` : ""}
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
      ? (what === "link" ? t("Link copiato.") : t("Testo copiato: ora puoi incollarlo nel post."))
      : t("Non è stato possibile copiare: seleziona il testo e copialo a mano.");
  });
}


/* ---------- Visualizzatore foto (a tutto schermo) ---------- */

let lightbox = null;

const SHARE_ICON = `
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M8 11H6a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-2"/>
  </svg>`;

const DOWNLOAD_ICON = `
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 3v12M7.5 10.5 12 15l4.5-4.5"/><path d="M5 20h14"/>
  </svg>`;

/** Nome del file scaricato: quello della foto ("2012_concerto_3.jpg"). */
function photoDownloadName(photo) {
  const name = decodeURIComponent(new URL(photo.src, location.href).pathname.split("/").pop() || "foto.jpg");
  return name.includes(".") ? name : `${name}.jpg`;
}

/** Apre il visualizzatore sulla foto "index" dell'elenco "photos". */
function openLightbox(photos, index) {
  lightbox ??= createLightbox();
  lightbox.photos = photos;
  lightbox.show(index);
  lightbox.dialog.showModal();
}

/* Zoom: doppio clic (o doppio tocco), pizzico con due dita, rotellina del
   mouse o trackpad, pulsante "+" e tasti + − 0. Da ingrandita la foto si
   sposta trascinandola. Da non ingrandita, scorrendo col dito a destra o
   a sinistra si passa alla foto precedente o successiva. */
const ZOOM_MAX = 4;        // ingrandimento massimo (4 = quattro volte)
const ZOOM_STEP = 2.5;     // ingrandimento del doppio clic e del pulsante

function createLightbox() {
  const dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.innerHTML = `
    <div class="lightbox-stage"><img alt="" draggable="false"></div>
    <p class="lightbox-caption"></p>
    <button class="lightbox-close" type="button" aria-label="${t("Chiudi")}">×</button>
    <button class="lightbox-zoom" type="button" aria-label="${t("Ingrandisci")}">+</button>
    <button class="lightbox-share" type="button" aria-label="${t("Condividi")}" title="${t("Condividi")}">${SHARE_ICON}</button>
    <button class="lightbox-download" type="button" aria-label="${t("Scarica la foto")}" title="${t("Scarica la foto")}">${DOWNLOAD_ICON}</button>
    <p class="lightbox-toast" role="status"></p>
    <button class="lightbox-prev" type="button" aria-label="${t("Foto precedente")}">‹</button>
    <button class="lightbox-next" type="button" aria-label="${t("Foto successiva")}">›</button>`;
  document.body.append(dialog);

  const stage = dialog.querySelector(".lightbox-stage");
  const image = dialog.querySelector("img");
  const caption = dialog.querySelector(".lightbox-caption");
  const zoomButton = dialog.querySelector(".lightbox-zoom");
  const prev = dialog.querySelector(".lightbox-prev");
  const next = dialog.querySelector(".lightbox-next");
  const shareButton = dialog.querySelector(".lightbox-share");
  const downloadButton = dialog.querySelector(".lightbox-download");
  const toast = dialog.querySelector(".lightbox-toast");

  /* ----- Zoom ----- */

  // Ingrandimento e spostamento della foto rispetto alla sua posizione normale
  const view = { scale: 1, x: 0, y: 0 };

  /** Non lascia uscire la foto ingrandita dallo schermo. */
  function clamp() {
    const limitX = Math.max(0, (image.offsetWidth * view.scale - window.innerWidth) / 2);
    const limitY = Math.max(0, (image.offsetHeight * view.scale - window.innerHeight) / 2);
    view.x = Math.min(limitX, Math.max(-limitX, view.x));
    view.y = Math.min(limitY, Math.max(-limitY, view.y));
  }

  function render({ animate = false } = {}) {
    if (view.scale <= 1.01) Object.assign(view, { scale: 1, x: 0, y: 0 });
    clamp();
    image.classList.toggle("is-animating", animate);
    image.style.transform = view.scale === 1 ? "" : `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
    const zoomed = view.scale > 1;
    dialog.classList.toggle("is-zoomed", zoomed);
    zoomButton.textContent = zoomed ? "−" : "+";
    zoomButton.setAttribute("aria-label", zoomed ? t("Riduci") : t("Ingrandisci"));
  }

  /** Porta l'ingrandimento a "scale", tenendo fermo il punto dello schermo (clientX, clientY). */
  function zoomTo(scale, clientX, clientY, options) {
    scale = Math.min(ZOOM_MAX, Math.max(1, scale));
    const rect = image.getBoundingClientRect();
    // Centro della foto nella sua posizione normale
    const centerX = rect.left + rect.width / 2 - view.x;
    const centerY = rect.top + rect.height / 2 - view.y;
    const px = (clientX ?? centerX) - centerX;
    const py = (clientY ?? centerY) - centerY;
    view.x = px - (px - view.x) * (scale / view.scale);
    view.y = py - (py - view.y) * (scale / view.scale);
    view.scale = scale;
    render(options);
  }

  const resetZoom = () => {
    Object.assign(view, { scale: 1, x: 0, y: 0 });
    render();
  };

  /** Doppio clic o pulsante: ingrandisce, oppure torna alla foto intera. */
  const toggleZoom = (clientX, clientY) =>
    zoomTo(view.scale > 1 ? 1 : ZOOM_STEP, clientX, clientY, { animate: true });

  /* ----- Dita e mouse ----- */

  const pointers = new Map();   // dita (o mouse) appoggiati sulla foto
  let gesture = null;           // trascinamento o pizzico in corso
  let lastTap = null;           // per riconoscere il doppio tocco
  let moved = false;            // dopo un trascinamento il clic non chiude
  let onImage = false;          // il dito (o il mouse) è stato appoggiato sulla foto

  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const middle = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

  function startGesture() {
    const points = [...pointers.values()];
    gesture = points.length >= 2
      ? { type: "pinch", distance: distance(points[0], points[1]), scale: view.scale, center: middle(points[0], points[1]) }
      : { type: "drag", start: points[0], x: view.x, y: view.y };
  }

  stage.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || dialog.classList.contains("is-missing")) return;
    if (pointers.size === 0) {
      moved = false;
      onImage = event.target === image;
    }
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    stage.setPointerCapture(event.pointerId);
    startGesture();
  });

  stage.addEventListener("pointermove", (event) => {
    if (!pointers.has(event.pointerId) || !gesture) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const points = [...pointers.values()];

    if (gesture.type === "pinch" && points.length >= 2) {
      moved = true;
      const center = middle(points[0], points[1]);
      // Prima si sposta insieme alle dita, poi si ingrandisce attorno al loro centro
      view.x += center.x - gesture.center.x;
      view.y += center.y - gesture.center.y;
      gesture.center = center;
      zoomTo(gesture.scale * distance(points[0], points[1]) / gesture.distance, center.x, center.y);
    } else if (gesture.type === "drag") {
      const dx = event.clientX - gesture.start.x;
      const dy = event.clientY - gesture.start.y;
      if (Math.hypot(dx, dy) > 6) moved = true;
      if (view.scale > 1) {
        view.x = gesture.x + dx;
        view.y = gesture.y + dy;
        render();
      }
    }
  });

  function endPointer(event) {
    if (!pointers.has(event.pointerId)) return;
    const start = gesture?.type === "drag" ? gesture.start : null;
    pointers.delete(event.pointerId);

    if (pointers.size > 0) {
      startGesture();   // da due dita a una: si continua a trascinare
      return;
    }
    gesture = null;
    if (event.type === "pointercancel" || !start) return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;

    // Scorrimento orizzontale sulla foto intera: precedente / successiva
    if (view.scale === 1 && box.photos.length > 1 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      box.show(box.current + (dx < 0 ? 1 : -1));
      return;
    }

    // Doppio tocco (o doppio clic) nello stesso punto: zoom
    if (!moved) {
      const now = event.timeStamp;
      if (lastTap && now - lastTap.time < 320 && Math.hypot(event.clientX - lastTap.x, event.clientY - lastTap.y) < 30) {
        lastTap = null;
        if (onImage || view.scale > 1) {
          moved = true;   // il clic che segue non deve chiudere il visualizzatore
          toggleZoom(event.clientX, event.clientY);
        }
      } else {
        lastTap = { time: now, x: event.clientX, y: event.clientY };
      }
    }
  }
  stage.addEventListener("pointerup", endPointer);
  stage.addEventListener("pointercancel", endPointer);

  // Rotellina del mouse e pizzico sul trackpad (che arriva come rotellina + Ctrl)
  stage.addEventListener("wheel", (event) => {
    if (dialog.classList.contains("is-missing")) return;
    event.preventDefault();
    const speed = event.ctrlKey ? 0.01 : 0.002;
    const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
    zoomTo(view.scale * Math.exp(-delta * speed), event.clientX, event.clientY);
  }, { passive: false });

  // Clic sullo spazio vuoto attorno alla foto: chiude (non dopo un trascinamento).
  // Si guarda dove è stato premuto, perché il clic arriva sempre allo spazio
  // della foto (che "trattiene" il puntatore mentre si trascina).
  stage.addEventListener("click", () => {
    if (!onImage && !moved && view.scale === 1) dialog.close();
  });

  window.addEventListener("resize", () => { if (dialog.open) render(); });

  /* ----- Foto mostrata ----- */

  const box = {
    dialog,
    photos: [],
    current: 0,
    show(index) {
      const total = box.photos.length;
      box.current = (index + total) % total;
      const photo = box.photos[box.current];
      resetZoom();
      dialog.classList.remove("is-missing");
      showImage(photo);
      image.alt = photo.caption;
      // Didascalia, data (dal nome del file: "27 Maggio 2012") e, se non
      // c'è la didascalia, il numero della foto: "27 Maggio 2012 · 3 / 40"
      caption.textContent = [photo.caption, photo.date, photo.caption ? "" : `${box.current + 1} / ${total}`]
        .filter(Boolean).join(" · ");
      prev.hidden = next.hidden = total < 2;

      // Scarica in anticipo la foto precedente e la successiva,
      // così con le frecce compaiono subito
      if (total > 1) {
        [box.photos[(box.current + 1) % total], box.photos[(box.current - 1 + total) % total]].forEach((near) => {
          if (near.mini) new Image().src = near.mini;
          new Image().src = near.src;
        });
      }
    },
  };

  /* ----- Prima la miniatura, poi l'originale -----
     La miniatura di solito è già scaricata (è quella della griglia), quindi
     compare subito, ingrandita alla misura della foto; intanto si scarica
     l'originale, che prende il suo posto appena è pronto. */
  let loading = null;   // originale che si sta scaricando

  function showImage(photo) {
    if (loading) loading.onload = loading.onerror = null;
    loading = null;
    if (!photo.mini || photo.mini === photo.src) {
      image.classList.remove("is-preview");
      image.src = photo.src;
      return;
    }
    image.classList.add("is-preview");
    image.src = photo.mini;
    const full = new Image();
    loading = full;
    full.onload = async () => {
      await full.decode().catch(() => {});   // pronta da mostrare, senza lampi
      if (loading !== full) return;          // nel frattempo si è passati a un'altra foto
      loading = null;
      image.src = photo.src;
      image.classList.remove("is-preview");
    };
    // Originale non trovato: resta la miniatura
    full.onerror = () => {
      if (loading === full) loading = null;
    };
    full.src = photo.src;
  }

  // Le proporzioni della miniatura servono al CSS per mostrarla grande
  // quanto l'originale (vedi .lightbox img.is-preview in style.css)
  image.addEventListener("load", () => {
    if (image.classList.contains("is-preview")) {
      image.style.setProperty("--ratio", image.naturalWidth / image.naturalHeight);
    }
  });

  // Foto non trovata: al posto dell'icona rotta compare una scritta.
  // Se manca solo la miniatura si prova con l'originale.
  image.addEventListener("error", () => {
    const photo = box.photos[box.current];
    if (image.classList.contains("is-preview") && photo) {
      if (loading) loading.onload = loading.onerror = null;
      loading = null;
      image.classList.remove("is-preview");
      image.src = photo.src;
      return;
    }
    dialog.classList.add("is-missing");
  });

  /* ----- Scarica e condividi ----- */

  /** Messaggio breve in basso ("Link copiato"), che sparisce da solo. */
  let toastTimer = null;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2500);
  }

  // Scarica la foto originale (senza posizione GPS: la toglie la pubblicazione),
  // con il suo nome del file
  downloadButton.addEventListener("click", () => {
    const photo = box.photos[box.current];
    const link = document.createElement("a");
    link.href = photo.src;
    link.download = photoDownloadName(photo);
    document.body.append(link);
    link.click();
    link.remove();
  });

  // Condividi: sul telefono (e nei browser che lo permettono) si apre il
  // menu di condivisione (WhatsApp, Messaggi, Mail…); altrimenti il link
  // viene copiato. Il link apre la galleria proprio su questa foto.
  shareButton.addEventListener("click", async () => {
    const photo = box.photos[box.current];
    const url = photo.shareUrl ?? photo.src;
    const title = photo.shareTitle ? `${photo.shareTitle} · ${SITE.name}` : SITE.name;
    const text = photo.caption || photo.shareTitle || "";
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (error) {
        if (error.name === "AbortError") return;   // condivisione annullata
      }
    }
    showToast(await copyText(url) ? t("Link alla foto copiato") : t("Impossibile copiare il link"));
  });

  dialog.querySelector(".lightbox-close").addEventListener("click", () => dialog.close());
  zoomButton.addEventListener("click", () => toggleZoom());
  prev.addEventListener("click", () => box.show(box.current - 1));
  next.addEventListener("click", () => box.show(box.current + 1));
  dialog.addEventListener("close", resetZoom);

  // Clic sullo sfondo scuro: chiude
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") box.show(box.current - 1);
    if (event.key === "ArrowRight") box.show(box.current + 1);
    if (event.key === "+" || event.key === "=") zoomTo(view.scale * 1.5, undefined, undefined, { animate: true });
    if (event.key === "-") zoomTo(view.scale / 1.5, undefined, undefined, { animate: true });
    if (event.key === "0") zoomTo(1, undefined, undefined, { animate: true });
  });

  return box;
}


/* ---------- Attività ---------- */

function initActivities() {
  const list = byId("activities");
  if (!list) return;

  list.innerHTML = ACTIVITIES.map(localized).map((activity) => {
    const media = activity.image
      ? `<img src="${escapeHtml(miniUrl(activity.image))}" alt="" loading="lazy">`
      : PHOTO_PLACEHOLDER;
    const details = (activity.details ?? []).map((line) => `<li>${inlineTextHtml(line)}</li>`).join("");

    // Attività che è anche un gruppo (es. l'ensemble jazz): link alle sue pagine
    const group = GROUPS.some((g) => g.id === activity.group) ? activity.group : "";
    const groupLinks = group ? `
      <p class="activity-links">${[
        ["concerti.html", t("Concerti")],
        ["componenti.html", t("Componenti")],
        ["galleria.html", t("Foto")],
        ["storia.html", t("Storia")],
      ].filter(([page]) => groupShownOn(group, page)).map(([page, label]) => `<a class="text-link" href="${groupPageUrl(page, group)}">${label}</a>`).join("")}</p>` : "";

    return `
      <article class="activity">
        <div class="activity-media">${media}</div>
        <div class="activity-body">
          <h2>${escapeHtml(activity.title)}</h2>
          ${activity.description ? `<div class="activity-description">${blocksHtml(activity.description, { heading: "h3" })}</div>` : ""}
          ${details ? `<ul class="activity-details">${details}</ul>` : ""}
          ${groupLinks}
        </div>
      </article>`;
  }).join("");
}


/* ---------- Foto in alto nella pagina iniziale ----------
   In index.html la foto ha come src la miniatura (che arriva subito) e in
   data-full l'originale: appena l'originale è scaricato prende il suo posto.
   Se manca la miniatura si usa subito l'originale; se manca anche
   photos/orchestra.jpg, resta lo sfondo colorato. */

function initHero() {
  const image = document.querySelector(".hero-image");
  if (!image) return;
  const full = image.dataset.full;

  const failed = () => {
    if (full && image.getAttribute("src") !== full) image.setAttribute("src", full);
    else image.remove();
  };
  image.addEventListener("error", failed);
  if (image.complete && image.naturalWidth === 0) failed();
  if (!full) return;

  // L'originale si scarica dopo la miniatura, per non rallentarla
  const loadFull = () => {
    if (image.getAttribute("src") === full) return;
    const original = new Image();
    original.onload = async () => {
      await original.decode().catch(() => {});   // pronta da mostrare, senza lampi
      if (image.isConnected) image.setAttribute("src", full);
    };
    original.src = full;   // se non si trova, resta la miniatura
  };
  if (image.complete && image.naturalWidth > 0) loadFull();
  else image.addEventListener("load", loadFull, { once: true });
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
  // Nome completo e sede legale (se in data.js mancano, resta il testo della pagina)
  document.querySelectorAll(".site-legal-name").forEach((el) => {
    if (SITE.legalName) el.textContent = SITE.legalName;
  });
  document.querySelectorAll(".site-address").forEach((el) => {
    if (SITE.address) el.textContent = SITE.address;
  });
  // PEC: link come per l'email; se in data.js manca, sparisce la riga (data-pec-line)
  document.querySelectorAll(".site-pec").forEach((link) => {
    link.href = `mailto:${SITE.pec}`;
    link.textContent = SITE.pec;
  });
  if (!SITE.pec) document.querySelectorAll("[data-pec-line]").forEach((el) => el.remove());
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
      button.textContent = ok ? t("Copiato") : t("Copia");
      setTimeout(() => { button.textContent = t("Copia"); }, 2000);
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
      setStatus(t("Il modulo non è ancora attivo. Scrivici a {email}.", { email: SITE.email }), "error");
      return;
    }

    submitButton.disabled = true;
    setStatus(t("Invio in corso…"));

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const result = await response.json();

      if (result.success) {
        setStatus(t("Messaggio inviato. Ti risponderemo presto."), "success");
        form.reset();
        keyField.value = SITE.web3formsKey; // reset() svuota anche il campo nascosto
      } else {
        setStatus(t("Invio non riuscito. Riprova oppure scrivi a {email}.", { email: SITE.email }), "error");
      }
    } catch {
      setStatus(t("Connessione assente. Riprova tra poco."), "error");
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


/* ---------- Anteprima delle pagine nel menu ----------
   Sullo schermo grande, passando col mouse su una voce del menu compare
   un riquadro con un assaggio della pagina: il prossimo concerto, l'ultimo
   album, il direttore… Si costruisce da solo con i dati di data.js. Le
   pagine che non hanno dati (Storia, Associazione, Contatti) mostrano il
   testo scritto in "preview" nel MENU; preview: false toglie l'anteprima
   da una voce. Sul telefono e col menu a tendina non compare. */

const MENU_PREVIEW_DELAY = 200;   // millesimi di secondo prima che compaia

/** Persone senza doppioni: chi è in due sezioni conta una volta. */
const playerCount = (group) => new Set(Object.values(PLAYERS[group] ?? {})
  .flat().map((player) => player.name.trim().toLowerCase())).size;

/** Il contenuto dell'anteprima della pagina "name" (concerti, galleria…). */
function menuPreviewContent(name, item) {
  const base = { kicker: item.label, text: item.preview || "" };

  if (name === "concerti") {
    const next = EVENT_LIST.find((event) => !isPastEvent(event));
    if (!next) return { ...base, text: base.text || t("Il prossimo concerto verrà annunciato presto.") };
    return {
      ...base,
      kicker: t("Prossimo concerto"),
      badge: eventBadgeText(next),
      image: next.image, poster: Boolean(next.poster) && next.image === next.poster,
      title: next.title,
      lines: [[eventDateText(next), timeText(next)].filter(Boolean).join(" · "), next.place],
    };
  }

  if (name === "archivio") {
    const past = EVENT_LIST.filter(isPastEvent);
    if (!past.length) return base;
    const last = past.at(-1);
    return {
      ...base,
      image: last.image, poster: Boolean(last.poster) && last.image === last.poster,
      title: t("{n} eventi dal {anno}", { n: past.length, anno: past[0].date.slice(0, 4) }),
      lines: [t("Ultimo: {titolo}", { titolo: last.title })],
    };
  }

  if (name === "componenti") {
    const leaders = CONDUCTOR_LIST.filter((person) => !person.past && groupsOf(person).includes(MAIN_GROUP));
    const players = playerCount(MAIN_GROUP);
    return {
      ...base,
      avatar: leaders.find((person) => person.photo)?.photo,
      title: players ? t("{n} musicisti", { n: players }) : "",
      lines: leaders.slice(0, 3).map((person) => (person.role ? `${person.role}: ${person.name}` : person.name)),
    };
  }

  if (name === "attivita") {
    const activities = ACTIVITIES.map(localized);
    return {
      ...base,
      image: activities.find((activity) => activity.image)?.image,
      list: activities.map((activity) => activity.title).filter(Boolean),
    };
  }

  if (name === "galleria") {
    const albums = prepareAlbums();
    const latest = albums.find((album) => album.cover && album.photos.length);
    if (!latest) return base;
    const total = albums.reduce((sum, album) => sum + album.photos.length, 0);
    return {
      ...base,
      kicker: t("Ultimo album"),
      cover: latest.cover,
      title: latest.title,
      lines: [[latest.date ? eventDateText(latest) : "", photoCount(latest.photos.length)].filter(Boolean).join(" · ")],
      footer: `${t("{n} album", { n: albums.length })} · ${photoCount(total)}`,
    };
  }

  if (name === "contatti") return { ...base, lines: [SITE.email] };
  return base;
}

function menuPreviewHtml(content) {
  const { kicker, badge, image, cover, poster, avatar, title, lines = [], list = [], text, footer } = content;
  const picture = cover || (image ? miniUrl(image) : "");
  if (!picture && !avatar && !title && !lines.some(Boolean) && !list.length && !text) return "";
  return `
    ${picture ? `<div class="menu-preview-image${poster ? " is-poster" : ""}"><img src="${escapeHtml(picture)}" alt=""></div>` : ""}
    <div class="menu-preview-body">
      ${avatar ? `<img class="menu-preview-avatar" src="${escapeHtml(miniUrl(avatar))}" alt="">` : ""}
      <div>
        <p class="menu-preview-kicker">${escapeHtml(kicker)}${badge ? ` <span class="badge">${escapeHtml(badge)}</span>` : ""}</p>
        ${title ? `<p class="menu-preview-title">${escapeHtml(title)}</p>` : ""}
        ${lines.filter(Boolean).map((line) => `<p>${escapeHtml(line)}</p>`).join("")}
        ${list.length ? `<ul>${list.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul>` : ""}
        ${text ? `<p class="menu-preview-text">${inlineTextHtml(text)}</p>` : ""}
        ${footer ? `<p class="menu-preview-footer">${escapeHtml(footer)}</p>` : ""}
      </div>
    </div>`;
}

function initMenuPreviews() {
  const header = document.querySelector(".site-header");
  const links = [...document.querySelectorAll(".main-nav a[data-menu]")];
  if (!header || !links.length) return;

  const canHover = matchMedia("(hover: hover) and (pointer: fine)");
  const wide = matchMedia("(min-width: 64.01rem)");

  // Il riquadro sta fuori dall'intestazione: lì dentro "position: fixed"
  // seguirebbe l'intestazione invece della finestra (per via della sfocatura)
  const card = document.createElement("div");
  card.className = "menu-preview";
  card.setAttribute("aria-hidden", "true");   // solo un assaggio: il link dice già tutto
  document.body.append(card);
  // Immagine non trovata: resta il riquadro senza
  card.addEventListener("error", (event) =>
    event.target.closest?.(".menu-preview-image, .menu-preview-avatar")?.remove(), true);

  // I riquadri si preparano al primo passaggio sul menu (con le immagini,
  // così compaiono già pronte)
  let previews = null;
  const prepare = () => {
    if (previews) return;
    const items = MENU.map(localized);
    previews = links.map((link) => {
      const item = items[Number(link.dataset.menu)];
      const name = item?.href.match(/([^/]+)\.html$/)?.[1] ?? "";
      if (!item || item.preview === false || link.hasAttribute("aria-current")) return "";
      try {
        return menuPreviewHtml(menuPreviewContent(name, item));
      } catch (error) {
        console.warn(`Anteprima del menu "${item.label}":`, error);
        return "";
      }
    });
    previews.forEach((html) => html.match(/src="([^"]+)"/g)?.forEach((src) => {
      new Image().src = src.slice(5, -1).replace(/&amp;/g, "&");
    }));
  };

  let timer = 0;
  let current = null;

  function show(link) {
    const html = previews[links.indexOf(link)];
    if (!html) return hide(true);
    if (current !== link) card.innerHTML = html;
    current = link;
    // Sotto la voce, senza uscire dalla finestra
    const box = link.getBoundingClientRect();
    const width = card.offsetWidth;
    const center = box.left + box.width / 2;
    const left = Math.min(Math.max(12, center - width / 2), innerWidth - width - 12);
    card.style.left = `${left}px`;
    card.style.top = `${header.getBoundingClientRect().bottom + 10}px`;
    card.style.setProperty("--arrow", `${center - left}px`);
    card.classList.add("is-visible");
  }

  function hide(now = false) {
    clearTimeout(timer);
    const close = () => { card.classList.remove("is-visible"); current = null; };
    if (now) close();
    else timer = setTimeout(close, 120);
  }

  for (const link of links) {
    link.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse" || !canHover.matches || !wide.matches) return;
      prepare();
      clearTimeout(timer);
      // Già aperto su un'altra voce: passa subito alla nuova
      if (card.classList.contains("is-visible")) show(link);
      else timer = setTimeout(() => show(link), MENU_PREVIEW_DELAY);
    });
    link.addEventListener("pointerleave", () => hide());
    link.addEventListener("click", () => hide(true));
  }
  addEventListener("scroll", () => hide(true), { passive: true });
  addEventListener("resize", () => hide(true));
  addEventListener("blur", () => hide(true));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") hide(true);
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
    button.textContent = open ? t("Chiudi") : t("Menu");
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
initShortLinks();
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
initMenuPreviews();

// Temi di Natale e Pasqua (neve, petali, decorazioni): sono in un file a
// parte, src/scripts/stagioni.js, che si accende da solo nei giorni di festa.
// Si carica da qui, così non serve aggiungerlo a ogni pagina.
const seasonsScript = document.createElement("script");
seasonsScript.src = new URL("src/scripts/stagioni.js", SITE_ROOT).href;
document.body.append(seasonsScript);
