// Atividades além das missões: regras do Ensine o Tabitron (chave prof), da Caça ao erro e da Missão sonora. Não usa a tela.
const grupos=n=>n===1?'1 grupo':`${n} grupos`;
const aoContrario=n=>+[...String(n)].reverse().join('');
// ---------- Ensine o Tabitron. Cada erro tem: resultado que ele daria, como o Tabitron pensou, a causa e os grupos que ele montou.
const ERROS={
faltou:{v:(a,b)=>a*b-b,fala:(a,b)=>`Eu juntei ${grupos(a-1)} de ${b}.`,causa:(a,b)=>`Faltou um grupo de ${b}.`,des:(a,b)=>[a-1,b]},
sobrou:{v:(a,b)=>a*b+b,fala:(a,b)=>`Eu juntei ${grupos(a+1)} de ${b}.`,causa:(a,b)=>`Entrou um grupo de ${b} a mais.`,des:(a,b)=>[a+1,b]},
soma:{v:(a,b)=>a+b,fala:(a,b)=>`Eu fiz ${a} + ${b}.`,causa:(a,b)=>`Ele somou ${a} e ${b}, sem formar grupos.`,des:()=>null},
vizinha:{v:(a,b)=>a*b-a,fala:(a,b)=>`Eu juntei ${grupos(a)} de ${b-1}.`,causa:(a,b)=>`Cada grupo ficou com ${b-1}, e não com ${b}.`,des:(a,b)=>[a,b-1]},
invertido:{v:(a,b)=>a*b>11&&a*b%10?aoContrario(a*b):NaN,fala:(a,b)=>`Eu contei os ${grupos(a)}. Depois escrevi ${aoContrario(a*b)} bem depressa!`,causa:()=>'Ele trocou os algarismos de lugar.',des:(a,b)=>[a,b]},
juntar:{v:(a,b)=>{const[p,o]=separa(a);return o>0?a*b+10:NaN},fala:(a,b)=>{const[p,o]=separa(a);return`Eu fiz ${p*b} + ${o*b} e achei ${a*b+10}.`},causa:(a,b)=>{const[p,o]=separa(a);return`Ele se enganou ao somar ${p*b} e ${o*b}.`},des:(a,b)=>[a,b]}};
// Separa os grupos em duas partes fáceis: 7 = 5 + 2. Para 9 e 8, completar 10 e tirar
const separa=a=>({2:[1,1],3:[2,1],4:[2,2],5:[2,3],6:[5,1],7:[5,2],8:[4,4],9:[5,4],10:[5,5]}[a]);
const errado=(t,a,b)=>{const v=ERROS[t].v(a,b);return v>0&&v!==a*b&&Number.isInteger(v)?v:null};
const mistura=(l,r)=>l.map(x=>[r(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
function criaCaso(tipo,a,b,r=Math.random){const tot=a*b,v=tipo==='certo'?tot:errado(tipo,a,b);if(v==null)return null;
  // Distratores: só causas que dariam OUTRO resultado, para existir uma única explicação certa
  const outras=tipo==='certo'?[]:mistura(Object.keys(ERROS).filter(t=>t!==tipo&&errado(t,a,b)!==null&&errado(t,a,b)!==v&&t!=='juntar'),r).slice(0,2),causas=mistura([tipo,...outras],r);
  const menos=a>8&&a<10,[p,o]=menos?[10,10-a]:separa(a),sg=menos?'−':'+',certa=`${p} × ${b} ${sg} ${o} × ${b}`,ruins=[`${p} × ${b} ${sg} ${o+1} × ${b}`,`${p} × ${b} ${sg} ${o}`];
  return{tipo,a,b,tot,v,k:chave(a,b),causas,caminhos:mistura([certa,...ruins],r),certa,partes:[p,o,sg]}}
// Erros que a criança já cometeu e superou: a conta em que aconteceram está firme hoje
const superados=S=>{const t={};for(const k of FACTS)if(nivel(S,k)>2)for(const[e,n]of Object.entries(S.f[k].e||{}))if(ERROS[e])t[e]=(t[e]||0)+n;return Object.keys(t).sort((x,y)=>t[y]-t[x])};
const sabidas=(S,n=3)=>FACTS.filter(k=>nivel(S,k)>=n);
const MINPROF=3;
function casosProf(S,n=3,r=Math.random){const l=sabidas(S),pool=mistura(l.length>=MINPROF?l:sabidas(S,2),r);if(pool.length<MINPROF)return null;const sup=superados(S),tipos=[...sup,...mistura(Object.keys(ERROS).filter(t=>!sup.includes(t)),r)],out=[],certoEm=r()<.5?1+Math.floor(r()*(n-1)):-1;
  for(const k of pool){if(out.length===n)break;let[a,b]=k.split('x').map(Number);if(r()<.5)[a,b]=[b,a];if(b<3||a<3)if(pool.length>n+3&&r()<.8)continue;const t=out.length===certoEm?'certo':tipos.find(t=>errado(t,a,b)!==null&&!out.some(c=>c.tipo===t)&&criaCaso(t,a,b,r)?.causas.length>1);if(t)out.push(criaCaso(t,a,b,r))}
  for(let i=0;out.length<n&&i<60;i++){const[a,b]=sorte(pool,r).split('x').map(Number),c=criaCaso(sorte(['faltou','sobrou'],r),a,b,r);if(c?.causas.length>1)out.push(c)}return out.length===n?out:null}
// ---------- Caça ao erro: achar a conta errada, ou o caminho que não dá o mesmo resultado
function criaCaca(S,modo,r=Math.random){const l=sabidas(S).length>3?sabidas(S):sabidas(S,2);if(l.length<4)return null;
  if(modo==='conta'){const ks=mistura(l,r).slice(0,4),alvo=ks[0],[a,b]=alvo.split('x').map(Number),ts=mistura(['faltou','sobrou','vizinha','invertido'],r),t=ts.find(t=>errado(t,a,b)!==null);return leCaca({t:'conta',ops:mistura(ks.map(k=>{const[x,y]=k.split('x').map(Number);return`${x} × ${y} = ${k===alvo?errado(t,a,b):x*y}`}),r)})}
  const k=sorte(l.filter(k=>!quadrada(k)&&+k.split('x')[1]>3).concat(l).slice(0,40),r),[b,a]=k.split('x').map(Number),[p,o]=separa(a),ruim=sorte([`${p} × ${b} + ${o+1} × ${b}`,`${p} × ${b} + ${o}`,`${10} × ${b} − ${11-a} × ${b}`].filter(e=>valorDe(e)!==a*b),r),bons=[`${p} × ${b} + ${o} × ${b}`,quadrada(k)?`${a-1} × ${b} + ${b}`:`${b} × ${a}`,`${a-1} × ${b} + ${b}`].filter((e,i,l)=>l.indexOf(e)===i).slice(0,3);
  return leCaca({t:'caminho',ops:mistura([ruim,...bons],r),tot:a*b})}
// Confere sozinho qual é o invasor: exatamente um. Vale também para dados salvos.
function leCaca(o){if(!o||!Array.isArray(o.ops)||o.ops.length<3||o.ops.length>4)return null;const ok=x=>{if(typeof x!=='string')return null;if(o.t==='conta'){const[e,v,z]=x.split(' = ');return z===undefined&&/^\d+$/.test(v||'')&&!isNaN(valorDe(e))?valorDe(e)===+v:null}const v=valorDe(x);return isNaN(v)?null:v===o.tot};
  const c=o.ops.map(ok);if(c.includes(null)||c.filter(x=>!x).length!==1)return null;const i=c.indexOf(false),e=o.ops[i].split(' = ')[0];return{t:o.t==='conta'?'conta':'caminho',ops:o.ops,tot:o.tot,ans:i,conta:e,certo:valorDe(e)}}
const casosCaca=(S,r=Math.random)=>{const l=['conta','caminho','conta'].map(m=>criaCaca(S,m,r));return l.every(Boolean)?l:null};
// ---------- Missão sonora: até 24 foguetes, para nunca exigir contagem longa
const TIPOSOM=['montar','reta','separar','repartir'];
const leSom=(t,a,b)=>TIPOSOM.includes(t)&&Number.isInteger(a)&&Number.isInteger(b)&&a>1&&b>1&&a<7&&b<7&&a*b<=24&&(t!=='separar'||a>2)?{t,a,b,ans:t==='repartir'?b:a*b,p:t==='separar'?Math.ceil(a/2):0}:null;
function casosSom(S,r=Math.random){const out=[],outros=mistura(TIPOSOM.slice(1),r);for(const t of['montar',outros[0],outros[1]]){let c=null;while(!c)c=leSom(t,inteiro(2,6,r),inteiro(2,5,r));out.push(c)}return out}
// A dica anda pela soma e para antes do último grupo: nunca diz o total
function dicaSom({t,a,b}){if(t==='repartir')return`Pense: ${a} vezes quanto dá ${a*b}?`;const l=Array.from({length:a-1},(_,i)=>(i+1)*b);return`Some de ${b} em ${b}: ${l.join(', ')}. Falta ${t==='reta'?'um salto':'um grupo'} de ${b}.`}
// ---------- Fábrica: três contas que a criança já conhece
const casosFusao=(S,r=Math.random)=>{const l=sabidas(S,2);return Array.from({length:3},(_,i)=>{const k=l.length>2?mistura(l,r)[i]:['2x3','2x4','2x5'][i],[a,b]=k.split('x').map(Number);return{a,b}})};
// Guarda e recupera a atividade em andamento
const cruA={prof:c=>[c.tipo,c.a,c.b,c.causas,c.caminhos],caca:c=>({t:c.t,ops:c.ops,tot:c.tot}),som:c=>[c.t,c.a,c.b],fusao:c=>[c.a,c.b]};
// Mantém a ordem das opções salvas, desde que sejam as mesmas opções possíveis
function mesmaOrdem(c,causas,caminhos){if(!c)return c;const unico=l=>Array.isArray(l)&&new Set(l).size===l.length;
  if(c.tipo!=='certo'&&unico(causas)&&causas.length>1&&causas.length<4&&causas.includes(c.tipo)&&causas.every(t=>ERROS[t]&&(t===c.tipo||errado(t,c.a,c.b)!==null&&errado(t,c.a,c.b)!==c.v)))c.causas=causas;
  if(unico(caminhos)&&caminhos.length===c.caminhos.length&&caminhos.every(e=>c.caminhos.includes(e)))c.caminhos=caminhos;return c}
function limpaSessA(s){if(!recente(s)||!cruA[s.m]||!Array.isArray(s.l)||s.l.length!==3)return null;const de=x=>Number.isInteger(x)&&x>1&&x<11;
  const l=s.l.map(c=>{try{return typeof refA!=='undefined'&&refA[s.m]?refA[s.m](c):s.m==='prof'?(de(c[1])&&de(c[2])&&(c[0]==='certo'||ERROS[c[0]])?mesmaOrdem(criaCaso(c[0],c[1],c[2]),c[3],c[4]):null):s.m==='caca'?leCaca(c):s.m==='som'?leSom(...c):de(c[0])&&de(c[1])?{a:c[0],b:c[1]}:null}catch{return null}});
  if(l.includes(null)||s.m==='fusao'&&PECAS[s.alvo]?.origem!=='fusao')return null;return{m:s.m,id:/^[\w-]{1,30}$/.test(s.id||'')?s.id:idMissao(),l,i:Math.round(num(s.i,0,3,0)),passo:Math.round(num(s.passo,0,4,0)),got:num(s.got,0,99,0),g:Math.round(num(s.g,0,8,0)),p:Math.round(num(s.p,1,8,1)),mt:s.mt?1:0,err:Math.round(num(s.err,0,99,0)),fora:Array.isArray(s.fora)?s.fora.filter(x=>[0,1,2,3].includes(x)).slice(0,3):[],alvo:s.alvo||null,dia:s.dia}}
if(typeof module!=='undefined')module.exports={ERROS};
