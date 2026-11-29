// Capturas de tela das páginas públicas (celular e computador).
// Uso: BASE_URL=https://... node .github/scripts/capturas.mjs
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const base = (process.env.BASE_URL || "https://convidata.com.br").replace(/\/+$/, "");
const pages = (process.env.PAGES || "/,/entrar,/entrar?modo=cadastro,/c/aniversario-rodrigo-haynan-j9cn,/c/theo-rhaian").split(",");
const viewports = [
  { name: "celular", width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
  { name: "computador", width: 1366, height: 900, deviceScaleFactor: 1 },
];

mkdirSync("capturas", { recursive: true });
const browser = await chromium.launch();
for (const viewport of viewports) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: viewport.deviceScaleFactor,
    isMobile: Boolean(viewport.isMobile),
    hasTouch: Boolean(viewport.hasTouch),
    locale: "pt-BR",
    reducedMotion: "reduce",
  });
  for (const path of pages) {
    const page = await context.newPage();
    const slug = path.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "inicio";
    try {
      await page.goto(base + path, { waitUntil: "networkidle", timeout: 60000 });
      await page.waitForTimeout(800);
      await page.screenshot({ path: `capturas/${viewport.name}-${slug}.png`, fullPage: true });
      console.log("ok", viewport.name, path);
    } catch (error) {
      console.log("falhou", viewport.name, path, String(error).slice(0, 200));
    }
    await page.close();
  }
  await context.close();
}
await browser.close();
