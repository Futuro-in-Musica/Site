/* =====================================================================
   TOGLI LA POSIZIONE GPS DALLE FOTO
   Toglie dalle foto i dati nascosti del luogo in cui sono state
   scattate. L'immagine resta identica: si cancella solo la posizione.

   Dalla cartella principale del sito:
       node src/tools/togli-gps.mjs                 tutte le foto in photos/
       node src/tools/togli-gps.mjs photos/Galleria solo una cartella
   Poi salva le foto modificate su GitHub, come per ogni altra modifica.

   Serve solo Node.js, nessun pacchetto da installare.
   ===================================================================== */

import { existsSync, statSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { listPhotos, removeGpsFromFile } from "./gps.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const targets = process.argv.slice(2).length ? process.argv.slice(2) : [resolve(ROOT, "photos")];

const photos = targets.flatMap((target) => {
  if (!existsSync(target)) {
    console.log(`⚠ ${target} non esiste.`);
    return [];
  }
  return statSync(target).isDirectory() ? listPhotos(target) : [resolve(target)];
});

const cleaned = photos.filter((path) => {
  try {
    return removeGpsFromFile(path);
  } catch (error) {
    console.log(`⚠ ${relative(process.cwd(), path)}: non riesco a modificarla (${error.message}).`);
    return false;
  }
});

console.log(`Foto controllate: ${photos.length}.`);
if (cleaned.length) {
  console.log(`Posizione GPS tolta da ${cleaned.length} foto:`);
  cleaned.forEach((path) => console.log(`  ${relative(process.cwd(), path)}`));
  console.log("Ora salva queste foto su GitHub.");
} else {
  console.log("Nessuna foto contiene la posizione GPS.");
}
