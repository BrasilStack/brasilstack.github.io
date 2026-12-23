// Reproduz a seleção por vigência do motor de regras com uma regra fictícia.
(() => {
  const demo = document.querySelector('[data-vigencia]');
  if (!demo) return;
  // Meses contados a partir de novembro de 2025; cada período é [início, fim).
  const RULES = [
    { version: '1.0', from: 2, to: 8, limit: 1000 },
    { version: '2.0', from: 8, to: Infinity, limit: 1500 }
  ];
  const date = demo.querySelector('#demo-data');
  const amount = demo.querySelector('#demo-valor');
  const out = name => demo.querySelector(`[data-saida=${name}]`);
  const money = value => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const month = index => new Date(2025, 10 + index, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  function render() {
    const at = Number(date.value);
    const value = Number(amount.value);
    const rule = RULES.find(r => at >= r.from && at < r.to);
    out('data').textContent = month(at);
    out('valor').textContent = money(value);
    date.setAttribute('aria-valuetext', month(at));
    amount.setAttribute('aria-valuetext', money(value));
    for (const item of demo.querySelectorAll('[data-versao]')) {
      item.classList.toggle('is-active', item.dataset.versao === (rule?.version ?? 'nenhuma'));
    }
    if (!rule) {
      out('veredito').textContent = 'Não há regra em vigor nessa data. O motor não estima uma resposta.';
      out('regra').textContent = 'Nenhuma';
      out('motivo').textContent = 'RULE_NOT_FOUND';
      out('fonte').textContent = 'Nenhuma fonte cobre a data';
      return;
    }
    const matched = value >= rule.limit;
    out('veredito').textContent = matched
      ? 'A operação precisa de conferência adicional.'
      : 'A operação não precisa de conferência adicional.';
    out('regra').textContent = `conferencia-exemplo, versão ${rule.version}`;
    out('motivo').textContent = `${money(value)} é ${value === rule.limit ? 'igual a' : matched ? 'maior que' : 'menor que'} ${money(rule.limit)}`;
    out('fonte').textContent = 'Exemplo fictício, sem valor legal';
  }
  date.addEventListener('input', render);
  amount.addEventListener('input', render);
  render();
})();
