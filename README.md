# Sito di Futuro in Musica

Sito statico: niente da installare, basta caricare la cartella su un
qualsiasi hosting (Cloudflare Pages, GitHub Pages, Netlify…).

## Struttura delle cartelle

```
index.html            pagina iniziale (deve restare qui, nella cartella principale)
favicon.svg           icona del sito
fonts/                caratteri tipografici
photos/               tutte le foto (album, volantini, ritratti, foto della home)
src/
  pages/              le altre pagine (concerti.html, galleria.html, …)
  scripts/data.js     i DATI del sito: di solito si modifica solo questo
  scripts/site.js     il codice che costruisce le pagine
  style/style.css     lo stile (colori, caratteri, impaginazione)
  tools/              strumento per creare gli album (non fa parte del sito)
```

## Cosa modificare

| Per cambiare…                         | apri                                        |
|---------------------------------------|---------------------------------------------|
| nome, email, chiave del modulo        | `src/scripts/data.js` → `SITE`              |
| voci del menu                         | `src/scripts/data.js` → `MENU`              |
| concerti e volantini                  | `src/scripts/data.js` → `CONCERTS`          |
| componenti                            | `src/scripts/data.js` → `PLAYERS`           |
| attività (ensemble jazz, …)           | `src/scripts/data.js` → `ACTIVITIES`        |
| album e foto della galleria           | `src/scripts/data.js` → `GALLERY` + cartelle in `photos/` |
| foto grande della pagina iniziale     | sostituisci `photos/orchestra.jpg`          |
| direttore e maestro                   | `src/pages/componenti.html`                 |
| testi di storia, associazione, contatti | il file `.html` in `src/pages/`           |
| informativa privacy                   | `src/pages/privacy.html`                    |
| colori e caratteri                    | `src/style/style.css`, sezione 1            |

I concerti passati si spostano da soli in "Concerti passati".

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
HTML** di `src/pages/` (es. le foto del direttore in `componenti.html`):
lì il percorso parte dalla pagina, quindi va scritto
`../../photos/nome-foto.jpg`. In `index.html`, che sta nella cartella
principale, basta `photos/nome-foto.jpg`.

Attenzione a maiuscole e minuscole: su internet `Foto.JPG` e `foto.jpg`
sono file diversi. Se una foto non si trova, al suo posto compare la
scritta "Foto non trovata".

## Volantini dei concerti

Metti il volantino in `photos/Volantini/` e scrivi il percorso nel campo
`poster` del concerto. Compare come miniatura nella scheda del concerto:
cliccandola si ingrandisce, e sotto c'è il link "Scarica il volantino".
Va bene anche un PDF: in quel caso compare solo il link.

## Galleria

- Un album per evento, ognuno con la sua cartella dentro `photos/`.
- Per non scrivere a mano i nomi dei file, apri nel browser
  `src/tools/elenco-foto.html`, scegli la cartella, controlla il
  percorso proposto (aggiungi le sottocartelle, es.
  `photos/Trasferte/2023Weilburg/`) e copia il testo dentro `GALLERY`.
- Dentro un album le foto compaiono a gruppi di 24 mentre si scorre.
  Per cambiare il numero, in `site.js` cerca `PHOTOS_PER_BATCH`.
- **Peso delle foto**: riducile prima di caricarle (lato lungo 2000
  pixel basta), ad esempio con Anteprima su Mac (Strumenti → Regola
  dimensioni). La galleria sarà molto più veloce.

## Informativa privacy

`src/pages/privacy.html` è un **modello da completare**: sostituisci le
parti tra [parentesi quadre] e fai controllare il testo da chi segue
l'associazione. Se il sito va su Cloudflare, indica Cloudflare come
servizio di hosting.

I caratteri tipografici sono nella cartella `fonts/` invece che su
Google Fonts, così il sito non invia a Google gli indirizzi IP dei
visitatori.

## Come è fatto

- Intestazione, menu e piè di pagina non sono scritti nelle pagine
  `.html`: li costruisce `site.js` usando `SITE` e `MENU` di `data.js`.
- Per creare una pagina nuova, copia ad esempio `src/pages/storia.html`,
  cambia titolo e contenuto dentro `<main>`, poi aggiungila a `MENU`
  come `src/pages/nome-pagina.html`.
