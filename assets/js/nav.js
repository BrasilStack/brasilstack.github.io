(() => {
  const menu = document.querySelector('.menu');
  const nav = document.getElementById('navlinks');
  const set = open => {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? 'Fechar' : 'Menu';
  };
  menu.addEventListener('click', () => set(!nav.classList.contains('open')));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !nav.classList.contains('open')) return;
    set(false);
    menu.focus();
  });
})();
