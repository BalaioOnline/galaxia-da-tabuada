// Economia: catálogo, compras, recompensas e níveis. Não acessa a tela.
// Nada aqui muda a dificuldade nem dá respostas: equipamento é só aparência.
const ENCAIXES=['capacete','armadura','bracos','botas','costas','livro'],TODOS_ENC=[...ENCAIXES,'mao'],NOMEENC={capacete:'Capacete',armadura:'Armadura',bracos:'Braços',botas:'Botas',costas:'Mochila ou asas',livro:'Livro',mao:'Escudo'};
const GANHOS={montar:2,ajuda:2,sozinho:3,trio:3,refazer:2,recuperar:3,estrategia:5,missao:5,dominar:10,planeta:30,caso:4,rodada:3},PAGAMISSAO={3:3,5:5,10:10}; // a missão paga pelo tamanho
// Preços por encaixe na ordem: botas, braços, livro, costas, armadura, capacete
const COLECOES={fogo:['Guardião do Fogo','do Fogo',[10,20,25,40,50,60]],gelo:['Explorador do Gelo','do Gelo',[15,25,30,45,55,70]],raios:['Senhor dos Raios','dos Raios',[25,45,50,60,80,90]],natureza:['Guardião da Natureza','da Natureza',[25,45,50,60,80,90]],arco:['Viajante Arco-Íris','Arco-Íris',[45,60,70,90,110,130]],sombras:['Guardião das Sombras','das Sombras',[45,65,70,100,120,150]],cristais:['Mestre dos Cristais','de Cristal',[80,100,120,180,200,240]],imperador:['Imperador Galáctico','do Imperador',[120,150,200,250,350,450]]};
const ORDEMP=['botas','bracos','livro','costas','armadura','capacete'];
const RARIDADES=[['Comum','●',30],['Especial','▲',70],['Raro','■',150],['Épico','◆',300],['Lendário','★',9999]],raridade=p=>RARIDADES.find(r=>p<=r[2]);
// Conquistas do conhecimento: não têm preço. n = tabuada; 0 = todas
const SABER={dobro:['Botas do Dobro','botas',2],decimal:['Capacete Decimal','capacete',10],energia:['Escudo de Energia','mao',5],triplo:['Propulsor Triplo','costas',3],quadrupla:['Armadura Quádrupla','armadura',4],plasma:['Asas de Plasma','costas',9],titanio:['Braços de Titânio','bracos',6],galactica:['Mochila Galáctica','costas',8],supremo:['Livro Supremo','livro',7],mestre:['Coroa do Mestre da Tabuada','capacete',0]};
const PECAS={};for(const c in COLECOES)ORDEMP.forEach((e,i)=>PECAS[c+'-'+e]={id:c+'-'+e,col:c,enc:e,nome:`${NOMEENC[e]} ${COLECOES[c][1]}`,preco:COLECOES[c][2][i],origem:'cristais'});
for(const s in SABER)PECAS[s+'-'+SABER[s][1]]={id:s+'-'+SABER[s][1],col:s,enc:SABER[s][1],nome:SABER[s][0],preco:null,origem:'saber',tab:SABER[s][2]};
// Fusões: usam duas armaduras que a criança já tem, e as duas continuam com ela. A "luz" vem da coleção Arco-Íris.
const FUSOES={vapor:['Armadura de Vapor','fogo','gelo'],fplasma:['Armadura de Plasma','fogo','raios'],diamante:['Armadura de Diamante','gelo','cristais'],solar:['Armadura Solar','natureza','arco'],cosmica:['Armadura Cósmica','cristais','raios']};
for(const f in FUSOES)PECAS[f+'-armadura']={id:f+'-armadura',col:f,enc:'armadura',nome:FUSOES[f][0],preco:null,origem:'fusao',comp:FUSOES[f].slice(1).map(c=>c+'-armadura')};
for(const p of Object.values(PECAS))if(p.enc==='costas'&&p.origem==='cristais')p.nome=({fogo:'Mochila',raios:'Mochila',imperador:'Capa',cristais:'Anel'}[p.col]||'Asas')+' '+COLECOES[p.col][1];
const tem=(S,id)=>S.inv.includes(id),daColecao=c=>ORDEMP.map(e=>PECAS[c+'-'+e]),feitas=(S,c)=>daColecao(c).filter(p=>tem(S,p.id)).length;
function comprar(S,id){const p=PECAS[id];if(!p||p.preco==null)return{ok:false,motivo:'indisponivel'};if(tem(S,id))return{ok:false,motivo:'repetida'};if(S.c<p.preco)return{ok:false,motivo:'saldo',falta:p.preco-S.c};S.c-=p.preco;S.inv.push(id);S.des=S.des.filter(x=>x!==id);return{ok:true,completa:feitas(S,p.col)===6}}
function vestir(S,id){const p=PECAS[id];if(!p||!tem(S,id))return false;S.eq[p.enc]=p.col;return true}
const tirar=(S,enc)=>{delete S.eq[enc]};
function desejar(S,id){if(!PECAS[id]||PECAS[id].preco==null||tem(S,id))return false;if(S.des.includes(id))S.des=S.des.filter(x=>x!==id);else S.des=[id,...S.des].slice(0,8);return S.des.includes(id)}
const objetivo=S=>{const id=S.des[0];return id?{p:PECAS[id],falta:Math.max(0,PECAS[id].preco-S.c)}:null};
function favoritar(S,i){if(i<0||i>4)return false;S.fav[i]={eq:{...S.eq},h:S.h};for(let j=0;j<5;j++)S.fav[j]??=null;return true}
function usarFavorito(S,i){const f=S.fav[i];if(!f)return false;S.eq=Object.fromEntries(Object.entries(f.eq).filter(([e,c])=>tem(S,c+'-'+e)));S.h=S.own.includes(f.h)?f.h:0;return true}
// Níveis do Tabitron: pelo histórico de contas conquistadas, então nunca diminuem
// Três formas (capa da Prova 02). De qual nível cada uma começa: PROPOSTA, à espera da aprovação do Anderson. Mude só aqui.
// Nível 5 = 20 contas conquistadas. Nível 9 = 40 contas conquistadas. Nada disso se compra, e nenhuma forma se perde.
const FORMAS=[['Explorador',1,'Corpo branco e simples, antena dourada em forma de X e uma estrela no peito.'],['Guardião',5,'Armadura azul com bordas douradas, capacete com aletas, propulsores nas costas e um núcleo de energia no peito.'],['Comandante Galáctico',9,'Corpo maior, armadura azul e dourada, coroa com penacho vermelho, capa vermelha, ombreiras em forma de sol e um anel de energia em volta.']];
const formaDe=nv=>FORMAS.filter(f=>nv>=f[1]).length,formaVista=S=>formaDe(S.nvv||nivelTabi(S));
// Os nomes dos níveis seguem as formas. Até a 2.5 havia dez nomes, e dois deles repetiam os das formas em outra ordem.
const NIVEISTABI=Array.from({length:10},(_,i)=>FORMAS[formaDe(i+1)-1][0]),nivelTabi=S=>Math.min(10,1+Math.floor(conquistadas(S)/5));
// Prêmios por resposta. Cada bônus de domínio e de planeta sai uma única vez (S.rec e S.pl)
function premiar(S,q,res,r,trio){let g=res==='ok'?(q.t==='est'?GANHOS.estrategia:GANHOS.sozinho+(trio?GANHOS.trio:0)):res==='aj'?GANHOS.ajuda:0;const x=[];
  if(q.k&&r?.subiu&&r.nivel===3&&!S.rec.includes(q.k)){S.rec.push(q.k);g+=GANHOS.dominar;x.push('dominou')}
  if(r?.voltou){g+=GANHOS.recuperar;x.push('recuperou')}S.c+=g;return{g,x}}
// Cada pagamento tem um recibo. O mesmo recibo nunca paga duas vezes, nem depois de recarregar.
// Ficam os 4000 últimos (anos de uso). Desde a 2.4 o identificador traz um número de ordem do perfil (n1, n2...), que não depende do relógio.
// O que sair da lista deixa uma marca: identificador até ali e fora da lista já foi pago.
// Exceção: missões e atividades ainda abertas ficam em S.ab. Enquanto abertas, nunca são tidas como pagas pela marca, e os recibos delas nunca saem da lista.
const MAXPG=4000,raizId=id=>id.split('-')[0],ordemDe=id=>/^n[0-9a-z]{1,8}(-|$)/.test(id)?parseInt(raizId(id).slice(1),36):null,criadoEm=id=>/^m[0-9a-z]{8}/.test(id)?parseInt(id.slice(1,9),36):null;
const novoIdS=S=>'n'+(S.seq=(S.seq||0)+1).toString(36);
const pago=(S,id)=>{if(S.pg.includes(id))return true;if(S.ab?.includes(raizId(id)))return false;const o=ordemDe(id),t=criadoEm(id);return o!==null?o<=(S.pgs||0):t!==null&&t<=(S.pgt||0)};
// Registra como aberta. Quem já foi pago não reabre.
const abrirId=(S,id)=>{if(id&&!pago(S,id)&&!(S.ab||=[]).includes(id))S.ab=[id,...S.ab].slice(0,40)},fecharId=(S,id)=>{S.ab=(S.ab||[]).filter(x=>x!==id)};
function recibo(S,id){S.pg=[id,...S.pg];if(id===raizId(id))fecharId(S,id);
  while(S.pg.length>MAXPG){let i=S.pg.length-1;while(i>0&&S.ab?.includes(raizId(S.pg[i])))i--;const[x]=S.pg.splice(i,1),o=ordemDe(x);if(o!==null)S.pgs=Math.max(S.pgs||0,o);else S.pgt=Math.max(S.pgt||0,criadoEm(x)||0)}}
function premiarMissao(S,fase,velha,id='r'+S.r,min=5){if(pago(S,id))return{g:0,planetas:[],novas:[],repetida:true};recibo(S,id);
  let g=PAGAMISSAO[min]||GANHOS.missao;const x=[],novas=[];for(let p=Math.max(1,velha);p<S.p;p++)if(!S.pl.includes(p)){S.pl.push(p);g+=GANHOS.planeta;x.push(p)}S.c+=g;
  if(!S.inv.length&&S.r<=1){S.inv.push('fogo-botas');novas.push('fogo-botas')}novas.push(...premiosSaber(S));return{g,planetas:x,novas}}
// Conclusão inteira em um passo só: ou tudo acontece e é salvo, ou nada acontece
function concluirMissao(S,{id,ph,tam=5}){if(pago(S,id))return{repetida:true};const velha=S.p,bicho=S.r,pat=patente(S),sobe=ph===0?false:avancar(S);S.r++;const pm=premiarMissao(S,ph,velha,id,tam);return{velha,bicho,sobe,...pm,patente:patente(S)>pat?patente(S):null}}
function premiarCaso(S,id){if(pago(S,id))return 0;recibo(S,id);S.c+=GANHOS.caso;S.pc=(S.pc||0)+1;return GANHOS.caso}
function concluirAtividade(S,id){if(pago(S,id))return{repetida:true,g:0,patente:null};recibo(S,id);const pat=patente(S);S.px++;S.c+=GANHOS.rodada;return{g:GANHOS.rodada,patente:patente(S)>pat?patente(S):null}}
// ---------- Patentes: dedicação. Contam missões e atividades concluídas, nunca acertos. Nada se perde por ausência.
const PATENTES=[['Recruta Espacial',1],['Cadete',5],['Piloto',10],['Navegador',20],['Explorador',35],['Capitão',50],['Comandante',75],['Almirante',100],['Guardião Estelar',125],['Lenda da Galáxia',150]];
const missoesFeitas=S=>S.r+S.px,patente=S=>PATENTES.filter(p=>p[1]<=missoesFeitas(S)).length-1; // -1 = ainda sem patente
// ---------- Fusão
const podeFundir=(S,id)=>PECAS[id]?.origem==='fusao'&&!tem(S,id)&&PECAS[id].comp.every(c=>tem(S,c));
function fundir(S,id){if(!podeFundir(S,id))return false;S.inv.push(id);return true}
// ---------- Estação espacial. Três caminhos: cristais (c), patente (p) e contas conquistadas (k)
const MODULOS=[['bandeira','Bandeira','p',1],['quartos','Quartos dos bichos','c',40],['telescopio','Telescópio','k',10],['satelite','Satélite','c',70],['jardim','Jardim','c',100],['laboratorio','Laboratório','k',20],['observatorio','Observatório','p',3],['robo','Robô auxiliar','c',150],['nave','Espaçonave','c',240]];
const modulo=id=>MODULOS.find(m=>m[0]===id),faltaModulo=(S,id)=>{const[,,t,n]=modulo(id);return Math.max(0,t==='c'?n-S.c:t==='p'?PATENTES[n][1]-missoesFeitas(S):n-conquistadas(S))};
function construir(S,id){const m=modulo(id);if(!m||S.es.includes(id)||faltaModulo(S,id))return false;if(m[2]==='c')S.c-=m[3];S.es.push(id);return true}
function premiosSaber(S){const l=[];for(const s in SABER){const id=s+'-'+SABER[s][1];if(!tem(S,id)&&mereceu(S,id)){S.inv.push(id);l.push(id)}}return l}
// Peça do saber só vale com todas as contas da tabuada já conquistadas alguma vez (pk não diminui, então dificuldade posterior não tira nada)
const mereceu=(S,id)=>{const p=PECAS[id];return p.origem==='saber'?(p.tab?tabela(p.tab):FACTS).every(k=>S.f[k]?.pk>2):p.origem==='fusao'?p.comp.every(c=>S.inv.includes(c)):true};
// Teto folgado do que dá para ganhar com as respostas registradas. Pega valores absurdos sem mexer em quem jogou de verdade.
const gastos=S=>S.inv.reduce((t,i)=>t+(PECAS[i].preco||0),0)+S.es.reduce((t,i)=>t+(modulo(i)[2]==='c'?modulo(i)[3]:0),0)+S.own.reduce((t,i)=>t+[0,20,40,60,90,130][i],0);
const tetoCristais=S=>Math.max(0,2000+12*S.n+45*missoesFeitas(S)+5*(S.pc||0)-gastos(S));
// Limpa e confere a coerência. avisos recebe uma frase para cada coisa que precisou ser corrigida.
function limpaEcon(s,o,avisos=[]){const l=(x,f,n=99)=>[...new Set(Array.isArray(x)?x:[])].filter(f).slice(0,n);
  for(const k of FACTS){const f=s.f[k];if(!f)continue;if(f.n<1&&(f.pk>2||f.st>1)){f.pk=Math.min(f.pk,2);f.st=Math.min(f.st,1);avisos.push(`${k.replace('x',' × ')} estava como conquistada sem nenhuma resposta registrada. Vai ser conferida no jogo.`)}else f.pk=Math.max(f.pk,f.st>=0?nivelDe(f.st):0)}
  s.px=Math.round(num(o.px,0,1e5,0));s.pc=Math.round(num(o.pc,0,1e6,0));s.pg=l(o.pg,i=>typeof i==='string'&&/^[\w-]{1,40}$/.test(i),MAXPG);s.pgt=num(o.pgt,0,4e12,0);s.seq=Math.round(num(o.seq,0,1e9,0));s.pgs=Math.round(num(o.pgs,0,s.seq,0));s.ab=l(o.ab,i=>typeof i==='string'&&/^\w{1,30}$/.test(i)&&!s.pg.includes(i),40);for(const i of s.pg)s.seq=Math.max(s.seq,ordemDe(i)||0);
  s.inv=l(o.inv,i=>!!PECAS[i]);for(const t of['saber','fusao']){const ruins=s.inv.filter(i=>PECAS[i].origem===t&&!mereceu(s,i));if(ruins.length){s.inv=s.inv.filter(i=>!ruins.includes(i));avisos.push(...ruins.map(i=>`${PECAS[i].nome}: retirada, porque ${t==='saber'?'a tabuada ainda não foi conquistada':'faltam as armaduras que a formam'}.`))}}
  s.es=l(o.es,i=>!!modulo(i)&&(modulo(i)[2]!=='p'||PATENTES[modulo(i)[3]][1]<=missoesFeitas(s))&&(modulo(i)[2]!=='k'||conquistadas(s)>=modulo(i)[3]));s.bc=Math.round(num(o.bc,0,4,0));s.comp=Math.round(num(o.comp,-1,11,-1));if(s.comp>=s.r)s.comp=-1;
  s.des=l(o.des,i=>!!PECAS[i]&&PECAS[i].preco!=null&&!s.inv.includes(i),8);s.pl=l(o.pl,i=>Number.isInteger(i)&&i>0&&i<14);
  s.rec=FACTS.filter(k=>s.f[k]?.pk>2);
  const t=tetoCristais(s);if(s.c>t){avisos.push(`Cristais ajustados de ${s.c} para ${t}: o valor não combinava com as respostas registradas.`);s.c=t}
  const eq=e=>Object.fromEntries(Object.entries(e&&typeof e==='object'?e:{}).filter(([k,c])=>TODOS_ENC.includes(k)&&s.inv.includes(c+'-'+k)));s.eq=eq(o.eq);s.fav=(Array.isArray(o.fav)?o.fav:[]).slice(0,5).map(f=>f&&typeof f==='object'?{eq:eq(f.eq),h:s.own.includes(f.h)?f.h:0}:null);s.nvv=Math.round(num(o.nvv,0,nivelTabi(s),0))}
if(typeof module!=='undefined')module.exports={PECAS,COLECOES};
