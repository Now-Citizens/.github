// Renders banner.html and showcase.html to dated JPEGs in profile/assets/ at 2x.
// Usage: NODE_PATH=<dir with puppeteer> node scripts/render.cjs   (then update the names in profile/README.md)
const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const day = new Date().toISOString().slice(0, 10).replace(/-/g, '') + (process.env.SUFFIX || ''); // SUFFIX=b etc. for a second render the same day
const OUT = path.join(__dirname, '../profile/assets');
const JOBS = [['banner.html', 'banner', 1280, 400], ['showcase.html', 'portal', 1280, 720]].filter((j) => !process.env.ONLY || j[1] === process.env.ONLY);

(async () => {
  const b = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  for (const [file, name, w, h] of JOBS) {
    const pg = await b.newPage();
    await pg.setViewport({ width: w, height: h, deviceScaleFactor: 2 });
    await pg.goto('file://' + path.join(__dirname, file), { waitUntil: 'networkidle0' });
    await pg.evaluate(() => document.fonts.ready);
    const jpg = path.join(OUT, `${name}-${day}.jpg`);
    await pg.screenshot({ path: jpg, type: 'jpeg', quality: 86, clip: { x: 0, y: 0, width: w, height: h } });
    console.log('wrote', path.basename(jpg), Math.round(fs.statSync(jpg).size / 1024) + ' KB');
  }
  await b.close();
})();
