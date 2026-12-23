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
  let target = path.resolve(root, `.${pathname}`);
  if (!target.startsWith(root + path.sep) && target !== root) return res.writeHead(403).end();
  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
  if (!fs.existsSync(target)) return res.writeHead(404).end('Not found');
  res.setHeader('Content-Type', mime[path.extname(target)] || 'application/octet-stream');
  fs.createReadStream(target).pipe(res);
});

const PAGES = ['/', '/solucoes/', '/reforma-tributaria/', '/tecnologia/', '/projetos/', '/sobre/', '/contato/', '/404.html'];
const WIDTHS = [360, 390, 768, 1024, 1440];

// Checagens comuns: SEO, links, overflow e acessibilidade em tela pequena e grande.
async function checkPage(page, base, route) {
  assert.equal(await page.locator('h1').count(), 1);
  assert.match(await page.title(), /BrasilStack/);
  if (route !== '/404.html') {
    const url = `https://brasilstack.com.br${route}`;
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), url);
    assert.equal(await page.locator('meta[property="og:url"]').getAttribute('content'), url);
    assert.ok(fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8').includes(`<loc>${url}</loc>`));
  }
  const links = await page.locator('a[href]').evaluateAll(nodes => nodes.map(n => n.href));
  for (const href of new Set(links.filter(link => link.startsWith(base)))) {
    const url = new URL(href);
    const file = path.join(root, url.pathname, url.pathname.endsWith('/') ? 'index.html' : '');
    assert.ok(fs.existsSync(file), `link quebrado: ${href}`);
    if (url.hash) assert.ok(fs.readFileSync(file, 'utf8').includes(`id="${url.hash.slice(1)}"`), `âncora ausente: ${href}`);
  }
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `overflow em ${width}px`);
    if (width !== 390 && width !== 1440) continue;
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    assert.deepEqual(violations.map(v => `${width}px ${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(' | ')}`), []);
  }
}

const setRange = (page, id, value) => page.locator(id).evaluate((node, v) => {
  node.value = v;
  node.dispatchEvent(new Event('input', { bubbles: true }));
}, value);

const behaviours = {
  async '/'(page) {
    const wire = () => page.locator('.art-wires path').first().getAttribute('d');
    const moving = await wire();
    await page.waitForFunction(before => document.querySelector('.art-wires path').getAttribute('d') !== before, moving);
    await page.getByRole('button', { name: 'Pausar animação' }).click();
    const stopped = await wire();
    await page.waitForTimeout(200);
    assert.equal(await wire(), stopped, 'a animação deve parar ao pausar');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => document.querySelectorAll('.art-wires path').length === 4);
    assert.equal(await page.locator('.art-count').textContent(), '8');

    const verdict = page.locator('[data-saida=veredito]');
    const reason = page.locator('[data-saida=motivo]');
    await setRange(page, '#demo-valor', 1200);
    await setRange(page, '#demo-data', 7);
    assert.match(await verdict.textContent(), /^A operação precisa/, 'junho usa a versão 1.0');
    await setRange(page, '#demo-data', 8);
    assert.match(await verdict.textContent(), /^A operação não precisa/, 'julho usa a versão 2.0');
    await setRange(page, '#demo-valor', 1500);
    assert.match(await verdict.textContent(), /^A operação precisa/, 'o limite é inclusivo');
    assert.match(await reason.textContent(), /igual a/);
    await setRange(page, '#demo-data', 1);
    assert.equal(await reason.textContent(), 'RULE_NOT_FOUND');
  },
  async '/solucoes/'(page) {
    await page.getByRole('button', { name: 'Aprovar a proposta' }).click();
    assert.match(await page.locator('[data-saida=motor]').textContent(), /^Liberado/);
    await page.getByRole('button', { name: 'Desfazer' }).click();
    assert.match(await page.locator('[data-saida=motor]').textContent(), /^Bloqueado/);
  },
  async '/reforma-tributaria/'(page) {
    assert.equal(await page.getByRole('tabpanel').count(), 1);
    await page.getByRole('tab').first().focus();
    await page.keyboard.press('ArrowLeft');
    assert.equal(await page.locator('#etapa-4').isVisible(), true);
    assert.equal(await page.locator('#etapa-1').isVisible(), false);
  },
  async '/projetos/'(page) {
    const visible = page.locator('.node:visible');
    assert.equal(await visible.count(), 42);
    await page.locator('#search').fill('protecao');
    assert.equal(await visible.count(), 1);
    await page.locator('#search').fill('');
    await page.locator('#nucleo').click();
    assert.match(await page.locator('#detail').textContent(), /Precisa antes de: Especificações/);
    assert.ok(await page.locator('#especificacoes.is-needed').count());
    await page.getByRole('button', { name: 'Limpar seleção' }).click();
    assert.match(await page.locator('#detail').textContent(), /Escolha um projeto/);
    assert.equal(await page.locator('.is-needed').count(), 0);
  },
  async '/contato/'(page, base) {
    await page.goto(`${base}/contato/?perfil=contabilidade&interesse=ia`);
    assert.equal(await page.locator('[name=perfil]:checked').inputValue(), 'contabilidade');
    await page.locator('#send').click();
    assert.match(await page.locator('#form-status').textContent(), /ao menos uma frase/);
    await page.locator('#contexto').fill('Precisamos conferir mudanças & versões.');
    await page.locator('#nome').fill('Pessoa Exemplo');
    const chat = new URL(await page.locator('#send').getAttribute('href'));
    const { whatsapp, formulario } = JSON.parse(fs.readFileSync(path.join(root, '_src/site.json'), 'utf8'));
    assert.equal(chat.origin + chat.pathname, `https://wa.me/${whatsapp}`);
    assert.equal(await page.locator(`a[href="${formulario}"]`).count(), 2);
    assert.match(chat.searchParams.get('text'), /Pessoa Exemplo[\s\S]*Contabilidade[\s\S]*mudanças & versões/);
    const url = new URL(await page.locator('#send-public').getAttribute('href'));
    assert.doesNotMatch(url.searchParams.get('mensagem'), /Pessoa Exemplo/, 'o nome não pode ir para a issue pública');
    assert.equal(url.hostname, 'github.com');
    assert.equal(url.searchParams.get('template'), 'contato.yml');
    assert.match(url.searchParams.get('mensagem'), /Contabilidade[\s\S]*mudanças & versões/);
  }
};

async function checkMenuAndOldAnchors(page, base) {
  await page.setViewportSize({ width: 390, height: 844 });
  const menu = page.locator('.menu');
  await menu.click();
  assert.equal(await menu.getAttribute('aria-expanded'), 'true');
  await page.keyboard.press('Escape');
  assert.equal(await menu.getAttribute('aria-expanded'), 'false');
  await menu.click();
  await page.locator('#navlinks').getByRole('link', { name: 'Sobre' }).click();
  await page.waitForURL(`${base}/sobre/`);
  assert.equal(await page.locator('#navlinks [aria-current=page]').textContent(), 'Sobre');
  await page.goto(`${base}/#contato`);
  await page.waitForURL(`${base}/contato/`);
}

(async () => {
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ headless: true });

  async function run(name, route, check) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    try {
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
      await page.goto(base + route, { waitUntil: 'load' });
      await check(page);
      assert.deepEqual(errors, []);
      console.log(`ok  ${name}`);
    } catch (error) {
      console.error(`FALHOU  ${name}\n${error.message}`);
      process.exitCode = 1;
    } finally {
      await context.close();
    }
  }

  try {
    const jobs = [
      ...PAGES.map(route => () => run(`página ${route}`, route, page => checkPage(page, base, route))),
      ...Object.entries(behaviours).map(([route, check]) => () => run(`interação ${route}`, route, page => check(page, base))),
      () => run('menu e endereços antigos', '/', page => checkMenuAndOldAnchors(page, base)),
      () => run('arquivos institucionais', '/', async page => {
        assert.equal(fs.readFileSync(path.join(root, 'CNAME'), 'utf8').trim(), 'brasilstack.com.br');
        assert.match(fs.readFileSync(path.join(root, 'robots.txt'), 'utf8'), /https:\/\/brasilstack\.com\.br\/sitemap\.xml/);
        const image = await (await page.request.get(`${base}/assets/brand/og-image.png`)).body();
        assert.deepEqual([image.readUInt32BE(16), image.readUInt32BE(20)], [1200, 630]);
      })
    ];
    // Quatro verificações por vez: rápido sem sobrecarregar a máquina.
    await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await jobs.shift()(); }));
  } finally {
    await browser.close();
    server.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
