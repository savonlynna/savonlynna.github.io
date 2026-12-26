# savonlynna.github.io

The project gallery at https://savonlynna.github.io, plus a PDF for each project in `pdf/`.

Everything is generated from [tools/projects.mjs](tools/projects.mjs):

```bash
node tools/build.mjs            # index.html, assets/, .build/*.html
electron tools/render-pdf.cjs   # pdf/*.pdf (A4, 3 pages each)
```

`build.mjs` expects the five `svlynna_*` project folders next to this one, and copies their screenshots into `assets/`.
