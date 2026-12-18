/**
 * Toma las miniaturas de la galería (public/demos/_capturas/<slug>.jpg).
 * Con el sitio corriendo (npm run dev):
 *
 *   node scripts/plantillas/capturas.mjs [http://localhost:3000] [slug ...]
 *
 * Requiere Playwright con Chromium instalado.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SALIDA = path.join(RAIZ, "public/demos/_capturas");
const [base = "http://localhost:3000", ...soloEstas] = process.argv.slice(2);
const plantillas = JSON.parse(fs.readFileSync(path.join(RAIZ, "src/lib/data/plantillas.generated.json"), "utf8"));

fs.mkdirSync(SALIDA, { recursive: true });
const navegador = await chromium.launch();
const pagina = await navegador.newPage({ viewport: { width: 1280, height: 960 }, deviceScaleFactor: 1 });
for (const p of plantillas) {
  if (soloEstas.length && !soloEstas.includes(p.slug)) continue;
  await pagina.goto(`${base}/demos/${p.slug}/index.html`, { waitUntil: "networkidle" });
  // Oculta el aviso de demo y espera las fuentes y la animación de entrada.
  await pagina.addStyleTag({ content: ".aviso-demo,.wa-flotante{display:none!important}" });
  await pagina.evaluate(() => document.fonts.ready);
  await pagina.waitForTimeout(900);
  await pagina.screenshot({ path: path.join(SALIDA, `${p.slug}.jpg`), type: "jpeg", quality: 72 });
  console.log("✓", p.slug);
}
await navegador.close();
