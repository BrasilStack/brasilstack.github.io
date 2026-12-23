// Alterna a arte do hero entre "cada sistema integra tudo" (4 x 4 = 16) e "base comum" (4 + 4 = 8).
// Sem este script, ou com movimento reduzido, permanece o estado final desenhado no HTML.
(() => {
  const hero = document.querySelector('.hero');
  const stage = hero?.querySelector('.art-stage');
  if (!stage) return;

  const wires = stage.querySelector('.art-wires');
  const packets = stage.querySelector('.art-packets');
  const base = stage.querySelector('.art-base');
  const count = hero.querySelector('.art-count');
  const title = hero.querySelector('.art-text strong');
  const detail = hero.querySelector('.art-text span');
  const toggle = hero.querySelector('.motion-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // Geometria no viewBox do SVG.
  const COLUMNS = [54, 178, 302, 426];
  const TOP = 70;
  const MIDDLE = 215;
  const BOTTOM = 360;
  // Duração, em segundos, de cada fase do ciclo.
  const TANGLED = 4;
  const ORGANIZE = 1.8;
  const ORGANIZED = 6.5;
  const RETURN = 1.4;
  const CYCLE = TANGLED + ORGANIZE + ORGANIZED + RETURN;
  const TEXT = {
    tangled: ['integrações', 'Cada sistema refaz o mesmo trabalho.'],
    organized: ['conexões', 'Uma base comum atende a todos.']
  };

  const mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
  // Dispersão fixa: o emaranhado parece aleatório, mas é igual a cada visita.
  const scatter = seed => { const n = Math.sin(seed * 127.1) * 43758.5453; return (n - Math.floor(n)) * 2 - 1; };
  const staticWires = [...wires.childNodes];

  const links = COLUMNS.flatMap((from, i) => COLUMNS.map((to, j) => {
    const id = i * 4 + j + 1;
    return {
      from, to, id,
      path: document.createElementNS('http://www.w3.org/2000/svg', 'path'),
      packet: document.createElementNS('http://www.w3.org/2000/svg', 'circle'),
      // Dois pontos intermediários e suas tangentes no estado emaranhado.
      x1: 240 + scatter(id) * 215, y1: 165 + scatter(id + 20) * 55,
      x2: 240 + scatter(id + 40) * 215, y2: 265 + scatter(id + 60) * 55,
      tx: scatter(id + 80) * 85, ty: scatter(id + 100) * 60
    };
  }));

  let time = 0;
  let last = 0;
  let frame = 0;
  let visible = true;
  let paused = false;
  let label = '';

  function orderAt(seconds) {
    const t = seconds % CYCLE;
    if (t < TANGLED) return 0;
    if (t < TANGLED + ORGANIZE) return ease((t - TANGLED) / ORGANIZE);
    if (t < CYCLE - RETURN) return 1;
    return 1 - ease((t - CYCLE + RETURN) / RETURN);
  }

  function draw() {
    const order = orderAt(time);
    const loose = 1 - order;
    const color = `rgb(${mix(143, 255, order)},${mix(172, 223, order)},${mix(230, 0, order)})`;
    for (const link of links) {
      const { from, to, id } = link;
      const sway = Math.sin(time * 1.1 + id) * 9;
      const x1 = mix(link.x1 + sway, from, order), y1 = mix(link.y1 - sway, MIDDLE, order);
      const x2 = mix(link.x2 - sway, to, order), y2 = mix(link.y2 + sway, MIDDLE, order);
      const tx = link.tx * loose, ty = link.ty * loose;
      link.path.setAttribute('d',
        `M${from} ${TOP}C${from} ${TOP + 45} ${x1 - tx} ${y1 - ty} ${x1} ${y1}` +
        `C${x1 + tx} ${y1 + ty} ${x2 - tx} ${y2 + ty} ${x2} ${y2}` +
        `C${x2 + tx} ${y2 - ty} ${to} ${BOTTOM - 45} ${to} ${BOTTOM}`);
      link.path.style.stroke = color;
      link.path.style.strokeWidth = mix(1.6, 2.5, order);
      const point = link.path.getPointAtLength(link.path.getTotalLength() * ((time * .22 + id * .37) % 1));
      link.packet.setAttribute('cx', point.x);
      link.packet.setAttribute('cy', point.y);
    }
    // A base surge na segunda metade da reorganização, quando os fios já convergem.
    const reveal = Math.max(0, order * 2 - 1);
    base.setAttribute('opacity', reveal);
    base.setAttribute('transform', `translate(240 ${MIDDLE}) scale(${mix(.7, 1, reveal)} 1)`);
    showStatus(order);
  }

  function showStatus(order) {
    count.textContent = Math.round(mix(16, 8, order));
    const next = order < .5 ? 'tangled' : 'organized';
    if (next === label) return;
    label = next;
    [title.textContent, detail.textContent] = TEXT[next];
  }

  function tick(now) {
    // O timestamp do primeiro frame pode ser anterior a performance.now().
    time += Math.min(Math.max(now - last, 0) / 1000, .05);
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    toggle.hidden = reduced.matches;
    if (reduced.matches) {
      time = TANGLED + ORGANIZE;
      draw();
      wires.replaceChildren(...staticWires);
      packets.replaceChildren();
      return;
    }
    wires.replaceChildren(...links.map(link => link.path));
    packets.replaceChildren(...links.map(link => link.packet));
    draw();
    if (paused || !visible || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  links.forEach(link => link.packet.setAttribute('r', 3));
  toggle.addEventListener('click', () => {
    paused = !paused;
    toggle.textContent = paused ? 'Retomar animação' : 'Pausar animação';
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  new IntersectionObserver(entries => { visible = entries.at(-1).isIntersecting; sync(); }).observe(hero);
  sync();
})();
