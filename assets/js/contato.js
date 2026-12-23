// Monta a mensagem no navegador. Nada é enviado até a pessoa confirmar no WhatsApp ou no GitHub.
(() => {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const preview = document.getElementById('preview');
  const send = document.getElementById('send');
  const copy = document.getElementById('copy');
  const status = document.getElementById('form-status');
  const sendPublic = document.getElementById('send-public');
  const privateBase = send.href;
  const publicBase = sendPublic.href;
  const params = new URLSearchParams(location.search);

  const profile = [...form.elements.perfil].find(input => input.value === params.get('perfil'));
  if (profile) profile.checked = true;
  if ([...form.elements.interesse.options].some(option => option.value === params.get('interesse'))) {
    form.elements.interesse.value = params.get('interesse');
  }

  const interest = () => form.elements.interesse.selectedOptions[0].textContent;
  // O nome só entra na mensagem privada; a issue do GitHub é pública.
  function message({ includeName }) {
    const who = form.querySelector('[name=perfil]:checked')?.nextElementSibling.textContent;
    const name = includeName && form.elements.nome.value.trim();
    return [name && `Nome: ${name}`, who && `Perfil: ${who}`, `Interesse: ${interest()}`, form.elements.contexto.value.trim()].filter(Boolean).join('\n\n');
  }
  function update() {
    const text = message({ includeName: true });
    preview.textContent = text;
    status.textContent = '';
    const chat = new URL(privateBase);
    chat.searchParams.set('text', `Olá! Vim pelo site da BrasilStack.\n\n${text}`);
    send.href = chat;
    const url = new URL(publicBase);
    url.searchParams.set('title', `[Contato] ${interest()}`);
    url.searchParams.set('mensagem', message({ includeName: false }));
    sendPublic.href = url;
  }
  form.addEventListener('input', update);
  form.addEventListener('submit', event => event.preventDefault());
  for (const link of [send, sendPublic]) link.addEventListener('click', event => {
    if (form.elements.contexto.value.trim().length >= 20) return;
    event.preventDefault();
    status.textContent = 'Escreva ao menos uma frase sobre o contexto antes de continuar.';
    form.elements.contexto.focus();
  });
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(message({ includeName: true }));
      status.textContent = 'Mensagem copiada.';
    } catch {
      status.textContent = 'Não foi possível copiar. Selecione o texto acima.';
    }
  });
  form.hidden = false;
  copy.hidden = false;
  update();
})();
