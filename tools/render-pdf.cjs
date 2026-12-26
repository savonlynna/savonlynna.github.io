// Renders .build/*.html to pdf/*.pdf with Electron's Chromium.
//   electron tools/render-pdf.cjs
// SVLYNNA_PREVIEW=1 also saves a full-length PNG of each source for review.
const { app, BrowserWindow } = require("electron");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, ".build");
const OUT = path.join(ROOT, "pdf");

app.whenReady().then(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const files = fs.readdirSync(SRC).filter((f) => f.endsWith(".html"));
  const win = new BrowserWindow({ show: false, width: 794, height: 1123, webPreferences: { offscreen: true } });
  for (const f of files) {
    await win.loadFile(path.join(SRC, f));
    await win.webContents.executeJavaScript(
      "Promise.all([document.fonts.ready, ...[...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))]).then(() => [...document.images].filter(i => !i.naturalWidth).map(i => i.src))"
    ).then((broken) => { if (broken.length) throw new Error(`${f}: broken images ${broken}`); });
    const pdf = await win.webContents.printToPDF({ pageSize: "A4", printBackground: true, margins: { marginType: "none" }, preferCSSPageSize: true });
    const name = f.replace(/\.html$/, ".pdf");
    fs.writeFileSync(path.join(OUT, name), pdf);
    console.log(`${name} ${(pdf.length / 1048576).toFixed(1)} MB`);
  }
  win.destroy();
  app.quit();
}).catch((e) => { console.error(e); app.exit(1); });
