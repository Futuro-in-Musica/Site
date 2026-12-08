/* =====================================================================
   CREA LE MINIATURE DELLE FOTO
   Per ogni foto di photos/ crea una copia piccola e leggera (lato lungo
   800 pixel) nella cartella miniature/, con lo stesso percorso. Il sito
   mostra subito la miniatura e poi, quando si apre la foto, la sostituisce
   con l'originale: le pagine si caricano molto più in fretta.

   Di solito lo lancia GitHub da solo, a ogni modifica delle foto (vedi
   .github/workflows/crea-miniature.yml). Si può lanciare anche sul
   computer, dalla cartella principale del sito:
       node src/tools/crea-miniature.mjs
   Rifà solo le miniature che mancano o delle foto cambiate (anche
   sostituite con lo stesso nome), e cancella quelle delle foto tolte.

       node src/tools/crea-miniature.mjs --conta
   scrive solo quante miniature ci sono da fare, senza crearle (lo usa
   GitHub per installare ImageMagick solo quando serve).

   Serve solo Node.js, nessun pacchetto da installare: per rimpicciolire
   le foto usa "sips", che c'è già su ogni Mac. Su Windows e Linux (e su
   GitHub) usa ImageMagick (https://imagemagick.org).
   ===================================================================== */

import { readFileSync, existsSync, statSync, mkdirSync, rmSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { execFile, execFileSync } from "node:child_process";
import { promisify } from "node:util";
import { availableParallelism } from "node:os";
import vm from "node:vm";
import { listPhotos, removeGpsFromFile } from "./gps.mjs";
import { IMPRONTE, fileHash, readImpronte, writeImpronte } from "./miniature.mjs";

/** Lato lungo delle miniature, in pixel. */
const SIZE = 800;
/** Qualità del JPG, da 1 a 100: più è bassa, più la miniatura è leggera. */
const QUALITY = 70;
// Se cambiano misura o qualità, tutte le miniature si rifanno da sole
const VERSION = `${SIZE}px-q${QUALITY}`;

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const MINI_ROOT = join(ROOT, "miniature");
const run = promisify(execFile);

// Le regole sui percorsi delle miniature sono in shared.js, come per il sito
const context = vm.createContext({ console, Intl, URL });
for (const file of ["src/scripts/data.js", "src/scripts/shared.js"]) {
  vm.runInContext(readFileSync(join(ROOT, file), "utf8"), context, { filename: file });
}
const miniPath = vm.runInContext("miniPath", context);

/** "photos/Galleria/a.jpg" (con le barre "/" anche su Windows) */
const sitePath = (path) => relative(ROOT, path).split(sep).join("/");

/* ---------- Il programma che rimpicciolisce le foto ---------- */

function works(command, args) {
  try {
    execFileSync(command, args, { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function findResizer() {
  if (process.platform === "darwin" && existsSync("/usr/bin/sips")) {
    return async (from, to) => {
      // -Z rimpicciolisce tenendo le proporzioni; le foto già piccole
      // diventano solo JPG, senza ingrandirle
      const { stdout } = await run("sips", ["-g", "pixelWidth", "-g", "pixelHeight", from]);
      const width = Number(stdout.match(/pixelWidth:\s*(\d+)/)?.[1] ?? Infinity);
      const height = Number(stdout.match(/pixelHeight:\s*(\d+)/)?.[1] ?? Infinity);
      const args = ["-s", "format", "jpeg", "-s", "formatOptions", String(QUALITY)];
      if (Math.max(width, height) > SIZE) args.push("-Z", String(SIZE));
      await run("sips", [...args, from, "--out", to]);
    };
  }
  // ImageMagick 7 ("magick") oppure 6 ("convert", ma non su Windows,
  // dove "convert" è un altro programma)
  const magick = works("magick", ["-version"]) ? "magick"
    : process.platform !== "win32" && works("convert", ["-version"]) ? "convert"
    : null;
  if (magick) {
    return (from, to) => run(magick, [
      // auto-orient: gira la foto come la mostra il telefono; il ">" vuol
      // dire "solo se è più grande"; strip toglie i dati nascosti (anche il GPS)
      from, "-auto-orient", "-resize", `${SIZE}x${SIZE}>`, "-strip",
      "-background", "white", "-flatten", "-quality", String(QUALITY), `jpg:${to}`,
    ]);
  }
  return null;
}

/* ---------- Miniature da creare ---------- */

const photos = listPhotos(join(ROOT, "photos"))
  .map((path) => ({ path, mini: miniPath(sitePath(path)) }))
  .filter(({ mini }) => mini);

const saved = readImpronte(MINI_ROOT);
const known = saved.versione === VERSION ? saved.foto : {};
const impronte = {};
const made = [];
const failed = [];

// Quelle fatte dalla stessa foto (stessa impronta) non serve rifarle
const todo = photos.map((photo) => ({ ...photo, hash: fileHash(photo.path) })).filter(({ mini, hash }) => {
  if (existsSync(join(ROOT, mini)) && known[mini] === hash) {
    impronte[mini] = hash;
    return false;
  }
  return true;
});

if (process.argv.includes("--conta")) {
  console.log(todo.length);
  process.exit(0);
}

const resize = todo.length ? findResizer() : null;
if (todo.length && !resize) {
  console.log("Non trovo un programma per rimpicciolire le foto: sul Mac serve \"sips\" (c'è già),");
  console.log("su Windows o Linux installa ImageMagick (https://imagemagick.org) e riprova.");
  process.exit(1);
}

async function makeMini({ path, mini, hash }) {
  const target = join(ROOT, mini);
  try {
    mkdirSync(dirname(target), { recursive: true });
    await resize(path, target);
    removeGpsFromFile(target);
    impronte[mini] = hash;
    made.push(mini);
  } catch (error) {
    rmSync(target, { force: true });
    failed.push(`${sitePath(path)} (${String(error.stderr || error.message).trim().split("\n")[0]})`);
  }
}

// Più foto alla volta, una per ogni processore del computer
const queue = [...todo];
await Promise.all(Array.from({ length: availableParallelism() }, async () => {
  while (queue.length) await makeMini(queue.shift());
}));

/* ---------- Miniature di foto che non ci sono più ---------- */

const wanted = new Set(photos.map(({ mini }) => mini));
const removed = [];
function removeOld(dir) {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (dir === MINI_ROOT && name === IMPRONTE) continue;
    if (statSync(path).isDirectory()) {
      removeOld(path);
      if (!readdirSync(path).length) rmSync(path, { recursive: true });
    } else if (!wanted.has(sitePath(path))) {
      rmSync(path);
      if (!name.startsWith(".")) removed.push(sitePath(path));
    }
  }
}
removeOld(MINI_ROOT);
if (photos.length) {
  mkdirSync(MINI_ROOT, { recursive: true });
  writeImpronte(MINI_ROOT, VERSION, impronte);
}

/* ---------- Riepilogo ---------- */

const list = (items) => items.sort().slice(0, 20).map((item) => `  ${item}`).join("\n")
  + (items.length > 20 ? `\n  … e altre ${items.length - 20}` : "");

console.log(`Foto controllate: ${photos.length}.`);
console.log(made.length ? `Miniature create o aggiornate: ${made.length}\n${list(made)}` : "Tutte le miniature erano già pronte.");
if (removed.length) console.log(`Miniature tolte (la foto non c'è più): ${removed.length}\n${list(removed)}`);
if (failed.length) console.log(`⚠ Non riesco a rimpicciolire ${failed.length} foto (il sito mostrerà l'originale):\n${list(failed)}`);
if (!process.env.GITHUB_ACTIONS && (made.length || removed.length)) console.log("Ora salva la cartella miniature/ su GitHub.");
