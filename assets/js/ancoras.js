// Endereços da antiga página única continuam funcionando.
(() => {
  const moved = {
    missao: '/sobre/', governanca: '/sobre/#governanca', estagio: '/sobre/#transparencia',
    lideranca: '/sobre/#governanca', maturidade: '/sobre/#maturidade', projetos: '/projetos/',
    roadmap: '/projetos/', arquitetura: '/tecnologia/', empresas: '/solucoes/',
    patrocinio: '/solucoes/#modalidades', documentacao: '/sobre/', comunidade: '/contato/', contato: '/contato/'
  };
  const target = moved[location.hash.slice(1)];
  if (target) location.replace(target);
})();
