<p align="center"><img src="assets/brand/header.svg" alt="BrasilStack | Site institucional" width="100%"></p>

<p align="center"><img src="assets/brand/badge-tipo.svg" alt="Tipo: Institucional"></p>

# BrasilStack — site institucional

Site da organização em [brasilstack.com.br](https://brasilstack.com.br/), publicado pelo GitHub Pages a partir de `main` e da raiz deste repositório.

## Executar localmente

```sh
python3 -m http.server 8080
```

Abra `http://localhost:8080`. O site usa HTML, CSS e JavaScript sem dependências de runtime ou serviços externos.

## Conteúdo

O portal apresenta princípios e governança propostos, adoção por empresas, participação, patrocínio, liderança, ciclo de maturidade e a central de documentação. Não anuncia pessoas, patrocinadores ou estruturas não confirmadas. O catálogo interativo reúne 42 frentes previstas. Os repositórios e documentos estão privados e em desenvolvimento; o catálogo não representa produtos disponíveis em produção. O site não coleta dados nem oferece cálculos ou orientação regulatória.

## Verificações

Node.js 22 e Chromium são usados somente no desenvolvimento/CI:

```sh
npm ci
npx playwright install chromium
npm run check:js
npm test
npm audit --audit-level=high
```

O workflow `.github/workflows/quality.yml` executa os checks em push, pull request e execução manual; não publica o Pages.

## Identidade visual

O layout segue o baseline `brasilstack-site/site/`: slogan “Menos complexidade. Mais Brasil.”, paleta institucional, símbolo vetorial, catálogo, arquitetura, roadmap e comunidade.
