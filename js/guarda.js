// Guarda do progresso: gravação, conferência, cópias neste aparelho e recuperação. Nada sai do aparelho.
// CH2 é o progresso. CHA é o espelho das atividades abertas. CHC são as cópias. CHQ guarda um progresso danificado, para não ser apagado.
const CHC=CH2+'-copias',CHQ=CH2+'-danificado',MOTIVO={dia:'Cópia do dia',versao:'Antes de atualizar o jogo',missao:'Depois de uma missão',antes:'Antes de apagar'},QUANTAS={dia:3,versao:2,missao:1,antes:2};
const marcaD=t=>{let h=0x811c9dc5;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),0x01000193);return(h>>>0).toString(36)};
const inteiroOk=t=>{try{const o=JSON.parse(t);return o?.v===2&&!!o.P&&typeof o.P==='object'&&Object.values(o.P).some(p=>p&&typeof p==='object'&&p.S&&typeof p.S==='object')}catch{return false}};
const temProgresso=o=>Object.values(o.P).some(p=>p.S.n||p.S.r||p.S.px||p.S.c||Object.keys(p.S.f).length||Object.keys(p.at||{}).length);
let lugar=null,recuperado='';
function copias(){try{const l=JSON.parse(lugar.getItem(CHC));return(Array.isArray(l)?l:[]).filter(c=>c&&typeof c.d==='string'&&marcaD(c.d)===c.s&&inteiroOk(c.d)).sort((a,b)=>b.t-a.t)}catch{return[]}}
function guardaCopia(d,m,ver){if(!inteiroOk(d))return false;const s=marcaD(d);let l=copias().filter(c=>c.s!==s);const h=new Date().toDateString();if(m==='dia')l=l.filter(c=>c.m!=='dia'||new Date(c.t).toDateString()!==h);
  l.unshift({t:Date.now(),m,ver,s,d});const q={};l=l.filter(c=>(q[c.m]=(q[c.m]||0)+1)<=(QUANTAS[c.m]||1));
  while(l.length){try{lugar.setItem(CHC,JSON.stringify(l));guardaFora(d,ver);return true}catch{l.pop()}}guardaFora(d,ver);return false}
const fazCopia=m=>!outraAba&&temProgresso(D)&&guardaCopia(JSON.stringify(D),m,VERSAO);
// Grava. Se o navegador recusar, avisa uma vez e tenta a segunda gaveta.
function gravar(antes){D.ver=VERSAO;const t=JSON.stringify(D);try{localStorage.setItem(CH2,t);localStorage.setItem(CHA,JSON.stringify(Object.fromEntries(Object.entries(D.P).map(([i,p])=>[i,{at:p.at,ms:p.ms,ts:p.ts}]))));return true}
  catch{try{localStorage.removeItem(CHC);localStorage.setItem(CH2,t);return true}catch{}guardaFora(t,VERSAO);if(antes)falar('Atenção: este navegador não está guardando o progresso. Peça a um adulto para baixar o backup na parte dos responsáveis.');return false}}
// Abre o progresso. Danificado ou sumido: usa a cópia mais recente que passa na conferência.
function abrirGuarda(st){lugar=st;let t=null;try{t=st.getItem(CH2)}catch{}
  if(t&&inteiroOk(t)){const v=JSON.parse(t).ver||'anterior';if(v!==VERSAO)guardaCopia(t,'versao',v);return carregar(st)}
  if(t)try{st.setItem(CHQ,t)}catch{}
  const c=copias()[0];if(!c)return carregar(st);recuperado=`Recuperei o progresso guardado em ${quando(c.t)}.`;return carregar({getItem:k=>k===CH2?c.d:st.getItem(k)})}
const quando=t=>{const d=new Date(t);return`${d.toLocaleDateString('pt-BR')}, às ${d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}`};
const avisaGuarda=()=>{if(recuperado){$('aviso').textContent=recuperado;falar(recuperado);recuperado=''}};
const listaCopias=()=>copias().map((c,i)=>`<li><span><b>${quando(c.t)}</b><br>${MOTIVO[c.m]||'Cópia'}, versão ${esc(c.ver||'')}: ${Object.values(JSON.parse(c.d).P).map(p=>`${esc(p.nome||'Piloto')}, ${Math.round(p.S.r||0)} missões`).join('; ')}</span><button data-a="cop-${i}">Recuperar<span class="sr"> a cópia de ${quando(c.t)}</span></button></li>`).join('')||'<li>Ainda não há cópias. A primeira é feita no fim da próxima missão.</li>';
function baixar(t,nome){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'application/json'}));a.download=nome;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
// ---------- Segunda gaveta: IndexedDB. Só a última cópia. Serve quando a principal some ou não aceita gravar.
const gaveta=f=>new Promise((ok,no)=>{try{const r=indexedDB.open('galaxia-da-tabuada',1);r.onupgradeneeded=()=>r.result.createObjectStore('copia');r.onerror=()=>no(r.error);r.onsuccess=()=>{const b=r.result;try{const q=f(b.transaction('copia','readwrite').objectStore('copia'));q.onsuccess=()=>{ok(q.result);b.close()};q.onerror=()=>{no(q.error);b.close()}}catch(e){b.close();no(e)}}}catch(e){no(e)}});
const guardaFora=(d,ver)=>gaveta(s=>s.put({t:Date.now(),ver,s:marcaD(d),d},'ultima')).catch(()=>{});
// Se o jogo abriu vazio e a segunda gaveta tem progresso, ele volta
async function buscaFora(){if(temProgresso(D))return false;try{const c=await gaveta(s=>s.get('ultima'));if(!c||marcaD(c.d)!==c.s||!inteiroOk(c.d)||temProgresso(D)||modo!=='inicio')return false;D=carregar({getItem:k=>k===CH2?c.d:null});if($('guide').open)$('guide').close();S=perfil().S;A=perfil().A;aplicar();inicio(undefined,'casa');salvar();recuperado=`Recuperei o progresso guardado em ${quando(c.t)}.`;avisaGuarda();return true}catch{return false}}
// Pede ao navegador para não limpar os dados por falta de espaço. Ele pode recusar.
const pedeGuarda=()=>{try{navigator.storage?.persist?.().catch(()=>{})}catch{}};
