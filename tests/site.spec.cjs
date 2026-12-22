const { chromium } = require('playwright');
const AxeBuilder = require('@axe-core/playwright').default;
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.xml': 'application/xml' };
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const file = path.resolve(root, `.${pathname}`);
  if (!file.startsWith(root + path.sep) && file !== root) return res.writeHead(403).end();
  let target = file;
  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
  if (!fs.existsSync(target)) return res.writeHead(404).end('Not found');
  res.setHeader('Content-Type', mime[path.extname(target)] || 'application/octet-stream');
  fs.createReadStream(target).pipe(res);
});

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ headless: true });
  let context;
  try {
    context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
    const base = `http://127.0.0.1:${server.address().port}`;
    await page.goto(base, { waitUntil: 'networkidle' });
    assert.match(await page.title(), /BrasilStack/);
    assert.equal(await page.locator('link[rel=\"canonical\"]').getAttribute('href'), 'https://brasilstack.com.br/');
    assert.equal(fs.readFileSync(path.join(root, 'CNAME'), 'utf8').trim(), 'brasilstack.com.br');
    assert.match(fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8'), /https:\/\/brasilstack\.com\.br\//);
    assert.match(fs.readFileSync(path.join(root, 'robots.txt'), 'utf8'), /https:\/\/brasilstack\.com\.br\/sitemap\.xml/);
    assert.equal(await page.locator('meta[property=\"og:image\"]').getAttribute('content'), 'https://brasilstack.com.br/assets/brand/og-image.png');
    assert.equal(await page.locator('meta[name=\"twitter:card\"]').getAttribute('content'), 'summary_large_image');
    assert.equal(await page.locator('meta[property=\"og:image:width\"]').getAttribute('content'), '1200');
    assert.equal(await page.locator('meta[property=\"og:image:height\"]').getAttribute('content'), '630');
    const imageResponse = await page.request.get(`${base}/assets/brand/og-image.png`);
    assert.equal(imageResponse.status(), 200);
    assert.match(imageResponse.headers()['content-type'], /image\/png/);
    const imageBytes = await imageResponse.body();
    assert.equal(imageBytes.readUInt32BE(16), 1200);
    assert.equal(imageBytes.readUInt32BE(20), 630);
    assert.equal(await page.locator('.project').count(), 6);
    await page.getByRole('button', { name: 'Ver todos os projetos' }).click();
    assert.equal(await page.locator('.project').count(), 42);
    await page.locator('#search').fill('protecao');
    assert.equal(await page.locator('.project').count(), 1);
    await page.locator('#search').fill('');
    await page.locator('.project').first().click();
    assert.equal(await page.locator('#detail').isVisible(), true);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#detail').isVisible(), false);
    await page.getByRole('button', { name: 'Abrir menu' }).click();
    assert.equal(await page.locator('.menu').getAttribute('aria-expanded'), 'true');
    assert.equal(await page.evaluate(() => { document.querySelector('#navlinks').classList.remove('open'); document.querySelector('.menu').setAttribute('aria-expanded', 'false'); return document.documentElement.scrollWidth <= innerWidth; }), true);
    const sectionIds = await page.locator('main section[id]').evaluateAll(nodes => nodes.map(node => node.id));
    assert.ok(['governanca', 'empresas', 'patrocinio', 'projetos', 'documentacao', 'lideranca', 'maturidade', 'contato'].every(id => sectionIds.includes(id)), `seções ausentes: ${sectionIds.join(', ')}`);
    assert.equal(await page.locator('#estagio').count(), 1);
    assert.equal(await page.locator('#navlinks > a, #navlinks > details').count(), 5);
    assert.equal(await page.locator('#navlinks .nav-group').count(), 2);
    assert.match(await page.locator('#contato a[href*=\"issues/new\"]').getAttribute('href'), /template=contato\.yml/);
    assert.match(await page.locator('#contato a[href*=\"security/advisories/new\"]').getAttribute('href'), /security\/advisories\/new/);
    const missingAnchors = await page.locator('a[href^="#"]').evaluateAll(links => links.map(link => link.getAttribute('href').slice(1)).filter(id => id && !document.getElementById(id)));
    assert.deepEqual(missingAnchors, [], 'todos os links internos devem apontar para um ID existente');
    await page.locator('.menu').click();
    await page.locator('#navlinks summary').filter({ hasText: 'Desenvolvedores' }).click();
    await page.locator('#navlinks a[href="#maturidade"]').click();
    assert.equal(new URL(page.url()).hash, '#maturidade');
    assert.equal(await page.locator('.menu').getAttribute('aria-expanded'), 'false');
    assert.equal(await page.locator('#navlinks details[open]').count(), 0);
    for (const width of [360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `overflow em ${width}px`);
    }
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    assert.deepEqual(axe.violations.map(v => `${v.id}: ${v.help}; ${v.nodes.map(n => `${n.target.join(' ')} ${n.failureSummary}`).join(' | ')}`), []);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
    await browser.close();
    server.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
