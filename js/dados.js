// Armazenamento: perfis independentes, migração da versão 1, backup e restauração.
const CH1='horta-tabuada-v1',CH2='galaxia-tabuada-v2';
const A0={tema:'normal',z:1,esp:0,mov:0,simples:0,contorno:0,calmo:0,vilao:1,sv:0,voz:'nao',vel:1,volv:1,vole:1,mus:0,auto:1,lento:0};
const PRESETS={padrao:{},baixa:{tema:'pb',z:1.5,simples:1,contorno:1,mov:1},semvisao:{sv:1,voz:'leitor',auto:0,mov:1,simples:1},calmo:{calmo:1,vilao:0,mov:1,simples:1,auto:0}};
const novoS=()=>({n:0,f:{},best:0,p:1,x:{},c:0,r:0,h:0,own:[0],ver:[],est:{},hist:{},diag:null,m7:{},rs:0,sonda:null,pv:{},ud:0,ux:{},eq:{},inv:[],fav:[],des:[],pl:[],rec:[],nvv:0,tam:5,pb:{},pf:{},pg:[],pgt:0,seq:0,pgs:0,ab:[],cert:{},ep:{},ne:0,ct:{},px:0,pc:0,es:[],bc:0,comp:-1,fv:1});
const novoId=()=>'p'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36);
const novoPerfil=(nome,av=0,A={})=>({nome:String(nome||'Piloto').trim().slice(0,14)||'Piloto',av,S:novoS(),A:{...A0,...A},sess:null,sessT:null,sessA:null,at:{},ms:{},ts:{}});
const num=(v,a,b,p)=>typeof v==='number'&&isFinite(v)?Math.min(b,Math.max(a,v)):p;
const limpaMapa=(o,re)=>Object.fromEntries(Object.entries(o&&typeof o==='object'&&!Array.isArray(o)?o:{}).filter(([k,v])=>re.test(k)&&typeof v==='number'&&isFinite(v)&&v>=0));
const lista=(l,n,p)=>Array.isArray(l)&&l.length===n&&l.every(x=>typeof x==='number'&&isFinite(x)&&x>=0)?l.slice():p;
const pares=o=>Object.fromEntries(Object.entries(o&&typeof o==='object'?o:{}).filter(([k,v])=>/^\d+$/.test(k)&&lista(v,2,null)).map(([k,v])=>[k,v.slice()]));
// Aceita só o que conhece: serve para arquivos de backup e para dados danificados
function limpaS(o,avisos=[]){const s=novoS();if(!o||typeof o!=='object')return s;
  s.n=num(o.n,0,1e7,0);s.best=num(o.best,0,999,0);s.p=Math.round(num(o.p,1,13,1));s.c=Math.round(num(o.c,0,1e6,0));s.r=Math.round(num(o.r,0,1e5,0));s.own=[...new Set([0,...(Array.isArray(o.own)?o.own:[])])].filter(i=>Number.isInteger(i)&&i>=0&&i<6);s.h=s.own.includes(o.h)?o.h:0;
  s.x=limpaMapa(o.x,/^\d+$/);s.m7=limpaMapa(o.m7,/^(est|div|esc|pro|vil)$/);s.pv=pares(o.pv);s.ud=num(o.ud,0,1e6,0);s.ux=limpaMapa(o.ux,/^[a-z]+$/);s.est=limpaMapa(o.est,/^r\d+b?$/);s.ver=(Array.isArray(o.ver)?o.ver:[]).filter(k=>FACTS.includes(k));
  for(const k of FACTS){const f=o.f?.[k];if(!f||typeof f!=='object')continue;const z=novaConta();for(const c of['q','d','n','ok','aj','er','dc','ult'])z[c]=num(f[c],0,1e7,0);z.st=Math.round(num(f.st,-1,6,-1));z.pk=Math.round(num(f.pk,0,4,0));z.o=lista(f.o,4,z.o);z.vi=num(f.vi,0,1e7,0);z.oq=num(f.oq,0,1e7,0);z.nc=num(f.nc,0,1e6,0);z.rv=pares(f.rv);z.uo=Array.isArray(f.uo)&&f.uo.length===2?f.uo.map(x=>[-1,0,1].includes(x)?x:0):[z.o[1]?1:0,z.o[3]?1:0];z.dv=lista(f.dv,2,z.dv);z.es=lista(f.es,2,z.es);for(const c of['rc','dg'])if(lista(f[c],2,null))z[c]=lista(f[c],2,null);z.est=limpaMapa(f.est,/^r\d+b?$/);z.e=limpaMapa(f.e,/^[a-z]+$/);z.ret=limpaMapa(f.ret,/^\d+$/);if(typeof f.ep==='string'&&REPENSOU.test(f.ep))z.ep=f.ep;s.f[k]=z}
  s.tam=[3,5,10].includes(o.tam)?o.tam:5;s.pb=limpaMapa(o.pb,/^PRB-\d\d$/);s.pf=limpaMapa(o.pf,/^[a-z]+$/);s.ep=limpaMapa(o.ep,REPENSOU);s.ct=limpaMapa(o.ct,/^(rep|inv|rev|bag|ener)$/);s.fv=Math.round(num(o.fv,1,3,1));s.ne=num(o.ne,0,s.n,0);s.rs=num(o.rs,0,1e3,0);if(o.sonda&&Array.isArray(o.sonda.ids)&&o.sonda.ids.every(i=>PREVE[i]))s.sonda={ids:o.sonda.ids.slice(0,6),n:num(o.sonda.n,0,1e7,0)};if(o.au&&typeof o.au==='object')s.au={g:[0,3,8,16,31].includes(o.au.g)?o.au.g:0,n:num(o.au.n,0,10,0)};
  limpaEcon(s,o,avisos);
  for(const[k,h]of Object.entries(o.hist||{}))if(/^\d{5}$/.test(k)&&h){s.hist[k]=Object.fromEntries(['n','ok','aj','er','ms','nv'].map(c=>[c,num(h[c],0,1e9,0)]));for(const c of['cq','fm','co','mi'])if(typeof h[c]==='number')s.hist[k][c]=num(h[c],0,1e5,0);if(h.ep){const e=limpaMapa(h.ep,REPENSOU);if(Object.keys(e).length)s.hist[k].ep=e}}
  for(const[k,d]of Object.entries(o.cert&&typeof o.cert==='object'?o.cert:{}))if(/^[a-z]+\d*$/.test(k)&&Number.isInteger(d)&&d>0&&d<=hoje()+1)s.cert[k]=d;
  if(o.diag&&typeof o.diag==='object')s.diag=Object.fromEntries(['dia','fase','certas','total','dom'].map(c=>[c,num(o.diag[c],0,1e6,0)]));if(!Array.isArray(o.rec)){s.pl=Array.from({length:s.p-1},(_,i)=>i+1)}return s}
function limpaA(a){const r={...A0};if(a&&typeof a==='object'){for(const k in A0)if(typeof A0[k]==='number')r[k]=num(a[k],0,3,A0[k]);if(['normal','pb','bp','ap'].includes(a.tema))r.tema=a.tema;if(['nao','app','leitor'].includes(a.voz))r.voz=a.voz;r.z=num(a.z,1,2,1);r.vel=num(a.vel,.5,1.5,1)}return r}
const limpaP=(p,avisos=[])=>({...novoPerfil(p?.nome,Math.round(num(p?.av,0,11,0)),limpaA(p?.A)),S:limpaS(p?.S,avisos)});
// ---------- Missão em andamento: tudo o que precisa sobreviver ao fechamento
const idMissao=()=>'m'+Date.now().toString(36)+Math.floor(Math.random()*46656).toString(36);
// Até a 2.5 valia por 7 dias e se perdia se o relógio do aparelho voltasse. Agora espera a criança pelo tempo que for preciso.
const recente=s=>!!s&&typeof s==='object'&&Number.isInteger(s.dia);
const guardaQ=q=>Object.fromEntries(['t','a','b','k','vil','id','ops','sonda'].filter(c=>q[c]!=null).map(c=>[c,q[c]]));
// Refaz a pergunta a partir dos números. Texto e resposta nunca vêm do arquivo.
function refazQ(q){if(!q||typeof q!=='object')return null;const{t,a,b}=q,k=q.k??null,n=Number.isInteger;if(!n(a)||!n(b)||a<0||b<0||a>99||b>10)return null;
  if(t==='est'){const ops=Array.isArray(q.ops)?q.ops.slice(0,4):[];return n(b)&&b>1&&ops.length>1&&ops.filter(o=>valorDe(o)===7*b).length===1?montaEst(b,ops):null}
  if(!k)return(t==='g'&&a>0&&b>0)||(t==='zu'&&Math.min(a,b)<2)||(t==='dez'&&a%10===0&&a>0)||(t==='dois'&&a%10&&a>10)?montaQ(t,a,b):null;
  if(!FACTS.includes(k)||chave(a,b)!==k||!['mul','div','divq','fat','fat2'].includes(t))return null;const x={k};if([0,1,2].includes(q.vil))x.vil=q.vil;if(Array.isArray(q.sonda)&&q.sonda.length&&q.sonda.every(i=>PREVE[i]))x.sonda=q.sonda;
  if(q.id){const p=PROBLEMAS.find(p=>p[0]===q.id&&p[1]===t);if(!p)return null;Object.assign(x,{pro:1,id:p[0],enun:p[2](a,b)})}return Q(t,a,b,x)}
function limpaAt(x){if(!x||typeof x!=='object')return null;if(x.m)return FACTS.includes(x.m)?{m:x.m,i:Math.round(num(x.i,0,10,0))}:null;const q=refazQ(x.q);return q?{q,help:!!x.help,ei:Math.round(num(x.ei,0,5,0)),refaz:x.refaz?1:0,erro:Array.isArray(x.erro)?x.erro.filter(i=>/^[a-z]+$/.test(i)).slice(0,6):null}:null}
const respostas=l=>Array.isArray(l)?l.filter(x=>['ok','help'].includes(x)).slice(0,40):[];
function limpaSess(s){if(!recente(s))return null;const res=respostas(s.res),len=Math.round(num(s.len,1,40,6)),at=limpaAt(s.at);if(res.length>len||!res.length&&!at)return null;
  return{id:/^[\w-]{1,30}$/.test(s.id||'')?s.id:idMissao(),res,len,at,nw:num(s.nw,0,40,0),got:num(s.got,0,9999,0),ph:Math.round(num(s.ph,0,13,1)),dia:s.dia,tam:[3,5,10].includes(s.tam)?s.tam:5,nv:Math.round(num(s.nv,1,10,1)),vil:Math.round(num(s.vil,0,3,0)),seg:Math.round(num(s.seg,0,40,0)),ult:FACTS.includes(s.ult)?s.ult:null,prem:(Array.isArray(s.prem)?s.prem:[]).filter(i=>PECAS[i])}}
function limpaSessT(s){if(!recente(s))return null;const res=respostas(s.res);if(!res.length)return null;const fx=l=>(Array.isArray(l)?l:[]).filter(k=>FACTS.includes(k));
  if(s.tipo==='diag'){const d=s.DG;if(!d||!Array.isArray(d.l))return null;return{tipo:'diag',res,dia:s.dia,DG:{i:Math.round(num(d.i,2,10,3)),l:d.l.slice(0,12).map(x=>({k:FACTS.includes(x?.k)?x.k:null,fase:Math.round(num(x?.fase,1,10,1)),ok:!!x?.ok})),usadas:fx(d.usadas)}}}
  if(s.tipo!=='teste'||!Array.isArray(s.test)||s.test.length!==6||res.length>6)return null;return{tipo:'teste',res,dia:s.dia,ph:Math.round(num(s.ph,1,12,1)),test:s.test.map(k=>FACTS.includes(k)?k:null),certas:fx(s.certas)}}
// Atividade aberta sempre guardada na forma curta. Da 2.3 à 2.5, abrir o jogo regravava a forma longa de "Ensine o Tabitron", "Missão sonora" e "Fábrica",
// e a abertura seguinte não a reconhecia: a atividade sumia na segunda visita. A forma longa que já estiver gravada também é aceita e consertada.
const cruSessA=s=>{const z=limpaSessA(s)||(s&&cruA[s.m]&&Array.isArray(s.l)?(()=>{try{return limpaSessA({...s,l:s.l.map(cruA[s.m])})}catch{return null}})():null);return z&&{...z,l:z.l.map(cruA[z.m])}};
// Tudo o que ficou aberto: uma atividade de cada tipo (at), uma missão por planeta (ms), teste e diagnóstico (ts).
// sess, sessT e sessA continuam existindo e guardam a última de cada, como nas versões anteriores.
const chaveAt=s=>s.alvo?s.m+':'+s.alvo:s.m;
function limpaAbertas(n,p){n.at={};n.ms={};n.ts={};const usa=(l,f,chave,alvo)=>{for(const x of l){const s=f(x);if(s&&!(s.id&&n.S.pg.includes(s.id)))alvo[chave(s)]=s}},val=o=>o&&typeof o==='object'?Object.values(o).slice(0,40):[];
  usa([...val(p?.at),p?.sessA],cruSessA,chaveAt,n.at);usa([...val(p?.ms),p?.sess],limpaSess,s=>s.ph,n.ms);usa([...val(p?.ts),p?.sessT],limpaSessT,s=>s.tipo,n.ts);
  n.sess=limpaSess(p?.sess);if(n.sess&&n.S.pg.includes(n.sess.id))n.sess=null;n.sessA=cruSessA(p?.sessA);if(n.sessA&&n.S.pg.includes(n.sessA.id))n.sessA=null;n.sessT=limpaSessT(p?.sessT);
  // Missão guardada como aberta e sem recibo ainda vale o prêmio, por mais antiga que seja. Aberta que não existe mais sai da lista.
  const s=n.S,ids=[...new Set([...Object.values(n.ms),...Object.values(n.at)].map(x=>x.id))];s.ab=s.ab.filter(x=>ids.includes(x));for(const x of ids){s.seq=Math.max(s.seq,ordemDe(x)||0);if(!s.pg.includes(x)&&!s.ab.includes(x))s.ab.push(x)}return n}
// Versão 1: nível 1 a 4 vira estágio de revisão; nada que a criança ganhou se perde
function migrar(o){const s=limpaS({...o,f:{}});if(!o?.f)return s;for(const k of FACTS){const f=o.f[k];if(!f?.l)continue;const l=Math.round(num(f.l,1,4,1));s.f[k]={...novaConta(),st:[0,1,2,4][l-1],pk:l,q:num(f.q,0,1e7,0),d:num(f.d,0,1e6,0),n:1}}
  s.rec=FACTS.filter(k=>s.f[k]?.pk>2);if(!o.p){s.p=Object.keys(s.f).length?2:1;avancar(s)}return s}
// Espelho das atividades abertas, em uma chave própria. Uma versão antiga do jogo que regrave o progresso não apaga o que não conhece.
const CHA=CH2+'-abertas';
function carregar(st){let D=null,espelho={};try{D=JSON.parse(st.getItem(CH2))}catch{}try{espelho=JSON.parse(st.getItem(CHA))||{}}catch{}
  if(D?.v===2&&D.P&&typeof D.P==='object'){const P={};for(const[i,p]of Object.entries(D.P))if(/^p[a-z0-9]+$/.test(i)&&p){const e=espelho[i];P[i]=limpaAbertas(limpaP(p),e?{...p,at:{...e.at,...p.at},ms:{...e.ms,...p.ms},ts:{...e.ts,...p.ts}}:p)}
    if(Object.keys(P).length)return{v:2,cur:P[D.cur]?D.cur:Object.keys(P)[0],P,seen:!!D.seen,som:D.som!==false}}
  let v1=null;try{v1=JSON.parse(st.getItem(CH1))}catch{}const id=novoId(),p=novoPerfil('Piloto');if(v1?.f)p.S=migrar(v1);
  return{v:2,cur:id,P:{[id]:p},seen:!!v1?.seen,som:!v1?.mute}}
const exportar=D=>JSON.stringify({app:'galaxia-da-tabuada',v:2,data:new Date().toISOString().slice(0,10),P:Object.fromEntries(Object.entries(D.P).map(([i,p])=>[i,{nome:p.nome,av:p.av,S:p.S,A:p.A,at:p.at,ms:p.ms,ts:p.ts}]))});
function importar(t){if(t.length>2e6)throw Error('O backup é grande demais.');let o;try{o=JSON.parse(t)}catch{throw Error('Este texto não é um backup válido.')}
  if(o?.app!=='galaxia-da-tabuada'||o.v!==2||!o.P||typeof o.P!=='object')throw Error('Este texto não é um backup da Galáxia da Tabuada.');
  const l=Object.values(o.P).filter(p=>p&&typeof p==='object').slice(0,12).map(p=>{const av=[],n=limpaAbertas(limpaP(p,av),p);n.avisos=av;return n});if(!l.length)throw Error('O backup não tem perfis.');return l}
if(typeof module!=='undefined')module.exports={A0,novoS,novoPerfil,limpaS,limpaA,migrar,carregar,exportar,importar,CH1,CH2,CHA};
