(() => {
  const review = document.querySelector('[data-revisao]');
  if (!review) return;
  const button = review.querySelector('button');
  const person = review.querySelector('[data-saida=revisao]');
  const engine = review.querySelector('[data-saida=motor]');
  const initial = [person.textContent, engine.textContent];
  button.hidden = false;
  button.addEventListener('click', () => {
    const approved = review.classList.toggle('is-approved');
    button.textContent = approved ? 'Desfazer' : 'Aprovar a proposta';
    person.textContent = approved ? 'Aprovada, com responsável e data registrados.' : initial[0];
    engine.textContent = approved ? 'Liberado: a versão nova passa a valer em julho. A anterior fica no histórico.' : initial[1];
  });
})();
