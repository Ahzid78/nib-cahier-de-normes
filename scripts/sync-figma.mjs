// Synchronise le site avec le fichier Figma du cahier de normes.
//   node sync-figma.mjs            → exporte les pages si le fichier Figma a changé, puis refait le PDF
//   node sync-figma.mjs --force    → exporte même si la version Figma n'a pas changé
//   node sync-figma.mjs --pdf-only → refait seulement le PDF à partir de pages/*.png
// Variable d'environnement requise (sauf --pdf-only) : FIGMA_TOKEN
import { readFile, writeFile, appendFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PDFDocument } from "pdf-lib";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const cfg = JSON.parse(await readFile(path.join(here, "figma-pages.json"), "utf8"));
const args = new Set(process.argv.slice(2));
const versionFile = path.join(root, ".figma-version");
const pageFile = (i) => path.join(root, "pages", String(i + 1).padStart(2, "0") + ".png");

async function setOutput(name, value) {
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `${name}=${value}\n`);
}

async function figma(endpoint) {
  const res = await fetch("https://api.figma.com/v1" + endpoint, {
    headers: { "X-Figma-Token": process.env.FIGMA_TOKEN },
  });
  if (!res.ok) throw new Error(`Figma API ${res.status} sur ${endpoint} : ${await res.text()}`);
  return res.json();
}

async function download(url, dest, tries = 3) {
  for (let t = 1; ; t++) {
    const res = await fetch(url);
    if (res.ok) return writeFile(dest, Buffer.from(await res.arrayBuffer()));
    if (t >= tries) throw new Error(`Téléchargement impossible (${res.status}) : ${dest}`);
    await new Promise((r) => setTimeout(r, 2000 * t));
  }
}

async function exportPages() {
  if (!process.env.FIGMA_TOKEN) throw new Error("FIGMA_TOKEN manquant (secret GitHub non configuré ?)");

  const meta = await figma(`/files/${cfg.fileKey}?depth=1`);
  const current = `${meta.version} ${meta.lastModified}`;
  const previous = existsSync(versionFile) ? (await readFile(versionFile, "utf8")).trim() : "";
  console.log(`Fichier Figma « ${meta.name} » — modifié le ${meta.lastModified}`);
  if (current === previous && !args.has("--force")) {
    console.log("Aucune modification dans Figma depuis la dernière synchro : rien à faire.");
    await setOutput("changed", "false");
    return false;
  }

  const ids = cfg.frames.join(",");
  const { images, err } = await figma(`/images/${cfg.fileKey}?ids=${encodeURIComponent(ids)}&format=png&scale=${cfg.scale}`);
  if (err) throw new Error("Export Figma : " + err);
  const missing = cfg.frames.filter((id) => !images[id]);
  if (missing.length) throw new Error("Frames introuvables dans Figma : " + missing.join(", ") + " (mettre à jour scripts/figma-pages.json)");

  for (const [i, id] of cfg.frames.entries()) {
    await download(images[id], pageFile(i));
    console.log(`  ✓ page ${String(i + 1).padStart(2, "0")} (${id})`);
  }
  await writeFile(versionFile, current + "\n");
  await setOutput("changed", "true");
  return true;
}

async function buildPdf() {
  const doc = await PDFDocument.create();
  doc.setTitle("Cahier de normes graphiques — Nova Inspection Bâtiment");
  doc.setAuthor("Nova Inspection Bâtiment");
  for (let i = 0; i < cfg.frames.length; i++) {
    const img = await doc.embedPng(await readFile(pageFile(i)));
    const page = doc.addPage([960, 540]);
    page.drawImage(img, { x: 0, y: 0, width: 960, height: 540 });
  }
  const out = path.join(root, "assets", "NIB-cahier-de-normes.pdf");
  await writeFile(out, await doc.save());
  console.log(`  ✓ PDF régénéré (${cfg.frames.length} pages)`);
}

try {
  if (args.has("--pdf-only") || (await exportPages())) await buildPdf();
} catch (e) {
  console.error("✗ " + e.message);
  process.exit(1);
}
