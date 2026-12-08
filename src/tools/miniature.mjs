/* =====================================================================
   IMPRONTE DELLE MINIATURE
   Per sapere se una miniatura è ancora quella giusta, in
   miniature/.impronte.json c'è, per ogni miniatura, l'"impronta" della
   foto da cui è stata fatta: un codice calcolato dal contenuto del file.
   Se la foto cambia (anche sostituita con lo stesso nome) l'impronta
   cambia e la miniatura va rifatta. Funziona anche su GitHub, dove le
   date dei file non dicono niente (ogni volta sono quelle del momento in
   cui il sito viene scaricato).

   Usato da crea-miniature.mjs (che scrive le impronte) e da
   genera-pagine-eventi.mjs (che controlla quali miniature valgono).
   ===================================================================== */

import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

/** Il file con le impronte, dentro miniature/ (il punto davanti lo
    nasconde: su Aruba non si apre, vedi .htaccess). */
export const IMPRONTE = ".impronte.json";

/** Impronta del contenuto di un file. */
export const fileHash = (path) => createHash("sha1").update(readFileSync(path)).digest("hex");

/** Le impronte salvate: { versione, foto: { "miniature/…": impronta } }. */
export function readImpronte(miniRoot) {
  try {
    const data = JSON.parse(readFileSync(join(miniRoot, IMPRONTE), "utf8"));
    return { versione: data.versione ?? "", foto: data.foto ?? {} };
  } catch {
    return { versione: "", foto: {} };
  }
}

export function writeImpronte(miniRoot, versione, foto) {
  const sorted = Object.fromEntries(Object.entries(foto).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(join(miniRoot, IMPRONTE), `${JSON.stringify({ versione, foto: sorted }, null, 1)}\n`);
}
