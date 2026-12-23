(() => {
  const map = document.getElementById('mapa');
  if (!map) return;
  const projects = JSON.parse(document.getElementById('projetos-dados').textContent);
  const byRepo = new Map(projects.map(p => [p.repo, p]));
  const nodes = [...map.querySelectorAll('.node')];
  const search = document.getElementById('search');
  const category = document.getElementById('category');
  const count = document.getElementById('result-count');
  const detail = document.getElementById('detail');
  const fold = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const placeholder = [...detail.childNodes];
  let selected = null;

  // Percorre a cadeia inteira, não só as dependências diretas.
  function reach(repo, next) {
    const found = new Set();
    const queue = [...next(repo)];
    while (queue.length) {
      const item = queue.pop();
      if (found.has(item)) continue;
      found.add(item);
      queue.push(...next(item));
    }
    return found;
  }
  const needs = repo => byRepo.get(repo).dependencias;
  const enables = repo => projects.filter(p => p.dependencias.includes(repo)).map(p => p.repo);

  function element(tag, text, className) {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  const names = repos => [...repos].map(repo => byRepo.get(repo).nome).join(', ');

  function select(repo) {
    selected = repo === selected ? null : repo;
    const before = selected ? reach(selected, needs) : new Set();
    const after = selected ? reach(selected, enables) : new Set();
    map.classList.toggle('has-selection', Boolean(selected));
    for (const node of nodes) {
      node.classList.toggle('is-selected', node.id === selected);
      node.classList.toggle('is-needed', before.has(node.id));
      node.classList.toggle('is-enabled', after.has(node.id));
      node.setAttribute('aria-pressed', String(node.id === selected));
    }
    detail.classList.toggle('is-open', Boolean(selected));
    if (!selected) return detail.replaceChildren(...placeholder);
    const project = byRepo.get(selected);
    const close = element('button', '×', 'close');
    close.type = 'button';
    close.setAttribute('aria-label', 'Limpar seleção');
    close.addEventListener('click', () => {
      const node = document.getElementById(project.repo);
      select(project.repo);
      node.focus();
    });
    detail.replaceChildren(
      close,
      element('h3', project.nome),
      element('p', project.entregue ? `Iniciado. ${project.entregue}` : `Planejado. ${project.descricao}.`, 'status'),
      element('p', before.size ? `Precisa antes de: ${names(before)}.` : 'Não depende de outro projeto.'),
      element('p', after.size > 8 ? `Sustenta outros ${after.size} projetos do mapa.` : after.size ? `Torna possível: ${names(after)}.` : 'Nenhum outro projeto depende dele por enquanto.')
    );
  }

  function filter() {
    const query = fold(search.value.trim());
    let total = 0;
    for (const node of nodes) {
      const visible = (!category.value || node.dataset.area === category.value) && fold(node.dataset.text).includes(query);
      node.hidden = !visible;
      node.parentElement.hidden = !visible;
      total += visible;
    }
    count.textContent = total === 0 ? 'Nenhum projeto encontrado. Tente outro termo.' : `${total} ${total === 1 ? 'projeto' : 'projetos'}`;
  }

  nodes.forEach(node => node.addEventListener('click', () => select(node.id)));
  search.addEventListener('input', () => { if (selected) select(selected); filter(); });
  category.addEventListener('change', () => { if (selected) select(selected); filter(); });
  const initial = location.hash.slice(1);
  if (byRepo.has(initial)) select(initial);
})();
