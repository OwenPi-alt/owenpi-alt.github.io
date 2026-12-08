// Run from the site root with Playwright and Chrome installed. PLAYWRIGHT_PATH
// may point to an existing Playwright installation outside this repository.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(root, 'assets'));
const origin = 'https://owenpi-alt.github.io';
const financeFirst = ['contract-receipts-reconciliation', 'marketing-messaging-platform'];

async function render() {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    // Keep public links in the PDF, but render only local files.
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      const file = path.resolve(root, '.' + decodeURIComponent(url.pathname));
      if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) return route.abort();
      return route.fulfill({ path: file });
    });
    for (const lang of ['zh', 'en']) {
      await page.goto(origin + (lang === 'en' ? '/en' : '') + '/resume.html');
      await page.evaluate(() => document.fonts.ready);
      const save = suffix => page.pdf({
        path: path.join(out, 'wang-zi-resume-' + suffix + lang + '.pdf'),
        tagged: true, preferCSSPageSize: true
      });
      await save('');
      await page.evaluate(slugs => {
        const projects = document.querySelector('.projects');
        const selected = slugs.map(slug => {
          const link = projects.querySelector('h3 a[href$="/' + slug + '/"]');
          if (!link) throw new Error('Missing project: ' + slug);
          return link.closest('article');
        });
        projects.prepend(...selected);
      }, financeFirst);
      await save('finance-');
    }
  } finally {
    await browser.close();
  }
}
render().catch(error => { console.error(error); process.exitCode = 1; });
