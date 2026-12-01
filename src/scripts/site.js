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


/* ---------- Concerti ---------- */

/** Volantino del concerto: miniatura cliccabile (immagine) oppure solo link (PDF). */
function concertPoster(concert) {
  if (!concert.poster) return { thumbnail: "", link: "" };

  const src = escapeHtml(siteUrl(concert.poster));
  const isPdf = /\.pdf$/i.test(concert.poster);
  const link = `<a class="text-link poster-link" href="${src}" download>${isPdf ? "Volantino (PDF)" : "Scarica il volantino"}</a>`;
  if (isPdf) return { thumbnail: "", link };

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
  const bookButton = concert.link && !past
    ? `<a class="btn btn-outline" href="${escapeHtml(concert.link)}">Prenota</a>`
    : "";
  const actions = bookButton || poster.link
    ? `<div class="concert-actions">${bookButton}${poster.link}</div>`
    : "";

  return `
    <article class="${classes}">
      <time class="concert-date" datetime="${escapeHtml(concert.date)}">
        <span class="day">${date.getDate()}</span>
        <span class="month">${MONTHS[date.getMonth()]}</span>
        <span class="year">${date.getFullYear()}</span>
      </time>
      <div class="concert-body">
        <p class="concert-meta">${badge}${weekdayFormat.format(date)} · ore ${escapeHtml(concert.time)}</p>
        <h3>${escapeHtml(concert.title)}</h3>
        <p class="concert-place">${escapeHtml(concert.place)}</p>
        <p class="concert-program">${escapeHtml(concert.program)}</p>
        ${actions}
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
    const card = event.target.closest(".concert");
    card.classList.remove("has-poster");
    card.querySelector(".concert-poster")?.remove();
    card.querySelector(".poster-link")?.remove();
  }, true);
}

function initConcerts() {
  const today = todayISO();
  const upcoming = CONCERTS
    .filter((c) => c.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  const past = CONCERTS
    .filter((c) => c.date < today)
    .sort((a, b) => b.date.localeCompare(a.date));

  const noConcerts = `
    <p class="empty-note">Il prossimo concerto verrà annunciato presto.
    <a href="${pageUrl("contatti.html")}">Scrivici</a> per restare aggiornato.</p>`;

  const nextList = byId("next");
  if (nextList) {
    nextList.innerHTML = upcoming.length
      ? upcoming.map((c, i) => concertCard(c, { featured: i === 0 })).join("")
      : noConcerts;
  }

  const pastList = byId("past");
  if (pastList) {
    pastList.innerHTML = past.map((c) => concertCard(c, { past: true })).join("");
    // Nasconde il titolo "Concerti passati" se non ce ne sono
    byId("past-section")?.toggleAttribute("hidden", past.length === 0);
  }

  const homeNext = byId("home-next");
  if (homeNext) {
    homeNext.innerHTML = upcoming.length ? concertCard(upcoming[0], { featured: true }) : noConcerts;
  }

  [nextList, pastList, homeNext].filter(Boolean).forEach(enablePosters);
}


/* ---------- Componenti ---------- */

function initPlayers() {
  const container = byId("players");
  if (!container) return;

  container.innerHTML = Object.entries(PLAYERS).map(([section, players]) => `
    <section class="section-card">
      <h3>${escapeHtml(section)} <span class="count">${players.length}</span></h3>
      <ul>
        ${players.map((p) => `
          <li>
            <span class="player-name">${escapeHtml(p.name)}</span>
          </li>`).join("")}
      </ul>
    </section>`).join("");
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

/** "Concerto di Natale 2025" → "concerto-di-natale-2025" */
function slugify(text) {
  return text
    .toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "")  // toglie gli accenti
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Prepara gli album di data.js: percorsi completi, copertina, ordine. */
function prepareAlbums() {
  const usedIds = new Set();

  const albums = GALLERY.map((album) => {
    const photos = (album.photos ?? []).map((photo) => {
      const { file, caption = "" } = typeof photo === "string" ? { file: photo } : photo;
      return { src: siteUrl(album.folder + file), caption };
    });

    // Indirizzo dell'album: titolo + anno, reso unico se serve
    let id = slugify(`${album.title} ${album.date?.slice(0, 4) ?? ""}`);
    while (usedIds.has(id)) id += "-2";
    usedIds.add(id);

    return {
      ...album,
      id,
      photos,
      cover: album.cover ? siteUrl(album.folder + album.cover) : photos[0]?.src ?? "",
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
  return album.date ? `${longDateFormat.format(parseDate(album.date))} · ${countText}` : countText;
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
      gallery.innerHTML = `<div class="album-grid">${albums.map(albumCard).join("")}</div>`;
      document.title = pageTitle;
    }
  }

  render();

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

  // Foto scaricata: compare con una dissolvenza (vedi .is-loaded in style.css)
  gallery.addEventListener("load", (event) => {
    if (event.target.tagName === "IMG") event.target.classList.add("is-loaded");
  }, true);

  // Foto non trovata (nome del file sbagliato?): mostra un riquadro al suo posto
  gallery.addEventListener("error", (event) => {
    if (event.target.tagName !== "IMG") return;
    const container = event.target.closest(".zoom, .album-cover");
    container?.classList.add("is-missing");
    if (container?.matches(".zoom")) container.disabled = true;
    event.target.remove();
  }, true);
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

    return `
      <article class="activity">
        <div class="activity-media">${media}</div>
        <div class="activity-body">
          <h2>${escapeHtml(activity.title)}</h2>
          <p>${escapeHtml(activity.description)}</p>
          ${details ? `<ul class="activity-details">${details}</ul>` : ""}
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
    .querySelectorAll(".concert, .timeline li, .section-card, .contacts .card, .activity, .reveal-me")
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
initHero();
initSiteInfo();
initConcerts();
initPlayers();
initGallery();
initActivities();
initContactForm();
initRevealOnScroll();
initMobileMenu();
