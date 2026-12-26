// Builds the gallery (index.html) and the HTML sources for the project PDFs.
//   node tools/build.mjs            -> index.html, assets/, .build/*.html
//   then: electron tools/render-pdf.cjs -> pdf/*.pdf
import { projects, SITE, GH } from "./projects.mjs";
import { mkdirSync, copyFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const UPWORK = resolve(ROOT, ".."); // D:\git\upwork, holds the five project folders

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const repoUrl = (p) => `${GH}/${p.repo}`;
const dlUrl = (p) => `${GH}/${p.repo}/releases/latest/download/${p.exe}`;
const pdfName = (p) => `${p.repo}.pdf`;

// 1. copy the screenshots each project uses
for (const p of projects) {
  const dir = join(ROOT, "assets", p.id);
  mkdirSync(dir, { recursive: true });
  for (const [file] of p.shots) {
    const src = join(UPWORK, p.dir, "screenshots", file);
    if (!existsSync(src)) throw new Error(`missing screenshot ${src}`);
    copyFileSync(src, join(dir, file));
  }
}

const FONT = {
  head: `"Bahnschrift", "DIN Alternate", "Roboto Condensed", "Arial Narrow", sans-serif`,
  body: `"Segoe UI Variable Text", "Segoe UI", system-ui, -apple-system, sans-serif`,
};

// ---------------------------------------------------------------- gallery
function gallery(prefix) {
  const a = (p, f) => `${prefix}assets/${p.id}/${f}`;
  const rail = projects
    .map(
      (p) => `
      <li><a href="#${p.id}" style="--band:${p.color.band};--mark:${p.color.mark}">
        <img src="${a(p, p.shots[0][0])}" alt="" loading="lazy" width="320" height="200">
        <span>${esc(p.name)}</span></a></li>`
    )
    .join("");

  const sections = projects
    .map(
      (p, i) => `
  <section id="${p.id}" class="project" style="--band:${p.color.band};--mark:${p.color.mark};--tint:${p.color.tint}">
    <div class="wrap grid">
      <div class="copy">
        <p class="count">Project ${i + 1} of ${projects.length}</p>
        <h2>${esc(p.name)}</h2>
        <p class="outcome">${esc(p.outcome)}</p>
        <dl>
          ${p.features
            .slice(0, 3)
            .map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`)
            .join("")}
        </dl>
        <div class="actions">
          <a class="btn primary" href="${dlUrl(p)}">Download the Windows demo</a>
          <a class="btn" href="${repoUrl(p)}">View the code</a>
          <a class="btn" href="${prefix}pdf/${pdfName(p)}">Read the PDF</a>
        </div>
        <p class="fine">${p.exeMB} MB, runs offline on sample data. Not code-signed: if Windows asks, choose More info, then Run anyway.</p>
      </div>
      <figure>
        <img src="${a(p, p.shots[0][0])}" alt="${esc(p.shots[0][1])}" loading="lazy" width="1400" height="875">
        <figcaption>${esc(p.shots[0][1])}</figcaption>
      </figure>
    </div>
  </section>`
    )
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Vinh Le: AI automation and software projects</title>
<meta name="description" content="Five working projects by Vinh Le: AI WhatsApp CRM, a cited knowledge assistant, AI classroom games, competitor monitoring with RPA, and CI failure triage. Each has a Windows demo.">
<style>
:root{--paper:#F2F4F5;--ink:#16202A;--muted:#56616D;--rule:#D6DBE0;--head:${FONT.head};--body:${FONT.body}}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.6 var(--body)}
a{color:inherit}
a:focus-visible{outline:3px solid #2557B6;outline-offset:3px;border-radius:2px}
.wrap{max-width:1180px;margin:0 auto;padding:0 28px}
header{padding:64px 0 40px}
.mark{font:600 clamp(56px,9vw,112px)/.9 var(--head);font-stretch:condensed;font-variation-settings:"wdth" 75;letter-spacing:-.01em;margin:0}
.intro{max-width:58ch;font-size:20px;line-height:1.5;margin:22px 0 0;color:var(--ink)}
.intro + .intro{font-size:17px;color:var(--muted);margin-top:10px}
.rail{list-style:none;margin:40px 0 0;padding:0;display:grid;grid-template-columns:repeat(5,1fr);gap:14px}
.rail a{display:block;text-decoration:none;background:#fff;border:1px solid var(--rule);border-top:6px solid var(--band)}
.rail img{display:block;width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;object-position:top left}
.rail span{display:block;padding:9px 11px 11px;font:600 16px/1.25 var(--head)}
.rail a:hover span{text-decoration:underline}
.project{background:var(--tint);border-top:8px solid var(--band);padding:64px 0}
.grid{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:48px;align-items:start}
.count{margin:0 0 6px;color:var(--muted);font-size:15px}
h2{font:600 clamp(34px,4vw,46px)/1.05 var(--head);margin:0}
.outcome{font-size:21px;line-height:1.4;margin:14px 0 22px;max-width:30ch}
dl{margin:0 0 26px}
dl div{padding:10px 0;border-top:1px solid rgba(22,32,42,.14)}
dt{font-weight:600}
dd{margin:2px 0 0;color:#36414C}
.actions{display:flex;flex-wrap:wrap;gap:10px}
.btn{display:inline-block;padding:11px 18px;border:2px solid var(--band);color:var(--band);background:transparent;text-decoration:none;font-weight:600;font-size:16px;border-radius:3px}
.btn:hover{background:rgba(255,255,255,.6)}
.btn.primary{background:var(--band);color:#fff}
.btn.primary:hover{filter:brightness(1.15)}
.fine{font-size:14px;color:var(--muted);margin:12px 0 0;max-width:46ch}
figure{margin:0}
figure img{display:block;width:100%;height:auto;background:#fff;border:1px solid rgba(22,32,42,.25);box-shadow:12px 12px 0 var(--mark)}
figcaption{font-size:14px;color:var(--muted);margin-top:20px}
footer{padding:48px 0 64px;color:var(--muted);font-size:15px}
footer p{max-width:70ch;margin:0 0 8px}
@media (max-width:900px){
  .rail{grid-template-columns:repeat(5,minmax(150px,1fr));overflow-x:auto;padding-bottom:8px}
  .grid{grid-template-columns:1fr;gap:32px}
  figure{order:-1}
  figure img{box-shadow:8px 8px 0 var(--mark)}
}
</style>
</head>
<body>
<header class="wrap">
  <h1 class="mark">Vinh Le</h1>
  <p class="intro">I build AI automations, assistants and the software around them: workflows in n8n, chatbots and agents on Claude, CI and DevOps tooling, and desktop apps.</p>
  <p class="intro">Here are five working projects. Each one has a Windows demo you can run offline on sample data, the full source code and a PDF with the technical detail.</p>
  <ul class="rail">${rail}
  </ul>
</header>
<main>${sections}
</main>
<footer class="wrap">
  <p>These are portfolio builds: working software shown on sample data, not client work. Each project builds on an open-source base and credits it.</p>
  <p>Source code: <a href="${GH}">github.com/savonlynna</a></p>
</footer>
</body>
</html>
`;
}

writeFileSync(join(ROOT, "index.html"), gallery(""));
writeFileSync(join(UPWORK, "index.html"), gallery("savonlynna.github.io/"));

// ---------------------------------------------------------------- PDFs
function flow(p) {
  const steps = p.flow.steps
    .map(([t, s]) => `<div class="step"><b>${esc(t)}</b><span>${esc(s)}</span></div>`)
    .join(`<div class="arrow" aria-hidden="true"></div>`);
  const outs = p.flow.outputs.map((o) => `<span>${esc(o)}</span>`).join("");
  return `<div class="flow"><div class="steps">${steps}</div><div class="down" aria-hidden="true"></div><div class="outs">${outs}</div></div>`;
}

function pdfHtml(p, idx, footFn) {
  const img = (f) => `../assets/${p.id}/${f}`;
  const foot = footFn ||
    ((n) => `<footer><span>svlynna</span><span>${esc(p.name)}</span><span>github.com/savonlynna</span><span>${n} / 2</span></footer>`);
  const li = (arr) => arr.map((x) => `<li>${esc(x)}</li>`).join("");
  const grid = p.shots
    .slice(1, 3)
    .map(([f, c]) => `<figure><img src="${img(f)}" alt=""><figcaption>${esc(c)}</figcaption></figure>`)
    .join("");

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${esc(p.name)}: svlynna</title>
<style>
@page{size:A4;margin:0}
:root{--band:${p.color.band};--mark:${p.color.mark};--tint:${p.color.tint};--ink:#16202A;--muted:#56616D;--rule:#D6DBE0;--head:${FONT.head};--body:${FONT.body}}
*{box-sizing:border-box}
html,body{margin:0;padding:0}
body{color:var(--ink);font:9.6pt/1.5 var(--body);-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:210mm;height:297mm;position:relative;overflow:hidden;page-break-after:always;break-after:page}
.page:last-child{page-break-after:auto;break-after:auto}
.in{padding:0 16mm}
.band{background:var(--band);color:#fff;padding:13mm 16mm 9mm;border-bottom:2.2mm solid var(--mark)}
.band .kicker{font-size:9.5pt;opacity:.82;margin:0 0 3mm}
h1{font:600 31pt/1 var(--head);margin:0}
.band .outcome{font-size:13pt;line-height:1.35;margin:3.5mm 0 0;max-width:150mm}
.hero{margin:8mm 0 0}
.hero img{display:block;width:100%;border:.3mm solid #B9C1C9;box-shadow:2.4mm 2.4mm 0 var(--mark)}
.hero figcaption{font-size:8.4pt;color:var(--muted);margin-top:4mm}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:9mm;margin-top:6mm}
h2{font:600 17pt/1.1 var(--head);margin:0 0 3mm;color:var(--band)}
h3{font:600 11.5pt/1.2 var(--head);margin:0 0 2mm;color:var(--band)}
p{margin:0 0 2.5mm}
.note{font-size:8.6pt;color:var(--muted);border-left:1mm solid var(--mark);padding-left:3mm;margin-top:3mm}
dl{margin:0}
dl div{padding:1.6mm 0;border-top:.25mm solid var(--rule)}
dl div:first-child{border-top:0;padding-top:0}
dt{font-weight:700;display:inline}
dt::after{content:". "}
dd{display:inline;margin:0}
.top{padding-top:14mm}
.flow{background:var(--tint);padding:5mm 5mm 4.5mm;margin:1mm 0 6mm}
.gap{margin-top:7mm}
.steps{display:flex;align-items:stretch}
.step{flex:1;background:#fff;border:.3mm solid var(--band);border-top:1.4mm solid var(--band);padding:2.4mm 2.6mm;min-width:0}
.step b{display:block;font:600 10.5pt/1.15 var(--head)}
.step span{display:block;font-size:7.8pt;line-height:1.3;color:var(--muted);margin-top:1mm}
.arrow{flex:0 0 6mm;position:relative}
.arrow::before{content:"";position:absolute;left:1mm;right:2mm;top:50%;border-top:.5mm solid var(--band)}
.arrow::after{content:"";position:absolute;right:.6mm;top:calc(50% - 1.2mm);border:1.2mm solid transparent;border-left:1.8mm solid var(--band);border-right:0}
.down{height:6mm;width:0;margin:0 auto;border-left:.5mm solid var(--band);position:relative}
.down::after{content:"";position:absolute;left:-1.45mm;bottom:-.4mm;border:1.2mm solid transparent;border-top:1.8mm solid var(--band);border-bottom:0}
.outs{display:flex;flex-wrap:wrap;gap:2mm;justify-content:center;margin-top:1mm}
.outs span{background:var(--band);color:#fff;padding:1.6mm 3.2mm;font:600 9pt/1.2 var(--head);border-radius:.8mm}
.shots{display:grid;grid-template-columns:1fr 1fr;gap:7mm 7mm}
.shots figure{margin:0}
.shots img{display:block;width:100%;border:.3mm solid #B9C1C9}
.shots figcaption{font-size:8.2pt;color:var(--muted);margin-top:1.8mm}
table{width:100%;border-collapse:collapse;margin:0 0 5mm}
td{padding:1.8mm 0;border-top:.25mm solid var(--rule);vertical-align:top}
td:first-child{width:38mm;font-weight:700}
ul{margin:0 0 5mm;padding-left:4.2mm}
li{margin:0 0 1.6mm}
.links{position:absolute;left:16mm;right:16mm;bottom:15mm;background:var(--tint);border-top:1.4mm solid var(--band);padding:4.5mm 5mm}
.links p{margin:0 0 1.5mm}
.links a{color:var(--band);font-weight:600;text-decoration:none;word-break:break-all}
.links .label{display:inline-block;width:34mm;color:var(--muted)}
footer{position:absolute;left:16mm;right:16mm;bottom:8mm;display:flex;justify-content:space-between;font-size:7.6pt;color:var(--muted);border-top:.25mm solid var(--rule);padding-top:2mm}
</style></head>
<body>

<section class="page">
  <div class="band">
    <h1>${esc(p.name)}</h1>
    <p class="outcome">${esc(p.outcome)}</p>
  </div>
  <div class="in">
    <figure class="hero"><img src="${img(p.shots[0][0])}" alt=""><figcaption>${esc(p.shots[0][1])}</figcaption></figure>
    <div class="cols">
      <div>
        <h2>The project</h2>
        <p>${esc(p.summary)}</p>
        <p class="note">A portfolio build, not client work. ${esc(p.sample)}</p>
      </div>
      <div>
        <h2>What it does</h2>
        <dl>${p.features.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl>
      </div>
    </div>
  </div>
  ${foot(1)}
</section>

<section class="page">
  <div class="in top">
    <h2>How it works</h2>
    ${flow(p)}
    <div class="shots">${grid}</div>
    <h2 class="gap">Technical detail</h2>
    <table>${p.stack.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join("")}</table>
    <h3>Safety and reliability</h3>
    <ul>${li(p.safety)}</ul>
  </div>
  <div class="links">
    <p><span class="label">Windows demo</span><a href="${dlUrl(p)}">${esc(`github.com/savonlynna/${p.repo}/releases`)}</a></p>
    <p><span class="label">Source code</span><a href="${repoUrl(p)}">${esc(`github.com/savonlynna/${p.repo}`)}</a></p>
    <p><span class="label">All projects</span><a href="${SITE}">savonlynna.github.io</a></p>
  </div>
  ${foot(2)}
</section>

</body></html>
`;
}

mkdirSync(join(ROOT, ".build"), { recursive: true });
projects.forEach((p, i) => writeFileSync(join(ROOT, ".build", `${p.repo}.html`), pdfHtml(p, i)));

// one PDF with all five projects: a contents page, then two pages each, no name in the text
function combinedHtml() {
  const total = 1 + projects.length * 2;
  const first = pdfHtml(projects[0], 0);
  const css = first.slice(first.indexOf("<style>") + 7, first.indexOf("</style>"));
  const body = (html) => html.slice(html.indexOf("<body>") + 6, html.indexOf("</body>"));
  const parts = projects.map((p, i) => {
    const start = 2 + i * 2;
    const html = pdfHtml(p, i, (n) => `<footer><span>${esc(p.name)}</span><span>${start + n - 1} / ${total}</span></footer>`);
    return `<div style="--band:${p.color.band};--mark:${p.color.mark};--tint:${p.color.tint}">${body(html)}</div>`;
  });
  const rows = projects
    .map((p, i) => `
      <a class="row" href="#p${i}" style="--band:${p.color.band};--mark:${p.color.mark};--tint:${p.color.tint}">
        <span class="no">${i + 1}</span>
        <span class="txt"><b>${esc(p.name)}</b><span>${esc(p.outcome)}</span>
        <em>${esc(p.stack.find(([k]) => k === "AI")?.[1].replace(/ \(claude-haiku-5-5\)/, "") || "")}${p.flow.steps.some(([t]) => t === "n8n") ? ", n8n" : ""}</em></span>
        <span class="pg">page ${2 + i * 2}</span>
      </a>`)
    .join("");
  const cover = `
<section class="page cover" style="--band:#16202A;--mark:#16202A;--tint:#F2F4F5">
  <div class="in top">
    <h1 class="ct">AI automation and software projects</h1>
    <p class="lead">Five working projects. Each one has a Windows demo that runs offline on sample data, and its full source code is public.</p>
    <div class="toc">${rows}
    </div>
    <p class="note">These are portfolio builds: working software shown on sample data, not client work. Each project builds on an open-source base.</p>
  </div>
  <footer><span>Contents</span><span>1 / ${total}</span></footer>
</section>`;
  const extra = `
.cover h1.ct{font:600 30pt/1.05 var(--head);margin:6mm 0 5mm;color:#16202A;max-width:150mm}
.cover .lead{font-size:12pt;line-height:1.45;max-width:150mm;margin:0 0 12mm}
.toc .row{display:grid;grid-template-columns:14mm 1fr 18mm;gap:4mm;align-items:start;padding:5mm 4mm 5mm 0;border-top:.3mm solid var(--rule);text-decoration:none;color:inherit;background:linear-gradient(90deg,var(--tint) 0,var(--tint) 100%) no-repeat 0 0/2.2mm 100%}
.toc .row:last-child{border-bottom:.3mm solid var(--rule)}
.toc .no{font:600 22pt/1 var(--head);color:var(--band);text-align:center}
.toc b{display:block;font:600 14pt/1.15 var(--head);color:var(--band)}
.toc .txt span{display:block;font-size:10pt;margin-top:1mm}
.toc em{display:block;font-style:normal;font-size:8.4pt;color:var(--muted);margin-top:1.2mm}
.toc .pg{font-size:8.6pt;color:var(--muted);text-align:right;padding-top:1mm}
.toc .row{border-left:2.2mm solid var(--band);padding-left:4mm;background:none}
.cover .note{margin-top:10mm}
`;
  const anchored = parts.map((h, i) => h.replace('<section class="page">', `<section class="page" id="p${i}">`));
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>AI automation and software projects</title><style>${css}${extra}</style></head><body>${cover}${anchored.join("")}</body></html>`;
}
writeFileSync(join(ROOT, ".build", "ai-automation-projects.html"), combinedHtml());
console.log(`built index.html, ${UPWORK}\\index.html and ${projects.length} PDF sources`);
