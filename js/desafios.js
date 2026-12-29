// Regras das atividades da 2.4: Quebra-cabeça, Estimativa, Qual conta usar?, Monte a história e Raciocínio. Não usa a tela.
// Cada caso guarda só números. Textos, respostas e alternativas são refeitos e conferidos: nenhum caso pode ter duas respostas certas.
const inteiros=(l,a=2,b=10)=>l.every(x=>Number.isInteger(x)&&x>=a&&x<=b),ordemOk=(o,n)=>Array.isArray(o)&&o.length===n&&[...o].sort().every((x,i)=>x===i),sorteiaOrdem=(n,r)=>mistura(Array.from({length:n},(_,i)=>i),r),parDe=(k,r)=>{const[a,b]=k.split('x').map(Number);return r()<.5?[a,b]:[b,a]};
const tenta=(f,v=200)=>{for(let i=0;i<v;i++){const c=f();if(c)return c}return null},trio=(S,nivelMin,f,r)=>{const l=sabidas(S,nivelMin),o=[0,1,2].map(i=>tenta(()=>f(l,i,r)));return o.every(Boolean)?o:null};
// ---------- Quebra-cabeça: três peças para encaixar e uma que sobra
const TIPOQC={resultado:'Junte cada conta ao resultado.',desenho:'Junte cada conta ao desenho.',soma:'Junte cada multiplicação à soma repetida.',divisao:'Junte cada multiplicação à divisão que desfaz a conta.',iguais:'Junte cada conta a outro caminho com o mesmo resultado.'};
const pecaQC=(t,[a,b])=>({resultado:`${a*b}`,desenho:`${a} naves com ${b} cristais em cada`,soma:Array(a).fill(b).join(' + '),divisao:`${a*b} ÷ ${a} = ${b}`,iguais:`${separa(a)[0]} × ${b} + ${separa(a)[1]} × ${b}`}[t]);
function leQuebra(c){if(!c||!TIPOQC[c.t]||!Array.isArray(c.p)||c.p.length!==4||!c.p.every(x=>Array.isArray(x)&&x.length===2&&inteiros(x))||!ordemOk(c.o,4))return null;if(c.t==='desenho'&&!c.p.every(([a,b])=>a<5&&b<7)||c.t==='soma'&&!c.p.every(([a,b])=>a<6))return null;if(new Set(c.p.map(([a,b])=>a*b)).size<4)return null;return{t:c.t,p:c.p,o:c.o}}
function criaQuebra(l,t,r=Math.random){const peq=t==='desenho'||t==='soma',cabe=([a,b])=>t==='soma'?a<6:a<5&&b<7,q=peq?l.filter(k=>cabe(k.split('x').map(Number))):l,p=mistura(peq&&q.length<4?FACTS.filter(k=>cabe(k.split('x').map(Number))):q,r).slice(0,4).map(k=>{const x=parDe(k,r);return peq&&!cabe(x)?[x[1],x[0]]:x});return leQuebra({t,p,o:sorteiaOrdem(4,r)})}
const casosQuebra=(S,r=Math.random)=>{const ts=['resultado',...mistura(['desenho','soma'],r).slice(0,1),...mistura(['divisao','iguais'],r).slice(0,1)];return trio(S,2,(l,i)=>criaQuebra(l,ts[i],r),r)};
// ---------- Estimativa: decidir sem calcular o valor exato
function leEstima(c){if(!c||!inteiros([c.a,c.b]))return null;const{t,a,b}=c,v=a*b;
  if(t==='perto'){const o=c.o;if(!Array.isArray(o)||o.length!==3||!inteiros(o,5,200)||new Set(o).size<3)return null;const d=o.map(x=>Math.abs(x-v)).sort((x,y)=>x-y);return d[0]*2<d[1]?{t,a,b,o,ans:o.findIndex(x=>Math.abs(x-v)===d[0])}:null}
  if(t==='maior')return inteiros([c.n],10,100)&&Math.abs(c.n-v)>2?{t,a,b,n:c.n,ans:v>c.n?0:1}:null;
  if(t==='entre')return inteiros([c.n],10,90)&&c.n%10===0&&v%10?{t,a,b,n:c.n,ans:v>c.n&&v<c.n+10?0:1}:null;return null}
function criaEstima(k,t,r=Math.random){const[a,b]=parDe(k,r),v=a*b;if(![3,4,6,7,8,9].includes(a)||v<12)return null;const d=Math.round(v/10)*10;
  return leEstima(t==='perto'?{t,a,b,o:[d,...mistura([10,20,30,40,60,80,100,120].filter(x=>Math.abs(x-v)>=25),r).slice(0,2)].sort((x,y)=>x-y)}:t==='maior'?{t,a,b,n:Math.max(10,d+sorte([-10,0,10],r))}:{t,a,b,n:r()<.5?Math.floor(v/10)*10:Math.max(10,Math.floor(v/10)*10+sorte([-20,-10,10],r))})}
const casosEstima=(S,r=Math.random)=>{const ts=mistura(['perto','maior','entre'],r);return trio(S,2,(l,i)=>criaEstima(sorte(l,r),ts[i],r),r)};
const textoEst=c=>({perto:`${c.a} × ${c.b} está mais perto de ${c.o?.[0]}, ${c.o?.[1]} ou ${c.o?.[2]}?`,maior:`${c.a} × ${c.b} é maior ou menor que ${c.n}?`,entre:`${c.a} × ${c.b} está entre ${c.n} e ${c.n+10}?`}[c.t]),opsEst=c=>c.t==='perto'?c.o.map(String):c.t==='maior'?['Maior','Menor']:['Sim','Não'];
const dicaEst=({a,b})=>{const x=a>4?5:2,y=a>4?10:5;return`${x} × ${b} = ${x*b} e ${y} × ${b} = ${y*b}. ${a} grupos ficam entre os dois.`};
// ---------- Qual conta usar? Escolher a operação antes de resolver. x e y são os números do enunciado
const ESCOLHAS=[
['ESC-01','×',(a,b)=>`${a} naves chegaram. Cada nave trouxe ${b} cristais. Quantos cristais chegaram?`],
['ESC-02','×',(a,b)=>`A estação tem ${a} prateleiras com ${b} livros em cada uma. Quantos livros há?`],
['ESC-03','×',(a,b)=>`Cada foguete leva ${b} astronautas. Quantos astronautas viajam em ${a} foguetes?`],
['ESC-04','÷',(t,a)=>`${t} cristais serão repartidos igualmente entre ${a} naves. Quantos cristais cada nave recebe?`],
['ESC-05','÷',(t,a)=>`${t} estrelas foram guardadas em ${a} potes, com a mesma quantidade em cada um. Quantas estrelas há em cada pote?`],
['ESC-06','÷',(t,a)=>`Os astronautas formaram ${a} equipes iguais. Ao todo são ${t} astronautas. Quantos há em cada equipe?`],
['ESC-07','+',(x,y)=>`A nave já tinha ${x} cristais. Encontrou mais ${y}. Com quantos cristais ficou?`],
['ESC-08','+',(x,y)=>`Zuk viu ${x} estrelas de manhã e ${y} à noite. Quantas estrelas ele viu ao todo?`],
['ESC-09','+',(x,y)=>`O Tabitron leu ${x} páginas ontem e ${y} hoje. Quantas páginas ele leu nos dois dias?`],
['ESC-10','−',(x,y)=>`Bip tinha ${x} moedas espaciais. Gastou ${y}. Com quantas moedas ficou?`],
['ESC-11','−',(x,y)=>`Um foguete levava ${x} astronautas. ${y} desceram na Lua. Quantos continuaram no foguete?`],
['ESC-12','−',(x,y)=>`Glub plantou ${x} flores. ${y} ainda não abriram. Quantas já abriram?`]];
function leEscolha(c){const e=c&&ESCOLHAS.find(x=>x[0]===c.id);if(!e||!inteiros([c.a,c.b])||c.a===c.b||!ordemOk(c.o,3))return null;const{a,b}=c,op=e[1],[x,y]=op==='×'?[a,b]:op==='÷'?[a*b,a]:[a*b,b],M=Math.max(x,y),m=Math.min(x,y),faz={'×':[`${x} × ${y}`,x*y],'+':[`${x} + ${y}`,x+y],'−':[`${M} − ${m}`,M-m],'÷':[`${M} ÷ ${m}`,M/m]};
  const l=[op,...['×','+','−','÷'].filter(o=>o!==op&&!(o==='÷'&&op==='×')&&!(o==='×'&&op==='÷'))].slice(0,3).map(o=>faz[o]);if(new Set(l.map(z=>z[1])).size<3||!l.every(z=>Number.isInteger(z[1])&&z[1]>0))return null;
  return{id:c.id,a,b,o:c.o,op,enun:e[2](x,y).replace('O Tabitron','O '+HEROI),ops:c.o.map(i=>l[i][0]),ans:c.o.indexOf(0),conta:l[0][0],tot:l[0][1]}}
const casosEscolha=(S,r=Math.random)=>{const os=[...mistura(['×','÷'],r).slice(0,1),...mistura(['×','÷','+','−'],r)].filter((o,i,l)=>l.indexOf(o)===i).slice(0,3),usa=[];return trio(S,2,(l,i)=>{const[a,b]=parDe(sorte(l,r),r),id=sorte(ESCOLHAS.filter(e=>e[1]===mOrd(os,i,r)&&!usa.includes(e[0])),r)?.[0];const c=leEscolha({id,a,b,o:sorteiaOrdem(3,r)});if(c)usa.push(id);return c},r)},mOrd=(os,i)=>os[i];
const POROP={'×':'Os grupos são iguais e queremos o total: é multiplicação.','÷':'Um total é repartido em partes iguais: é divisão.','+':'Duas quantidades se juntam: é adição.','−':'Uma quantidade sai: é subtração.'};
// ---------- Monte a história: representar os grupos do enunciado, com desenho ou só com som
const HISTORIAS={'REP-01':['nave','cristal',(a,b)=>`${a} naves vão partir. Cada nave leva ${b} cristais.`,'cristais'],'REP-02':['foguete','astronauta',(a,b)=>`${a} foguetes estão prontos. Em cada foguete viajam ${b} astronautas.`,'astronautas'],'REP-03':['estante','livro',(a,b)=>`A estação tem ${a} prateleiras. Em cada prateleira há ${b} livros.`,'livros'],'REP-04':['pote','estrela',(a,b)=>`Bip encheu ${a} potes. Em cada pote ele guardou ${b} estrelas.`,'estrelas']};
const leHist=c=>c&&HISTORIAS[c.id]&&inteiros([c.a],2,5)&&inteiros([c.b],2,6)?{id:c.id,a:c.a,b:c.b}:null;
const casosHist=(S,r=Math.random)=>mistura(Object.keys(HISTORIAS),r).slice(0,3).map(id=>tenta(()=>{const a=inteiro(2,5,r),b=inteiro(2,6,r);return a!==b?leHist({id,a,b}):null}));
// ---------- Raciocínio: padrões, comparações e caminhos diferentes para o mesmo resultado
function leRac(c){if(!c)return null;const{t}=c;
  if(t==='seq')return inteiros([c.b],2,10)&&inteiros([c.i],1,5)&&inteiros([c.f],1,3)?{t,b:c.b,i:c.i,f:c.f,l:[0,1,2,3,4].map(j=>(c.i+j)*c.b),ans:(c.i+c.f)*c.b}:null;
  if(t==='comp')return inteiros([c.a,c.b,c.c,c.d])&&!(c.a===c.d&&c.b===c.c)&&!(c.a===c.c&&c.b===c.d)?{t,a:c.a,b:c.b,c:c.c,d:c.d,ops:[`${c.a} × ${c.b}`,`${c.c} × ${c.d}`,'São iguais'],ans:c.a*c.b>c.c*c.d?0:c.a*c.b<c.c*c.d?1:2}:null;
  if(t==='cam'){if(!inteiros([c.a,c.b])||!Array.isArray(c.p)||c.p.length!==3||!c.p.every(x=>Array.isArray(x)&&x.length===2&&inteiros(x)))return null;const v=c.a*c.b,q=c.p.map(([x,y])=>x*y===v);if(q.filter(Boolean).length!==1||c.p.some(([x,y])=>x===c.b&&y===c.a||x===c.a&&y===c.b))return null;return{t,a:c.a,b:c.b,p:c.p,ops:c.p.map(([x,y])=>`${x} × ${y}`),ans:q.indexOf(true)}}return null}
const PARES=FACTS.map(k=>k.split('x').map(Number)),DUPLOS=PARES.filter(([a,b])=>PARES.some(([x,y])=>x*y===a*b&&x!==a));
function criaRac(t,r=Math.random){const v=p=>r()<.5?p:[p[1],p[0]];if(t==='seq')return leRac({t,b:inteiro(2,10,r),i:inteiro(1,5,r),f:inteiro(1,3,r)});
  if(t==='comp'){const[a,b]=v(sorte(PARES,r)),[c,d]=v(sorte(PARES.filter(([x,y])=>Math.abs(x*y-a*b)<9),r));return leRac({t,a,b,c,d})}
  const p=sorte(DUPLOS,r),q=v(sorte(PARES.filter(([x,y])=>x*y===p[0]*p[1]&&x!==p[0]),r)),[a,b]=v(p),ruins=mistura(PARES.filter(([x,y])=>x*y!==a*b&&Math.abs(x*y-a*b)<11),r).slice(0,2).map(v);return leRac({t,a,b,p:mistura([q,...ruins],r)})}
const casosRac=(S,r=Math.random)=>mistura(['seq','comp','cam'],r).map(t=>tenta(()=>criaRac(t,r)));
const dicaRac=c=>c.t==='seq'?`De um número para o outro, somamos sempre ${c.b}.`:c.t==='comp'?(c.b===c.d?'Os grupos têm o mesmo tamanho. Quem tem mais grupos?':c.a===c.c?'Há a mesma quantidade de grupos. Em qual deles cada grupo é maior?':`Descubra uma conta de cada vez. Comece por ${c.a} × ${c.b}.`):`Primeiro descubra quanto é ${c.a} × ${c.b}. Depois procure outra conta com esse resultado.`;
Object.assign(cruA,{quebra:c=>({t:c.t,p:c.p,o:c.o}),estima:c=>({t:c.t,a:c.a,b:c.b,n:c.n,o:c.o}),escolha:c=>({id:c.id,a:c.a,b:c.b,o:c.o}),hist:c=>({id:c.id,a:c.a,b:c.b}),rac:c=>({t:c.t,a:c.a,b:c.b,c:c.c,d:c.d,i:c.i,f:c.f,p:c.p})});
const refA={quebra:leQuebra,estima:leEstima,escolha:leEscolha,hist:leHist,rac:leRac};
if(typeof module!=='undefined')module.exports={ESCOLHAS};
