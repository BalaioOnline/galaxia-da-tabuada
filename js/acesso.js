// Acessibilidade: modos prontos, voz, letras, cores e janelas.
// ---------- Acessibilidade
const MODOS=[['padrao','Padrão','Volta tudo ao começo.'],['baixa','Baixa visão','Letras 50% maiores, preto sobre branco, contornos fortes e cenário simples.'],['semvisao','Uso sem visão','Para usar com leitor de tela. O jogo descreve tudo em texto e espera você continuar.'],['calmo','Calmo','Sem vilão, sem desafio de tempo, menos opções e uma conta nova por vez.']];
const CKS=[['mov','Reduzir movimentos',''],['simples','Cenário simples',''],['contorno','Contornos e foco reforçados',''],['esp','Mais espaço entre letras e linhas',''],['vilao','Mostrar os vilões',''],['calmo','Ritmo calmo','Três opções, uma conta nova por vez e sem desafio de tempo.'],['auto','Passar sozinho para a próxima conta','Com narração, o jogo sempre espera o botão Continuar.'],['sv','Uso sem visão','Campo de resposta, foco guiado e botão para ouvir os grupos.']];
function aplicar(){const h=document.documentElement,d=h.dataset;d.t=A.tema;h.style.setProperty('--z',A.z);for(const c of['esp','mov','simples','contorno','sv'])d[c]=A[c]?1:0;d.big=A.z>=1.5?1:0;$('cx').hidden=!!A.calmo}
const op=(id,l,v,f)=>{$(id).innerHTML=l.map(([k,n])=>`<button type="button" data-o="${k}" aria-pressed="${String(v)===String(k)}">${n}</button>`).join('');$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;f(b.dataset.o);desenhaA();$(id).querySelector(`[data-o="${b.dataset.o}"]`)?.focus()}};
let mAtual='';function avisoVoz(){$('avisovoz').textContent=A.voz==='app'?textoVoz():A.voz==='leitor'?'O jogo fica em silêncio e entrega os textos ao leitor de tela, como TalkBack, VoiceOver ou NVDA.':''}
function desenhaA(){aplicar();op('pre',MODOS,mAtual,k=>{Object.assign(A,A0,PRESETS[k]);mAtual=k;falar(`Modo ${MODOS.find(m=>m[0]===k)[1]} ligado.`)});$('prex').textContent=MODOS.find(m=>m[0]===mAtual)?.[2]||'';
  op('ovoz',[['nao','Sem narração'],['app','Voz do jogo'],['leitor','Uso leitor de tela']],A.voz,k=>{A.voz=k;if(k==='app')falar('Olá! Eu vou ler o jogo para você.');else calar()});avisoVoz();
  op('oz',[[1,'Letra normal'],[1.25,'Maior'],[1.5,'Bem maior'],[2,'Dobro']],A.z,k=>A.z=+k);op('ot',[['normal','Cores do jogo'],['pb','Preto no branco'],['bp','Branco no preto'],['ap','Amarelo no preto']],A.tema,k=>A.tema=k)}
function abreA(){$('sl1').innerHTML=[['vel','Velocidade da voz e dos grupos',.5,1.5],['volv','Volume da voz',0,1],['vole','Volume dos efeitos',0,1]].map(([k,n,a,b])=>`<div class="lin"><label for="r_${k}">${n}</label><input type="range" id="r_${k}" min="${a}" max="${b}" step=".1" value="${A[k]}"></div>`).join('');
  $('ck').innerHTML=CKS.map(([k,n,x])=>`<div class="lin"><label for="c_${k}">${n}</label><input type="checkbox" id="c_${k}" ${A[k]?'checked':''} ${x?`aria-describedby="x_${k}"`:''}>${x?`<small id="x_${k}">${x}</small>`:''}</div>`).join('');mAtual='';desenhaA();abreD('dac')}
$('sl1').oninput=e=>{A[e.target.id.slice(2)]=+e.target.value};$('sl1').onchange=e=>{if(e.target.id==='r_vole')snd('ding');else if(A.voz==='app')falar('A voz está assim.')};
$('ck').onchange=e=>{A[e.target.id.slice(2)]=e.target.checked?1:0;aplicar()};
$('pre').addEventListener('click',()=>CKS.forEach(([k])=>$('c_'+k).checked=!!A[k]));
let volta=null;function abreD(i){volta=document.activeElement;const d=$(i);if(!d.open)d.showModal();d.scrollTop=0;const h=d.querySelector('h2');h.focus();if(A.voz==='app')falar(h.textContent)}
function fechaD(i){$(i).close();if(volta?.isConnected)volta.focus()}
function depoisA(){salvar();fechaD('dac');if($('guide').open){gdraw();return}if(modo==='inicio'||modo==='fim'){inicio();caminho()}else{ator(exA,poA);vilao();if(C?.st==='ask'){conta1();mostra(...(C.bal?['bal']:['keys']),...(R.diag?['nsei']:R.test||C.refaz?[]:['tip']));extras();if(C.pl&&(C.help||C.t==='g'))fileiras(C.pl,{corta:C.t!=='g'})}}}
$('bac').onclick=$('gac').onclick=abreA;$('xac').onclick=depoisA;$('dac').addEventListener('cancel',e=>{e.preventDefault();depoisA()});

