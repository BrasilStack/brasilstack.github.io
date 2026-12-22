const raw = `.github|BrasilStack|Institucional|Perfil, governança e contribuição
especificacoes|Especificações|Plataforma|Contratos abertos, RFCs e padrões técnicos
nucleo|Núcleo|Plataforma|Identificadores nacionais, tipos e valores monetários
dados|Dados|Plataforma|Classificações e referências brasileiras
legislacao|Legislação|Regulatório|Fontes normativas, vigência e evidências
regras|Regras|Plataforma|Motor de regras determinístico e auditável
tributario|Tributário|Fiscal e tributário|Modelagem, cálculo e apuração de tributos
reforma-tributaria|Reforma tributária|Fiscal e tributário|IBS, CBS, IS e regras de transição
fiscal|Fiscal|Fiscal e tributário|NF-e, NFS-e e eventos fiscais eletrônicos
obrigacoes|Obrigações|Regulatório|Prazos, dependências e evidências
governo|Governo|Integrações|Conectores para serviços governamentais
assinatura-digital|Assinatura digital|Segurança|Certificados, integridade e assinaturas
simuladores|Simuladores|Plataforma|Ambientes de teste e integrações simuladas
sped|SPED|Fiscal e tributário|Escrituração digital e validações
retencoes|Retenções|Fiscal e tributário|Retenções de tributos e contribuições
incentivos-fiscais|Incentivos fiscais|Fiscal e tributário|Regimes especiais e elegibilidade
contabil|Contábil|Contabilidade e finanças|Plano de contas, lançamentos e demonstrações
financeiro|Financeiro|Contabilidade e finanças|Pagamentos e integração bancária
patrimonial|Patrimonial|Contabilidade e finanças|Ativos e controle patrimonial
auditoria|Auditoria|Regulatório|Evidências, rastreabilidade e controles
trabalhista|Trabalhista|Trabalho e previdência|Jornada, folha de pagamento e rescisões
previdenciario|Previdenciário|Trabalho e previdência|Contribuições e obrigações previdenciárias
beneficios|Benefícios|Trabalho e previdência|Benefícios empresariais e trabalhistas
esocial|eSocial|Trabalho e previdência|Integrações e validações de eventos
juridico|Jurídico|Jurídico e societário|Contratos e processos jurídicos
societario|Societário|Jurídico e societário|Constituição, alteração e encerramento empresarial
conformidade|Conformidade|Regulatório|Controles e obrigações regulatórias
regulatorio|Regulatório|Regulatório|Normas setoriais e autoridades
cadastros|Cadastros|Integrações|Cadastros empresariais e registros
licitacoes|Licitações|Integrações|Contratações públicas e licitações
licenciamento|Licenciamento|Regulatório|Alvarás, autorizações e licenças
consumidor|Consumidor|Jurídico e societário|Relações de consumo e processos
protecao-de-dados|Proteção de dados|Segurança|Privacidade, minimização e consentimento
comercio-exterior|Comércio exterior|Operações|Importação, exportação e Siscomex
aduaneiro|Aduaneiro|Operações|Classificações e processos aduaneiros
ambiental|Ambiental|Operações|Licenciamento e obrigações ambientais
imobiliario|Imobiliário|Operações|Registros e obrigações imobiliárias
documentos|Documentos|Plataforma|Geração e validação de documentos
cli|CLI|Plataforma|Ferramentas para desenvolvedores
inteligencia-artificial|Inteligência artificial|Plataforma|Pesquisa e análise regulatória assistida
portal|Portal|Plataforma|Documentação, catálogo e exemplos
infraestrutura|Infraestrutura|Plataforma|Automação, CI e observabilidade`;
const projects=raw.split('\n').map(line=>{const [repo,name,area,desc]=line.split('|');return {repo,name,area,desc}});
const $=id=>document.getElementById(id); const search=$('search'),category=$('category'),grid=$('project-grid'),more=$('more'),dialog=$('detail');let expanded=false;
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
for(const a of [...new Set(projects.map(p=>p.area))].sort((a,b)=>a.localeCompare(b,'pt-BR'))){const option=document.createElement('option');option.value=a;option.textContent=a;category.append(option)}
function el(tag,cls,value){const e=document.createElement(tag);if(cls)e.className=cls;if(value)e.textContent=value;return e}
function openDetail(p){$('detail-area').textContent=p.area;$('detail-name').textContent=p.name;$('detail-desc').textContent=p.desc;$('detail-repo').textContent='BrasilStack/'+p.repo;dialog.showModal()}
function render(){const q=fold(search.value.trim());const result=projects.filter(p=>(!category.value||p.area===category.value)&&fold(Object.values(p).join(' ')).includes(q)); const visible=expanded?result:result.slice(0,6);grid.replaceChildren();$('result-count').textContent=visible.length+' de '+result.length+' projetos';more.hidden=result.length<=6;more.textContent=expanded?'Ver menos projetos':'Ver todos os projetos';if(!result.length)grid.append(el('div','empty','Nenhum projeto encontrado. Experimente outro termo ou domínio.'));for(const p of visible){const b=el('button','project');b.type='button';b.append(el('span','domain',p.area),el('h3','',p.name),el('p','',p.desc),el('code','','/'+p.repo));b.addEventListener('click',()=>openDetail(p));grid.append(b)}}
for(const e of [search,category])e.addEventListener(e===search?'input':'change',()=>{expanded=false;render()});more.addEventListener('click',()=>{expanded=!expanded;render();if(!expanded)$('projetos').scrollIntoView({block:'start'})});for(const b of dialog.querySelectorAll('.close,.close-button'))b.onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});const menu=document.querySelector('.menu'),nav=$('navlinks');function setMenu(open){nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Fechar menu':'Abrir menu')}menu.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));for(const a of nav.querySelectorAll('a'))a.addEventListener('click',()=>{setMenu(false);nav.querySelectorAll('details[open]').forEach(group=>group.open=false)});render();
