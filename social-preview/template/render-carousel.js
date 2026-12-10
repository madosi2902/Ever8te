// Karussell mit mehreren Angeboten im Signature-Look (template.html, Format feed 1080x1350).
// node render-carousel.js <template.html> <carousel.json> <outdir>
// carousel.json: { "common": {...gemeinsame Felder...}, "slides": [ {...Produktfelder...}, ... ] }
// Jede Slide = common + slide; label bekommt automatisch " · i/n" angehängt.
// Ergebnis: <outdir>/slide-1.png … slide-n.png
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [tpl, dataFile, out] = process.argv.slice(2);
  const { common, slides } = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  for (let i = 0; i < slides.length; i++) {
    const d = { ...common, ...slides[i] };
    d.label = `${d.label} · ${i + 1}/${slides.length}`;
    const enc = Buffer.from(JSON.stringify(d)).toString('base64');
    const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
    await p.goto(`file://${tpl}?fmt=feed&d=${encodeURIComponent(enc)}`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `${out}/slide-${i + 1}.png` });
    await p.close();
  }
  await b.close();
})();
