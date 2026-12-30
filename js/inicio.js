// Último arquivo: carrega os dados e abre a tela inicial.
// ---------- Início
// Troca {heroi} pelo nome oficial nos textos fixos da página
{const w=document.createTreeWalker(document.body,4);while(w.nextNode())if(w.currentNode.data.includes('{heroi}'))w.currentNode.data=w.currentNode.data.replaceAll('{heroi}',HEROI);document.querySelectorAll('[aria-label*="{heroi}"]').forEach(e=>e.setAttribute('aria-label',e.getAttribute('aria-label').replaceAll('{heroi}',HEROI)))}
let larg=innerWidth;addEventListener('resize',()=>{if(innerWidth===larg)return;larg=innerWidth;caminho();if(!C?.pl||$('scene').className!=='bed')return;fileiras(C.pl,C.st==='monta'?{ate:C.i,corta:false}:{corta:C.t!=='g',fantasma:C.st==='ask'})});
$('tintas').innerHTML=`<defs>${TINTAS}${TINTAS2}${TINTAS3}${TINTAS4}<symbol id="cn" viewBox="0 0 40 40">${cristal()}</symbol><symbol id="cn2" viewBox="0 0 40 40">${cristal("lilas")}</symbol></defs>`;$('cab1').innerHTML=busto('incentivo');$('cab2').innerHTML=busto('lendo');
let guarda;try{guarda=window.localStorage}catch{guarda={getItem:()=>null}}
D=abrirGuarda(guarda);S=perfil().S;A=perfil().A;aplicar();inicio();ver('casa',false);salvar();avisaGuarda();buscaFora();if(!D.seen)guia();else setTimeout(chamaEvo,900);

document.documentElement.removeAttribute('data-carregando'); // tudo preenchido: mostra a tela de uma vez, sem nada pular

// ---------- Aplicativo instalável: só quando a página traz o manifesto (o HTML portátil e a versão hospedada no Claude não trazem)
// Duas abas: a última aberta fica com o jogo. A outra para de gravar, para nenhum progresso sumir.
addEventListener('storage',e=>{if(e.key!==CH2||!e.newValue||outraAba)return;outraAba=true;calar();clearInterval(relogio);clearTimeout(espera);document.querySelectorAll('dialog[open]').forEach(d=>d.close());$('dab').showModal();$('aqui').focus()});
$('dab').addEventListener('cancel',e=>e.preventDefault());$('aqui').onclick=()=>{outraAba=false;$('dab').close();AT=null;D=abrirGuarda(guarda);S=perfil().S;A=perfil().A;aplicar();inicio(undefined,'casa');salvar()};
// Fechar, trocar de aba ou bloquear a tela: grava antes de sair
addEventListener('pagehide',()=>{if(modo==='jogo'||modo==='teste')sessao();else salvar();fazCopia('dia')});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&!outraAba){if(modo==='jogo'||modo==='teste')sessao();else salvar()}});
let convite=null;const temManifesto=()=>!!document.querySelector('link[rel=manifest]');
addEventListener('beforeinstallprompt',e=>{e.preventDefault();convite=e;$('instala').hidden=false});
addEventListener('appinstalled',()=>{convite=null;$('instala').hidden=true;$('pwa').textContent='Instalado! Procure o ícone na tela inicial.'});
$('instala').onclick=async()=>{if(!convite)return;convite.prompt();await convite.userChoice;convite=null;$('instala').hidden=true};
if(temManifesto()&&'serviceWorker'in navigator&&/^https?:$/.test(location.protocol)){const havia=!!navigator.serviceWorker.controller;let novo=null,troca=false;
  const avisa=w=>{novo=w;$('atualiza').hidden=false};
  navigator.serviceWorker.register('sw.js').then(r=>{if(r.waiting&&havia)avisa(r.waiting);r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed'){if(navigator.serviceWorker.controller)avisa(w);else $('pwa').textContent='Pronto para funcionar sem internet.'}})})}).catch(()=>{});
  // Só troca de versão quando a pessoa pede. A missão aberta é salva antes.
  $('atualiza').onclick=()=>{if(modo==='jogo'||modo==='teste')sessao();troca=true;novo?.postMessage('trocar')};navigator.serviceWorker.addEventListener('controllerchange',()=>{if(troca)location.reload()});if(havia)$('pwa').textContent='Funciona sem internet neste aparelho.'}
