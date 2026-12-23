// Gera as páginas estáticas a partir de _src/. Use --check para apontar arquivos desatualizados.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = dirname(fileURLToPath(import.meta.url));
const root = resolve(src, '..');
const read = path => readFileSync(join(src, path), 'utf8');
const site = JSON.parse(read('site.json'));
const projetos = JSON.parse(read('projetos.json'));
const check = process.argv.includes('--check');

const NAV = [
  ['/solucoes/', 'Soluções'],
  ['/reforma-tributaria/', 'Reforma tributária'],
  ['/tecnologia/', 'Tecnologia'],
  ['/projetos/', 'Projetos'],
  ['/sobre/', 'Sobre']
];
const WAVES = {
  0: ['Fundação', 'Contratos, tipos, dados e fontes'],
  1: ['Regulação e tributos', 'Regras, cálculo e obrigações'],
  2: ['Integrações', 'Conectores, assinatura e escrituração'],
  3: ['Expansão', 'Novos domínios e IA']
};

const escape = value => String(value).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const brand = size => `<img src="/assets/brand/logo.svg" alt="" width="${size}" height="${size}"><span>Brasil<span>Stack</span></span>`;
const whatsapp = `https://wa.me/${site.whatsapp}`;
const built = projetos.filter(p => p.entregue);

const blocks = {
  total: projetos.length,
  iniciadas: built.length,
  planejadas: projetos.length - built.length,
  contatoPublico: site.contatoPublico,
  whatsapp,
  formulario: site.formulario,
  areas: [...new Set(projetos.map(p => p.area))].sort((a, b) => a.localeCompare(b, 'pt-BR'))
    .map(area => `<option>${escape(area)}</option>`).join(''),
  iniciados: built.map(p =>
    `<li><a href="/projetos/#${p.repo}"><strong>${escape(p.nome)}</strong><span>${escape(p.entregue)}</span></a></li>`).join('\n'),
  mapa: Object.entries(WAVES).map(([wave, [title, text]]) => `<section class="wave" aria-labelledby="onda-${wave}">
<h3 id="onda-${wave}">${title}</h3><p>${text}</p>
<ul>
${projetos.filter(p => p.onda === Number(wave)).map(p => `<li><button type="button" class="node${p.entregue ? ' is-built' : ''}" id="${p.repo}" data-area="${escape(p.area)}" data-text="${escape(`${p.nome} ${p.area} ${p.descricao}`)}" aria-pressed="false">${escape(p.nome)}${p.entregue ? '<span class="visually-hidden"> (iniciado)</span>' : ''}</button></li>`).join('\n')}
</ul></section>`).join('\n'),
  dados: `<script type="application/json" id="projetos-dados">${JSON.stringify(projetos).replace(/</g, '\\u003c')}</script>`
};

function layout(meta, body) {
  const url = site.url + meta.path;
  const image = `${site.url}/assets/brand/og-image.png`;
  const nav = NAV.map(([href, label]) =>
    `<a href="${href}"${href === meta.path ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  const seo = meta.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">
<meta name="robots" content="index,follow">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="BrasilStack">
<meta property="og:title" content="${escape(meta.title)}">
<meta property="og:description" content="${escape(meta.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="BrasilStack — Menos complexidade. Mais Brasil.">
<meta name="twitter:card" content="summary_large_image">`;
  const jsonLd = meta.path === '/' ? `
<script type="application/ld+json">${JSON.stringify([
    { '@context': 'https://schema.org', '@type': 'Organization', name: 'BrasilStack', url: `${site.url}/`, logo: `${site.url}/assets/brand/logo.svg`, description: meta.description },
    { '@context': 'https://schema.org', '@type': 'WebSite', name: 'BrasilStack', url: `${site.url}/`, inLanguage: 'pt-BR' }
  ])}</script>` : '';
  const scripts = ['nav', ...(meta.scripts ?? [])]
    .map(name => `<script src="/assets/js/${name}.js" defer></script>`).join('\n');
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#071c4d">
<title>${escape(meta.title)}</title>
<meta name="description" content="${escape(meta.description)}">
${seo}${jsonLd}
<link rel="icon" href="/assets/brand/logo.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/css/site.css">
${scripts}
</head>
<body>
<a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
<header class="nav"><div class="wrap navbar">
<a class="brand" href="/" aria-label="BrasilStack, início">${brand(38)}</a>
<button class="menu" type="button" aria-expanded="false" aria-controls="navlinks">Menu</button>
<nav id="navlinks" aria-label="Navegação principal">${nav}<a class="nav-contact" href="/contato/"${meta.path === '/contato/' ? ' aria-current="page"' : ''}>Contato</a></nav>
</div></header>
<main id="conteudo" tabindex="-1">
${body.trim()}
</main>
<footer><div class="wrap footer-inner">
<div><a class="brand" href="/">${brand(34)}</a><p>Infraestrutura de software reutilizável para empresas brasileiras.</p></div>
<nav aria-label="Rodapé"><ul>${NAV.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join('')}<li><a href="/contato/">Contato</a></li></ul>
<ul><li><a href="${whatsapp}">WhatsApp</a></li><li><a href="https://github.com/BrasilStack">GitHub</a></li><li><a href="https://github.com/BrasilStack/.github/blob/main/CONTRIBUTING.md">Como contribuir</a></li><li><a href="https://github.com/BrasilStack/.github/blob/main/CODE_OF_CONDUCT.md">Código de conduta</a></li><li><a href="https://github.com/BrasilStack/.github/security/advisories/new">Relatar vulnerabilidade</a></li></ul></nav>
<p class="legal">Iniciativa independente em desenvolvimento, sem vínculo com órgãos públicos. O conteúdo não substitui orientação jurídica, tributária ou contábil.</p>
</div></footer>
</body>
</html>
`;
}

const outputs = new Map();
const indexed = [];
for (const file of readdirSync(join(src, 'pages')).sort()) {
  const [, json, body] = read(`pages/${file}`).match(/^<!--(\{[\s\S]*?\})-->\n([\s\S]*)$/);
  const meta = JSON.parse(json);
  const html = body.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in blocks)) throw new Error(`${file}: bloco desconhecido ${key}`);
    return blocks[key];
  });
  outputs.set(meta.path.endsWith('/') ? `${meta.path.slice(1)}index.html` : meta.path.slice(1), layout(meta, html));
  if (!meta.noindex) indexed.push(meta.path);
}
outputs.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexed.sort().map(path => `  <url><loc>${site.url}${path}</loc></url>`).join('\n')}
</urlset>
`);

const stale = [];
for (const [path, content] of outputs) {
  const target = join(root, path);
  let current = null;
  try { current = readFileSync(target, 'utf8'); } catch { /* arquivo ainda não gerado */ }
  if (current === content) continue;
  stale.push(path);
  if (!check) {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
}
if (check && stale.length) {
  console.error(`Desatualizados: ${stale.join(', ')}. Rode npm run build.`);
  process.exitCode = 1;
} else if (!check) console.log(stale.length ? `Gerados: ${stale.join(', ')}` : 'Nada a atualizar.');
