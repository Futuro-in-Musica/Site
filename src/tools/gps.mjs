/* =====================================================================
   POSIZIONE GPS NELLE FOTO
   Le foto scattate col telefono di solito contengono, nascosti, i dati
   del luogo in cui sono state scattate (latitudine e longitudine). Sul
   sito chiunque potrebbe leggerli scaricando la foto.

   Qui ci sono le funzioni che li trovano e li tolgono, usate da
   genera-pagine-eventi.mjs (che avvisa) e da togli-gps.mjs (che li toglie).
   Vale per foto JPG, PNG e WebP; l'immagine non viene toccata, si
   cancellano solo i dati della posizione (il file resta lungo uguale).
   ===================================================================== */

import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

export const GPS_EXTENSIONS = /\.(jpe?g|png|webp)$/i;

/* ---------- Dove stanno i dati nascosti nei tre formati ---------- */

// Restituisce le parti del file che contengono dati EXIF ("tiff") o XMP.
// Per i PNG indica anche dove ricalcolare il codice di controllo (crc).
function metadataBlocks(buf) {
  const blocks = [];

  if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    // JPEG: una serie di blocchi FF xx + lunghezza, fino all'immagine (FF DA)
    let pos = 2;
    while (pos + 4 <= buf.length) {
      if (buf[pos] !== 0xff) break;
      const marker = buf[pos + 1];
      if (marker === 0xff) { pos++; continue; }
      if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) { pos += 2; continue; }
      if (marker === 0xda || marker === 0xd9) break;
      const length = buf.readUInt16BE(pos + 2);
      const start = pos + 4;
      const end = Math.min(pos + 2 + length, buf.length);
      if (marker === 0xe1) {
        if (buf.toString("latin1", start, start + 6) === "Exif\0\0") {
          blocks.push({ kind: "tiff", start: start + 6, end });
        } else if (buf.toString("latin1", start, start + 29).startsWith("http://ns.adobe.com/x")) {
          blocks.push({ kind: "xmp", start, end });
        }
      }
      pos = end;
    }
  } else if (buf.length > 8 && buf.toString("latin1", 1, 4) === "PNG") {
    // PNG: blocchi lunghezza + tipo + dati + crc
    let pos = 8;
    while (pos + 12 <= buf.length) {
      const length = buf.readUInt32BE(pos);
      const type = buf.toString("latin1", pos + 4, pos + 8);
      const start = pos + 8;
      const end = start + length;
      if (end + 4 > buf.length) break;
      const crc = { from: pos + 4, at: end };
      if (type === "eXIf") blocks.push({ kind: "tiff", start, end, crc });
      else if (type === "iTXt" && buf.toString("latin1", start, start + 18) === "XML:com.adobe.xmp\0") {
        blocks.push({ kind: "xmp", start, end, crc });
      }
      if (type === "IEND") break;
      pos = end + 4;
    }
  } else if (buf.length > 12 && buf.toString("latin1", 0, 4) === "RIFF" && buf.toString("latin1", 8, 12) === "WEBP") {
    // WebP: blocchi tipo + lunghezza + dati (lunghezza pari)
    let pos = 12;
    while (pos + 8 <= buf.length) {
      const type = buf.toString("latin1", pos, pos + 4);
      const length = buf.readUInt32LE(pos + 4);
      const start = pos + 8;
      const end = Math.min(start + length, buf.length);
      if (type === "EXIF") {
        const skip = buf.toString("latin1", start, start + 6) === "Exif\0\0" ? 6 : 0;
        blocks.push({ kind: "tiff", start: start + skip, end });
      } else if (type === "XMP ") {
        blocks.push({ kind: "xmp", start, end });
      }
      pos = start + length + (length % 2);
    }
  }
  return blocks;
}

/* ---------- EXIF: la tabella GPS ---------- */

const TYPE_SIZE = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8, 13: 4 };
const GPS_POINTER = 0x8825;
const GPS_LATITUDE = 0x0002;
const GPS_LONGITUDE = 0x0004;

// Legge la tabella GPS dentro un blocco EXIF. Restituisce null se non c'è.
function gpsTable(buf, block) {
  const { start: base, end } = block;
  if (end - base < 8) return null;
  const order = buf.toString("latin1", base, base + 2);
  if (order !== "II" && order !== "MM") return null;
  const le = order === "II";
  const u16 = (at) => (le ? buf.readUInt16LE(at) : buf.readUInt16BE(at));
  const u32 = (at) => (le ? buf.readUInt32LE(at) : buf.readUInt32BE(at));
  if (u16(base + 2) !== 42) return null;

  const readEntries = (offset) => {
    const at = base + offset;
    if (offset < 8 || at + 2 > end) return null;
    const count = u16(at);
    if (at + 2 + count * 12 > end) return null;
    return Array.from({ length: count }, (_, i) => {
      const entry = at + 2 + i * 12;
      const type = u16(entry + 2);
      const size = (TYPE_SIZE[type] ?? 1) * u32(entry + 4);
      const valueAt = size <= 4 ? entry + 8 : base + u32(entry + 8);
      const valid = size <= 4 || (valueAt >= base && valueAt + size <= end);
      return { tag: u16(entry), entry, valueAt, size: valid ? size : 0 };
    });
  };

  const ifd0 = readEntries(u32(base + 4));
  const pointer = ifd0?.find((entry) => entry.tag === GPS_POINTER);
  if (!pointer) return null;
  const offset = u32(pointer.entry + 8);
  const entries = readEntries(offset);
  if (!entries) return null;
  return { at: base + offset, entries };
}

const hasData = (buf, entry) => buf.subarray(entry.valueAt, entry.valueAt + entry.size).some((byte) => byte !== 0);

function tiffHasGps(buf, block) {
  const table = gpsTable(buf, block);
  return Boolean(table?.entries.some((entry) =>
    (entry.tag === GPS_LATITUDE || entry.tag === GPS_LONGITUDE) && hasData(buf, entry)));
}

// Svuota la tabella GPS: azzera i valori e lascia una tabella con 0 voci
// (valida per tutti i programmi). Niente si sposta, il resto resta uguale.
function tiffRemoveGps(buf, block) {
  const table = gpsTable(buf, block);
  if (!table?.entries.length) return false;
  for (const entry of table.entries) {
    if (entry.size > 4) buf.fill(0, entry.valueAt, entry.valueAt + entry.size);
    buf.fill(0, entry.entry, entry.entry + 12);
  }
  buf.fill(0, table.at, table.at + 2); // numero di voci = 0
  return true;
}

/* ---------- XMP: testo con exif:GPSLatitude, exif:GPSLongitude… ---------- */

const XMP_POSITION = /exif:GPS(?:Dest)?(?:Latitude|Longitude)\s*(?:=\s*(["'])[^"']*\d[^"']*\1|>[^<]*\d[^<]*<)/;
const XMP_GPS_ATTRIBUTE = /(exif:GPS\w+\s*=\s*)(["'])([^"']*)\2/g;
const XMP_GPS_ELEMENT = /(<(exif:GPS\w+)>)([^<]*)(<\/\2>)/g;

const xmpText = (buf, block) => buf.toString("latin1", block.start, block.end);
const xmpHasGps = (buf, block) => XMP_POSITION.test(xmpText(buf, block));

// Sostituisce i valori con spazi della stessa lunghezza: il file resta valido.
function xmpRemoveGps(buf, block) {
  const text = xmpText(buf, block);
  const blank = (value) => " ".repeat(value.length);
  const cleaned = text
    .replace(XMP_GPS_ATTRIBUTE, (_, name, quote, value) => `${name}${quote}${blank(value)}${quote}`)
    .replace(XMP_GPS_ELEMENT, (_, open, __, value, close) => `${open}${blank(value)}${close}`);
  if (cleaned === text) return false;
  buf.write(cleaned, block.start, "latin1");
  return true;
}

/* ---------- PNG: codice di controllo dei blocchi ---------- */

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function fixPngCrc(buf, crc) {
  let c = 0xffffffff;
  for (let i = crc.from; i < crc.at; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  buf.writeUInt32BE((c ^ 0xffffffff) >>> 0, crc.at);
}

/* ---------- Funzioni usate dagli altri script ---------- */

/** true se il contenuto del file contiene una posizione GPS. */
export function hasGps(buf) {
  return metadataBlocks(buf).some((block) =>
    block.kind === "tiff" ? tiffHasGps(buf, block) : xmpHasGps(buf, block));
}

/** Toglie la posizione GPS modificando buf. true se ha cambiato qualcosa. */
export function removeGps(buf) {
  let changed = false;
  for (const block of metadataBlocks(buf)) {
    const done = block.kind === "tiff" ? tiffRemoveGps(buf, block) : xmpRemoveGps(buf, block);
    if (done && block.crc) fixPngCrc(buf, block.crc);
    changed ||= done;
  }
  return changed;
}

/** Elenca tutte le foto in una cartella e nelle sue sottocartelle. */
export function listPhotos(dir) {
  let entries;
  try { entries = readdirSync(dir); } catch { return []; }
  return entries.filter((name) => !name.startsWith(".")).sort().flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return listPhotos(path);
    return GPS_EXTENSIONS.test(name) ? [path] : [];
  });
}

/** Le foto (percorsi) che contengono la posizione GPS. */
export function photosWithGps(paths) {
  return paths.filter((path) => {
    try { return hasGps(readFileSync(path)); } catch { return false; }
  });
}

/** Toglie la posizione GPS da un file. true se il file è stato modificato. */
export function removeGpsFromFile(path) {
  const buf = readFileSync(path);
  if (!hasGps(buf)) return false;
  removeGps(buf);
  writeFileSync(path, buf);
  return true;
}
