<p align="center"><img src="assets/brand/header.svg" alt="BrasilStack | Site institucional" width="100%"></p>

<p align="center"><img src="assets/brand/badge-tipo.svg" alt="Tipo: Institucional"></p>

# BrasilStack — site institucional

Site da organização em [brasilstack.com.br](https://brasilstack.com.br/), publicado pelo GitHub Pages a partir de `main` e da raiz deste repositório.

## Executar localmente

```sh
python3 -m http.server 8080
```

Abra `http://localhost:8080`. O site usa HTML, CSS e JavaScript sem dependências de runtime ou serviços externos.

## Páginas

| Endereço | Conteúdo |
|---|---|
| `/` | Mensagem principal, públicos e demonstração de vigência |
| `/solucoes/` | Situações por público, formas de trabalho e uso de IA |
| `/reforma-tributaria/` | Protótipo sobre a calculadora oficial |
| `/tecnologia/` | Como o motor decide, explica e recusa |
| `/projetos/` | Mapa das 42 frentes, com situação e dependências |
| `/sobre/` | Governança, maturidade e limites atuais |
| `/contato/` | Formulário que abre a mensagem pronta no WhatsApp, com formulário do Google e GitHub como alternativas |

Os HTML da raiz são gerados. Edite `_src/` e rode `npm run build`:

- `_src/pages/`: conteúdo de cada página;
- `_src/projetos.json`: catálogo, onda, dependências e situação;
- `_src/site.json`: endereço do site e canais de contato. `whatsapp` leva só dígitos, com código do país e DDD; `formulario` é o link de resposta do Google Forms.

O site não coleta dados; o formulário do Google abre em outra aba e guarda as respostas lá. Também não oferece cálculos ou orientação regulatória. As demonstrações usam regras fictícias, e o catálogo não representa produtos disponíveis em produção.

## Verificações

Node.js 22 e Chromium são usados somente no desenvolvimento/CI:

```sh
npm ci
npx playwright install chromium
npm run check
npm audit --audit-level=high
```

O workflow `.github/workflows/quality.yml` executa os checks em push, pull request e execução manual; não publica o Pages.

## Identidade visual

O layout segue o baseline `brasilstack-site/site/`: slogan “Menos complexidade. Mais Brasil.”, paleta institucional, símbolo vetorial, catálogo, arquitetura, roadmap e comunidade.
