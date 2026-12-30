// Motor matemático e adaptativo. Não usa tela: pode ser testado sozinho no Node.
const ORD=[2,10,5,3,4,9,6,8,7],DENTRO=[3,5,2,4,6,10,8,7,9],FACTS=[];
const chave=(a,b)=>a<b?`${a}x${b}`:`${b}x${a}`;
for(const t of ORD)for(const x of DENTRO){const k=chave(t,x);if(!FACTS.includes(k))FACTS.push(k)}
const FASES=[['Estação de Comando','Zero e um'],['Planeta dos Foguetes','Grupos iguais'],['Duplon','Tabuada do 2'],['Decimalis','Tabuada do 10'],['Pentara','Tabuada do 5'],['Tríade','Tabuada do 3'],['Quadrion','Tabuada do 4'],['Noveon','Tabuada do 9'],['Hexaris','Tabuada do 6'],['Octaris','Tabuada do 8'],['Septura','Tabuada do 7'],['Galáxia Decimal','Dezenas'],['Nebulosa Suprema','Dois algarismos'],['Supernova','Tudo misturado']];
const META={1:8,11:10,12:10},NIVEIS=['Poeira','Faísca','Lua','Planeta','Estrela'];
// Configuração ajustável. Intervalos: os dois primeiros contam perguntas; os demais, dias.
const CFG={intervalos:[2,5,1,3,7,15,30],reducao:.6,maxNovas:3,minFirmes:7, // para abrir a próxima fase: 7 das 9 contas firmes hoje (no máximo 2 em recuperação)
  ordemEm:3, // perguntas até rever a ordem que falhou
  maxAbertas:6,revisoesSeguidas:3,
  pesos:{atraso:3,erros:3,dicas:2,nivel:2,ordem:1.5,tempo:1}};
const INTERVALOS=CFG.intervalos,nivelDe=st=>st<1?1:st<2?2:st<4?3:4;
const ehTab=p=>p>1&&p<11,tabela=n=>FACTS.filter(k=>k.split('x').includes(String(n))),daFase=p=>ehTab(p)?tabela(ORD[p-2]):[];
const tamanho=p=>p<2?6:p<4?8:p<7?10:12;
const hoje=()=>{const d=new Date();return Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)};
// Duração escolhida pela criança. Vira quantidade de perguntas pelo ritmo dela, sem relógio na tela.
const SESSOES={3:['Rápida',.6],5:['Diária',1],10:['Completa',2]};
function ritmo(S){let n=0,ms=0;for(const h of Object.values(S.hist)){n+=h.n;ms+=h.ms}return n>=20?Math.min(40000,Math.max(8000,ms/n+5000)):null} // 5 s de comemoração e leitura entre as contas
function tamanhoMissao(S,p,min=S.tam||5){const b=tamanho(p)*SESSOES[min][1],r=ritmo(S),n=r?Math.min(b*1.5,Math.max(b*.6,min*6e4/r)):b;return Math.max(p===10?6:4,Math.round(n))}
const sorte=(l,r=Math.random)=>l[Math.floor(r()*l.length)],inteiro=(a,b,r=Math.random)=>a+Math.floor(r()*(b-a+1));
const nivel=(S,k)=>S.f[k]?.st>=0?nivelDe(S.f[k].st):0;

// ---------- Leitura em português
const UN='zero um dois três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove'.split(' '),DZ=',,vinte,trinta,quarenta,cinquenta,sessenta,setenta,oitenta,noventa'.split(','),CE=',cento,duzentos,trezentos,quatrocentos,quinhentos,seiscentos,setecentos,oitocentos,novecentos'.split(',');
function extenso(n,fem){let s;if(n>=1000){const m=n/1000|0,r=n%1000;s=(m>1?extenso(m,fem)+' ':'')+'mil'+(r?(r<100||r%100===0?' e ':' ')+extenso(r,fem):'');return s}if(n<20)s=UN[n];else if(n<100)s=DZ[n/10|0]+(n%10?' e '+UN[n%10]:'');else if(n===100)s='cem';else s=CE[n/100|0]+(n%100?' e '+extenso(n%100):'');
  return fem?s.replace(/\bum$/,'uma').replace(/\bdois$/,'duas').replace(/entos\b/g,'entas'):s}
const SINAL={'×':'vezes','÷':'dividido por','=':'é igual a','+':'mais','−':'menos'};
// Lê contas dentro de frases: "5 × 7 = 35" vira "cinco vezes sete é igual a trinta e cinco"
const FEM='fileiras|atividades|contas|perguntas|dezenas|unidades|estrelas|naves|estações|caixas|flores|mesas|crianças|tocas|figurinhas|páginas|cadeiras|bandejas|fitas|laranjas|rodadas|peças|horas|semanas|voltas|partes|pessoas|equipes|prateleiras|sacolas|moedas|revistas|árvores|janelas|respostas|opções|fatias|pizzas|folhas|fases|missões|dicas|tabuadas|divisões|histórias|medalhas|patentes|coleções|bandeiras|armaduras|estratégias|sessões|vezes|verificações|consolidadas|firmes|conquistadas|etapas|combinações|linhas|colunas|estantes|bolas|balas|frutas|maçãs|canetas|cartas|figuras|rodas|patas|asas|luas|cores|notas|palavras|músicas|casas|camas|salas|viagens|jarras|garrafas|xícaras|tampinhas|constelações|perguntinhas|luzes|frotas|dificuldades|vagas|placas|malas|mala|formas|cópias';
const numFem=new RegExp(`(\\d+)(?= (?:${FEM})(?![a-zà-ú]))`,'g');
const falaTexto=t=>t.replace(/(^|[,:] )\?(?=[,.]|$)/g,'$1espaço em branco').replace(/([×÷=+−] )\?(?= [×÷=+−])/g,'$1qual número').replace(/\?(?= [×÷=+−] )/g,'qual número').replace(numFem,n=>+n<1e6?extenso(+n,true):n).replace(/[×÷=+−]/g,s=>` ${SINAL[s]} `).replace(/\d+/g,n=>+n<1e6?extenso(+n):n).replace(/\s+/g,' ').replace(/ ([.,?!:])/g,'$1').trim();

// ---------- Superpoderes: estratégias por fator. A dica nunca traz o resultado final.
const PODER={
2:[['r2','Poder do dobro',1,c=>`É o dobro de ${c}: ${c} + ${c}.`,c=>`${c} + ${c} = ${2*c}`]],
10:[['r10','Energia decimal',5,c=>`São ${c} dezenas. Pense em ${c} e ponha um zero no fim.`,c=>`${c} dezenas = ${10*c}`]],
5:[['r5','Metade de dez grupos',0,c=>`É a metade de 10 × ${c}, que dá ${10*c}.`,c=>`metade de ${10*c} = ${5*c}`]],
3:[['r3','Dobro mais um grupo',2,c=>`2 × ${c} = ${2*c}. Junte mais um grupo de ${c}.`,c=>`${2*c} + ${c} = ${3*c}`]],
4:[['r4','Dobro do dobro',2,c=>`2 × ${c} = ${2*c}. Agora dobre: ${2*c} + ${2*c}.`,c=>`${2*c} + ${2*c} = ${4*c}`]],
9:[['r9','Dez grupos menos um',9,c=>`10 × ${c} = ${10*c}. Tire um grupo de ${c}.`,c=>`${10*c} − ${c} = ${9*c}`]],
6:[['r6','Cinco grupos mais um',5,c=>`5 × ${c} = ${5*c}. Junte mais um grupo de ${c}.`,c=>`${5*c} + ${c} = ${6*c}`],['r6b','Dobro de três grupos',3,c=>`3 × ${c} = ${3*c}. Agora dobre: ${3*c} + ${3*c}.`,c=>`${3*c} + ${3*c} = ${6*c}`]],
8:[['r8','Dobro de quatro grupos',4,c=>`4 × ${c} = ${4*c}. Agora dobre: ${4*c} + ${4*c}.`,c=>`${4*c} + ${4*c} = ${8*c}`],['r8b','Dez grupos menos dois',0,c=>`10 × ${c} = ${10*c}. Tire dois grupos de ${c}, que são ${2*c}.`,c=>`${10*c} − ${2*c} = ${8*c}`]],
7:[['r7','Cinco grupos mais dois',5,c=>`5 × ${c} = ${5*c} e 2 × ${c} = ${2*c}. Junte os dois.`,c=>`${5*c} + ${2*c} = ${7*c}`],['r7b','Dez grupos menos três',0,c=>`10 × ${c} = ${10*c}. Tire três grupos de ${c}, que são ${3*c}.`,c=>`${10*c} − ${3*c} = ${7*c}`]]};
function estrategias(k,pref={}){const[a,b]=k.split('x').map(Number),l=[];
  [10,2,5,9,3,4,6,8,7].forEach(r=>{if(r===a||r===b){const c=r===a?b:a;PODER[r].forEach(([id,nome,cut,d,p],i)=>l.push({id,nome,r,c,cut,dica:d(c),passos:p(c),tot:a*b,v:i}))}});
  return l.sort((x,y)=>x.v-y.v||0).map((e,i)=>({e,i})).sort((x,y)=>(pref[y.e.id]||0)-(pref[x.e.id]||0)||x.i-y.i).map(x=>x.e)}

// Para a pergunta na tela: se um caminho que não precisa virar a conta serve igualmente, ele vem primeiro. 7 × 8 começa por 5 × 8; 8 × 7, por 4 × 7.
function estrategiasDe(q,pref={}){const l=estrategias(q.k,pref),t=l[0];if([10,2,5,9].includes(t.r)||t.r===q.a)return l;const i=l.findIndex(e=>e.r===q.a&&!e.v);return i>0&&(pref[l[i].id]||0)>=(pref[t.id]||0)?[l[i],...l.slice(0,i),...l.slice(i+1)]:l}
// ---------- Perguntas
const Q=(t,a,b,extra={})=>{const tot=a*b;return{t,a,b,tot,ans:t==='div'||t==='fat'?b:t==='divq'||t==='fat2'?a:tot,...extra}};
const partes=q=>q.t==='est'?[q.a,'×',q.b,'=',null]:({div:[q.tot,'÷',q.a,'=',null],divq:[q.tot,'÷',null,'=',q.b],fat:[q.a,'×',null,'=',q.tot],fat2:[null,'×',q.b,'=',q.tot]}[q.t]||[q.a,q.t==='g'?'grupos de':'×',q.b,'=',null]);
function falaPergunta(q){if(q.t==='est')return`Qual caminho dá o mesmo que ${extenso(q.a)} vezes ${extenso(q.b)}?`;if(q.enun)return falaTexto(q.enun);const p=partes(q),fim=p[4]===null,w=x=>x===null?'qual número':typeof x==='number'?extenso(x):SINAL[x]||x;
  return fim?`Quanto é ${p.slice(0,3).map(w).join(' ')}?`:(p.map(w).join(' ')+'?').replace(/^./,c=>c.toUpperCase())}
const resolvida=q=>q.t==='est'?`${q.certa} = ${q.tot}`:partes(q).map(x=>x===null?q.ans:x).join(' ');
// Monta a pergunta a partir dos números: serve para sortear e para recuperar uma missão interrompida
function gerar(t,r=Math.random){if(t==='g')return montaQ('g',inteiro(2,5,r),inteiro(2,4,r));if(t==='zu'){const z=r()<.5?0:1,n=inteiro(0,9,r);return r()<.5?montaQ('zu',z,n):montaQ('zu',n,z)}
  if(t==='dez')return montaQ('dez',inteiro(2,9,r)*10,inteiro(2,9,r));return montaQ('dois',inteiro(1,4,r)*10+inteiro(1,9,r),inteiro(2,9,r))}
// Convenção do projeto: o primeiro número diz quantas naves; o segundo, quantos cristais em cada uma.
// Por isso 1 × 0 é uma nave vazia, e 0 × 3 é nenhuma nave enviada (cada uma levaria 3 cristais).
const nCri=n=>n===1?'1 cristal':`${n} cristais`,nNav=n=>n===1?'1 nave':`${n} naves`;
function cenaZU(a,b){return a===0?b?`Nenhuma nave partiu. Cada uma levaria ${nCri(b)}.`:'Nenhuma nave partiu, e elas estariam vazias.':b===0?a===1?'1 nave vazia.':`${a} naves vazias.`:`${nNav(a)} com ${nCri(b)}${a>1?' em cada uma':''}.`}
// Contagem falada: sempre anuncia o começo e o fim, para o zero nunca parecer uma falha do som
function contaZU(a,b){return`Começa a contagem. ${a?Array.from({length:a},(_,i)=>`Nave ${i+1}: ${b?nCri(b):'vazia'}.`).join(' '):'Nenhuma nave partiu.'} Fim da contagem.`}
function montaQ(t,a,b){
  if(t==='g')return Q('g',a,b,{dica:`Some por grupo: ${Array(a).fill(b).join(' + ')}.`,passos:`${Array(a).fill(b).join(' + ')} = ${a*b}`});
  if(t==='zu')return Q('zu',a,b,{dica:`${cenaZU(a,b)} ${a===0?'Quantos cristais viajaram?':b===0?'Quantos cristais há dentro?':a===1?'Quantos cristais há nessa única nave?':'Conte um cristal por nave.'}`,passos:!a||!b?`${a===0?'Sem nenhuma nave':'Com naves vazias'}, nenhum cristal: ${a} × ${b} = 0`:a===1?`Um grupo de ${b} é ${b}: 1 × ${b} = ${b}`:`${a} grupos de 1 são ${a}: ${a} × 1 = ${a}`});
  if(t==='dez'){const d=a/10;return Q('dez',d*10,b,{dica:`${d} × ${b} = ${d*b}. São ${d*b} dezenas: ponha um zero no fim.`,passos:`${d*b} dezenas = ${d*b*10}`})}
  const u=a%10,d=a-u;return Q('dois',d+u,b,{dica:`Separe: ${d} × ${b} = ${d*b} e ${u} × ${b} = ${u*b}. Junte os dois.`,passos:`${d*b} + ${u*b} = ${(d+u)*b}`})}
const quadrada=k=>k.split('x')[0]===k.split('x')[1];
// Índice da ordem que ainda não foi verificada (ou cuja última resposta não foi certa). -1 = tudo verificado
const ordemPendente=(f,k)=>f.uo[0]!==1?0:!quadrada(k)&&f.uo[1]!==1?1:-1;
// Pergunta sobre uma das 45 contas: escolhe a ordem menos treinada e, com a conta firme, divisão ou número escondido
function pergunta(S,k,fase,{simples=false,r=Math.random}={}){let[a,b]=k.split('x').map(Number);const f=S.f[k],st=f?.st??-1;
  const falta=st>=2?ordemPendente(f,k):-1;
  if(falta>=0){if(falta)[a,b]=[b,a]}else if(f?.o){const x=f.o[0]-f.o[2];if(x>0||(x===0&&r()<.5))[a,b]=[b,a]}else if(r()<.5)[a,b]=[b,a];
  let t='mul';if(!simples&&falta<0&&st>=2){const s=r();if(fase>4&&s<.35)t=r()<.6?'div':'divq';else if(fase>7&&s<.65)t=r()<.5?'fat':'fat2'}
  return Q(t,a,b,{k})}
// Mistura sem preferência por nenhuma posição
const embaralha=(l,r=Math.random)=>{const z=[...l];for(let i=z.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[z[i],z[j]]=[z[j],z[i]]}return z};
// Primeiro, respostas que nascem de erros comuns: esquecer ou acrescentar um grupo, conta vizinha e somar os fatores. Depois, números próximos.
function alternativas(q,n=4,r=Math.random){const s=new Set([q.ans]),t=q.ans,c=q.t==='mul'||q.t==='g'?[...new Set([t+q.b,t-q.b,t+q.a,t-q.a,q.a+q.b])]:q.t==='zu'?[q.a+q.b,Math.max(q.a,q.b),q.a+q.b+1,1,0]:[t+1,t-1,t+2,t-2];
  for(const x of [...embaralha(c,r),t+1,t-1,t+2,t+3,t+4,t+5])if(s.size<n&&x>=(q.t==='zu'?0:1))s.add(x);return q.t==='zu'?embaralha([...s],r):[...s].sort((x,y)=>x-y)}
// Hipóteses sobre o erro. São pistas para escolher a ajuda, não diagnósticos.
// Cada hipótese prevê que resposta a criança daria. Uma resposta pode combinar com várias.
const PREVE={soma:(a,b)=>[a+b],faltou:(a,b)=>[a*b-b],sobrou:(a,b)=>[a*b+b],vizinha:(a,b)=>[a*b-a,a*b+a],invertido:(a,b)=>a*b>11?[+[...String(a*b)].reverse().join('')]:[],dezena:(a,b)=>a%10===0?[a*b/10]:[],contagem:(a,b)=>[a*b-1,a*b+1,a*b-2,a*b+2]};
const ehMul=q=>['mul','g','zu','dez','dois'].includes(q.t);
function hipoteses(q,v){if(v===q.ans||q.t==='est')return[];if(!ehMul(q))return[v===q.tot?'repetiu':'inversa'];
  const l=Object.keys(PREVE).filter(h=>PREVE[h](q.a,q.b).includes(v)&&v!==q.tot);return l.length>1?l.filter(x=>x!=='contagem'):l.length?l:['outro']}
const totalErros=S=>{const t={};for(const k of FACTS)for(const[i,n]of Object.entries(S?.f[k]?.e||{}))t[i]=(t[i]||0)+n;return t};
// Escolhe a intervenção: histórico da conta pesa mais que o geral. Continua sendo uma suposição.
function hipotese(q,v,S=null){const ids=hipoteses(q,v);if(!ids.length)return null;const g=totalErros(S),c=S?.f[q.k]?.e||{},ord=Object.keys(PREVE);
  const id=[...ids].sort((x,y)=>(c[y]||0)*2+(g[y]||0)-(c[x]||0)*2-(g[x]||0)||ord.indexOf(x)-ord.indexOf(y))[0];return{id,ids,txt:textoErro(id,q,v)}}
function textoErro(id,q,v){const{a,b,tot,t}=q;return{repetiu:`${tot} já está na conta. Falta descobrir o outro número.`,inversa:`Pense na multiplicação: que número completa ${t==='div'||t==='fat'?`${a} × ? = ${tot}`:`? × ${b} = ${tot}`}`,soma:`Será que você somou ${a} + ${b}? Aqui são ${a} grupos de ${b}.`,dezena:'Quase! Lembre que são dezenas.',faltou:'Você está perto! Parece que faltou um grupo.',sobrou:'Você está perto! Parece que entrou um grupo a mais.',vizinha:`Parece ${a} × ${v<tot?b-1:b+1}. Aqui cada grupo tem ${b}.`,invertido:'Os algarismos podem estar trocados de lugar. Olhe de novo.',contagem:'Muito perto! Confira a contagem.',outro:'Vamos descobrir juntos?'}[id]}
// Sondagem: depois de um erro com duas ou mais explicações, outra conta em que cada explicação daria uma resposta diferente
function marcarSonda(S,ids){if(ids.length>1)S.sonda={ids,n:S.n+2}}
function perguntaSonda(S,ult,r=Math.random){const z=S.sonda;if(!z||z.n>S.n)return null;const l=[];
  for(const k of FACTS){if(!nivel(S,k)||k===ult)continue;const p=k.split('x').map(Number);for(const[a,b]of[p,[p[1],p[0]]]){const v=z.ids.map(h=>PREVE[h]?.(a,b)||[]);if(v.every((x,i)=>x.length&&x.every(n=>n!==a*b&&v.every((y,j)=>i===j||!y.includes(n)))))l.push([k,a,b])}}
  if(!l.length){S.sonda=null;return null}const[k,a,b]=sorte(l,r);return Q('mul',a,b,{k,sonda:z.ids})}
function respostaSonda(S,q,v){S.sonda=null;if(v===q.ans)return null;const h=q.sonda.filter(i=>PREVE[i](q.a,q.b).includes(v));if(h.length!==1)return null;const f=conta(S,q.k);f.e[h[0]]=(f.e[h[0]]||0)+1;return h[0]}

// ---------- Problemas com história. Cada um tem identificador permanente, para o livro e o aplicativo.
// a = quantidade de grupos, b = tamanho do grupo, t = total. Estruturas: grupos, fileiras, tempo, dinheiro, medida, comparação, repartir e medir.
const PROBLEMAS=[
['PRB-01','mul',(a,b)=>`Cada nave leva ${b} astronautas. ${a} naves vão partir. Quantos astronautas vão viajar?`],
['PRB-02','mul',(a,b)=>`A sala de comando tem ${a} fileiras. Em cada fileira há ${b} cadeiras. Quantas cadeiras há na sala?`],
['PRB-03','mul',(a,b)=>`${HEROI} lê ${b} páginas por dia. Quantas páginas ele lê em ${a} dias?`],
['PRB-04','mul',(a,b)=>`Cada peça da nave custa ${b} moedas espaciais. Quantas moedas custam ${a} peças iguais?`],
['PRB-05','mul',(a,b)=>`Cada cabo da estação tem ${b} metros. Bia usou ${a} cabos inteiros. Quantos metros de cabo ela usou?`],
['PRB-06','mul',(a,b)=>`Léo tem ${b} cristais. Ana tem ${a} vezes essa quantidade. Quantos cristais Ana tem?`],
['PRB-07','mul',(a,b)=>`No refeitório da estação há ${a} mesas. Em cada mesa cabem ${b} astronautas. Quantos astronautas cabem ao todo?`],
['PRB-08','mul',(a,b)=>`A estação dá ${b} voltas no planeta por dia. Quantas voltas ela dá em ${a} dias?`],
['PRB-09','mul',(a,b)=>`Glub carregou ${a} naves com ${b} cristais em cada uma. Quantos cristais ele carregou?`],
['PRB-10','mul',(a,b)=>`A torre de lançamento tem ${a} andares. Cada andar tem ${b} janelas. Quantas janelas a torre tem?`],
['PRB-11','mul',(a,b)=>`Cada viagem à Lua gasta ${b} cristais de energia. Quantos cristais são gastos em ${a} viagens?`],
['PRB-12','div',(a,b)=>`${a*b} livros serão guardados em ${a} naves, com a mesma quantidade em cada uma. Quantos livros vão em cada nave?`],
['PRB-13','div',(a,b)=>`${a} astronautas repartiram ${a*b} cristais em partes iguais. Quantos cristais cada um recebeu?`],
['PRB-14','div',(a,b)=>`${HEROI} andou ${a*b} metros em ${a} minutos, sempre na mesma velocidade. Quantos metros ele andou por minuto?`],
['PRB-15','div',(a,b)=>`A comandante formou ${a} equipes iguais com ${a*b} astronautas. Quantos astronautas ficaram em cada equipe?`],
['PRB-16','div',(a,b)=>`${a} capacetes iguais custam ${a*b} moedas espaciais. Quantas moedas custa cada capacete?`],
['PRB-17','divq',(a,b)=>`Há ${a*b} astronautas. Cada nave leva ${b}. Quantas naves são necessárias para levar todos?`],
['PRB-18','divq',(a,b)=>`Bip tem ${a*b} estrelas. Cada nave leva ${b} estrelas. Quantas naves são necessárias?`],
['PRB-19','divq',(a,b)=>`Um cabo de ${a*b} metros foi cortado em pedaços de ${b} metros. Quantos pedaços foram feitos?`],
['PRB-20','divq',(a,b)=>`Um livro tem ${a*b} páginas. Lia lê ${b} páginas por dia. Em quantos dias ela termina o livro?`],
// Comparação em três passos: naves à vista, naves iguais às do amigo e, por fim, "vezes essa quantidade" (PRB-06)
['PRB-21','mul',(a,b)=>`Cada nave tem ${b} cristais. Ana juntou ${a} naves. Quantos cristais Ana tem?`],
['PRB-22','mul',(a,b)=>`Léo tem uma nave com ${b} cristais. Ana tem ${a} naves iguais à de Léo. Quantos cristais Ana tem?`],
// 2.5: organização retangular e combinação (cada item de um lado com cada item do outro)
['PRB-23','mul',(a,b)=>`O painel solar da estação tem ${a} linhas, com ${b} placas em cada linha. Quantas placas o painel tem?`],
['PRB-24','mul',(a,b)=>`O ${HEROI} tem ${a} capacetes e ${b} armaduras. Ele usa um capacete e uma armadura de cada vez. Quantos visuais diferentes ele pode montar?`],
['PRB-25','mul',(a,b)=>`De Duplon a Tríade há ${a} portais. De Tríade a Supernova há ${b} portais. De quantos jeitos dá para ir de Duplon a Supernova passando por Tríade?`]];
const ANTES={'PRB-22':'PRB-21','PRB-06':'PRB-22','PRB-24':'PRB-23','PRB-25':'PRB-24'}; // só aparece depois de resolver a versão anterior sozinho
function problema(k,r=Math.random,evitar=null,feitos=null){let[a,b]=k.split('x').map(Number);if(r()<.5)[a,b]=[b,a];const s=r(),t=s<.55?'mul':s<.78?'div':'divq',[id,,f]=sorte(PROBLEMAS.filter(p=>p[1]===t&&p[0]!==evitar&&(!ANTES[p[0]]||feitos?.[ANTES[p[0]]])),r);return Q(t,a,b,{k,pro:1,id,enun:f(a,b)})}

// ---------- Dicas em etapas curtas. Cada etapa: texto e desenho {r,c,corte,parte,sobra}. Nenhuma mostra o resultado final.
// A versão curta tem três ajudas: uma pergunta para pensar, uma estratégia e só então o desenho. mais: etapa extra, só para quem pedir. inv: a criança já acertou a outra ordem.
function etapas(q,e,inv=false){const l=[],v=(txt,r,c,x={})=>l.push({txt,vis:r?{r,c,...x}:null}),mais=()=>l.at(-1).mais=true;
  if(q.t==='est'){v('Os dois números de grupos precisam formar 7.');v('Veja cada caminho: quantos grupos há de cada lado do sinal?');return l}
  if(q.t==='g'){v('Quantas naves há? Quantos cristais em cada uma?',q.a,q.b);v(`São ${q.a} grupos com ${q.b} em cada.`,q.a,q.b);v(`Conte de ${q.b} em ${q.b}. Comece assim: ${q.b}, ${2*q.b}...`,q.a,q.b);return l}
  if(q.t==='zu'){v(q.dica);return l}
  if(q.t==='dez'){const d=q.a/10;v(`Você lembra quanto é ${d} × ${q.b}?`);v(`${q.a} são ${d} dezenas. Então são ${d} × ${q.b} dezenas.`);v(`${d} × ${q.b} = ${d*q.b}. São ${d*q.b} dezenas. Que número é esse?`);return l}
  if(q.t==='dois'){const d=q.a-q.a%10,u=q.a%10;v(`${q.a} é ${d} + ${u}. Você lembra quanto é ${d} × ${q.b}?`);v(`Agora precisamos também de ${u} × ${q.b}.`);v(`${d} × ${q.b} = ${d*q.b} e ${u} × ${q.b} = ${u*q.b}. Quanto dá juntando?`);return l}
  if(!ehMul(q)){const g=q.t==='div'||q.t==='fat',x=g?q.a:q.b,p=Math.min(5,q.ans-1);v(`Pense na multiplicação: ${x} vezes quanto dá ${q.tot}?`);v(g?`São ${q.a} grupos iguais. Descubra quantos há em cada um.`:`Cada grupo tem ${q.b}. Descubra quantos grupos há.`);v(`${x} × ${p} = ${x*p}. Ainda não chegou a ${q.tot}. Continue daí.`,...(g?[x,p]:[p,x]));return l}
  const{r,c}=e,dez=/^r(9|8b|7b)$/.test(e.id);
  if(inv){v('Você se lembra de uma conta parecida que já resolveu? Experimente virar os grupos.',q.a,q.b);v(`Você já acertou ${q.b} × ${q.a}. Virar os grupos não muda o total.`,q.b,q.a)}
  const ini=l.length,vira=q.a!==r?`Virar a conta não muda o total: pense em ${r} × ${c}. `:'';
  // 1. pergunta para pensar; 2. estratégia; 3. desenho separado em partes. Nas três, falta sempre a última conta.
  {const p=e.cut,o=r-p,ap=e.id==='r5'||dez?10:e.id==='r2'||e.id==='r10'?0:p;
    v(vira+(ap?`Você lembra quanto é ${ap} × ${c}?`:e.id==='r2'?`Você lembra qual é o dobro de ${c}?`:`Quantas dezenas são 10 grupos de ${c}?`));
    v(e.id==='r2'?`O dobro é juntar duas partes iguais: ${c} e ${c}.`:e.id==='r10'?`São ${c} dezenas. Conte de 10 em 10.`:e.id==='r5'?`5 grupos são a metade de 10 grupos. 10 × ${c} = ${10*c}.`:dez?`10 × ${c} = ${10*c}. Agora tire ${10-r>1?`${10-r} grupos`:'um grupo'} de ${c}.`:p===o?`${p} × ${c} = ${p*c}. A outra metade é igual: basta dobrar.`:`${p} × ${c} = ${p*c}. Agora precisamos de mais ${o>1?`${o} grupos`:'um grupo'} de ${c}.`);
    if(e.id==='r2')v(`Veja os dois grupos: ${c} + ${c}.`,2,c,{corte:1});else if(e.id==='r10')v('Veja os 10 grupos. Cada coluna tem 10.',10,c);else if(e.id==='r5')v(`Veja 10 grupos partidos ao meio. Quanto é a metade de ${10*c}?`,10,c,{corte:5,parte:0});else if(dez)v(`Veja os grupos: 10 × ${c} − ${10-r} × ${c}. Quanto é ${10*c} − ${(10-r)*c}?`,10,c,{sobra:r});else v(`Veja os grupos: ${p} × ${c} + ${o} × ${c}. Quanto é ${p*c} + ${o*c}?`,r,c,{corte:p})}
  const det=l.length;v(`Vamos descobrir ${q.a} × ${q.b}. São ${q.a} grupos de ${q.b}.`,q.a,q.b);if(q.a!==r)mais();
  if(q.a!==r)v(`Podemos virar a conta. Agora são ${r} grupos de ${c}.`,r,c);
  if(e.id==='r2'){v('Temos duas partes iguais.',2,c,{corte:1});v(`Quanto é ${c} + ${c}?`,2,c,{corte:1})}
  else if(e.id==='r10'){v(`10 grupos de ${c} são ${c} dezenas.`,10,c);v(`Que número tem ${c} dezenas?`,10,c)}
  else if(e.id==='r5'){v(`Imagine 10 grupos de ${c}. São ${10*c}.`,10,c);v(`5 grupos são a metade de 10 grupos.`,10,c,{corte:5,parte:0});mais();v(`Quanto é a metade de ${10*c}?`,5,c)}
  else if(dez){const f=10-r;v(`Vamos completar 10 grupos. Faltam ${f}.`,10,c,{sobra:r});mais();v(`10 × ${c} = ${10*c}.`,10,c);v(f>1?`Agora tire os ${f} grupos a mais: ${f} × ${c} = ${f*c}.`:`Agora tire o grupo a mais: ${c}.`,10,c,{sobra:r});v(`Quanto é ${10*c} − ${f*c}?`,r,c)}
  else{const p=e.cut,o=r-p;v(p===o?'Vamos separar em duas partes iguais.':`Vamos separar em ${p} grupos e mais ${o}.`,r,c,{corte:p});if(p!==o)mais();v(`${p} × ${c} = ${p*c}.`,r,c,{corte:p,parte:0});if(p===o)v(`A outra parte é igual. Quanto é ${p*c} + ${p*c}?`,r,c,{corte:p});else{v(o>1?`${o} × ${c} = ${o*c}.`:`Falta 1 grupo de ${c}.`,r,c,{corte:p,parte:1});v(`Quanto é ${p*c} + ${o*c}?`,r,c,{corte:p})}}
  l.forEach((x,i)=>{if(i>=det||inv&&i>=ini)x.mais=true});return l}
// Escolher um caminho que dá o mesmo resultado
// Valor de uma conta escrita com ×, + e −. Só aceita números e sinais.
function valorDe(t){if(typeof t!=='string'||!/^\d{1,3}(?: [×+−] \d{1,3}){0,5}$/.test(t))return NaN;const p=t.split(' ');let s=0,sinal=1,v=+p[0];for(let i=1;i<p.length;i+=2){const n=+p[i+1];if(p[i]==='×')v*=n;else{s+=sinal*v;sinal=p[i]==='+'?1:-1;v=n}}return s+sinal*v}
function montaEst(c,ops){const i=ops.findIndex(o=>valorDe(o)===7*c),certa=ops[i],m=certa?.includes('−');return{t:'est',a:7,b:c,k:chave(7,c),tot:7*c,ans:i,ops,certa,dica:'Os grupos precisam somar 7. Confira: quantos grupos há em cada caminho?',passos:`${certa} = ${m?`${10*c} − ${3*c}`:`${5*c} + ${2*c}`} = ${7*c}`}}
function perguntaEstrategia(k,r=Math.random){const e=estrategias(k).filter(x=>x.r===7&&x.c!==7||k==='7x7'),x=sorte(e.length?e:estrategias(k),r),c=x.c,certa=x.v?`10 × ${c} − 3 × ${c}`:`5 × ${c} + 2 × ${c}`,ruins=[`5 × ${c} + 3 × ${c}`,`5 × ${c} + 2`,`10 × ${c} − 2 × ${c}`,`7 + ${c}`],ops=embaralha([certa,...embaralha(ruins,r).slice(0,2)],r);
  return montaEst(c,ops)}
// ---------- Registro e revisão espaçada
// st: estágio atual. pk: maior nível já conquistado (nunca diminui). uo: último resultado em cada ordem (1 certo, -1 não, 0 não visto)
const novaConta=()=>({uo:[0,0],st:-1,q:0,d:0,pk:0,n:0,ok:0,aj:0,er:0,dc:0,o:[0,0,0,0],dv:[0,0],es:[0,0],est:{},e:{},ult:0,ret:{}});
const conta=(S,k)=>S.f[k]||={...novaConta()};
function dia(S,d=hoje()){return S.hist[d]||={n:0,ok:0,aj:0,er:0,ms:0,nv:0}}
function montar(S,k){const f=conta(S,k);f.st=0;f.pk=Math.max(f.pk,1);S.n++;S.rs=0;f.vi=S.n;f.q=S.n+INTERVALOS[0];f.ult=hoje();S.ver=S.ver.filter(x=>x!==k);dia(S).nv++}
const vencida=(S,k,d=hoje())=>{const f=S.f[k];return f&&f.st>=0&&(f.oq&&f.oq<=S.n||f.st<2?f.q<=S.n:f.d<=d)};
// Primeiras 10 respostas depois de 3 dias ou mais sem jogar: mede retenção após ausência
function ausencia(S,res,d){if(S.ud!==d){const g=S.ud?d-S.ud:0;S.au={g:g>2?(g<8?3:g<16?8:g<31?16:31):0,n:0};S.ud=d}if(S.au?.g&&S.au.n<10){S.au.n++;const v=(S.pv||={})[S.au.g]||=[0,0];v[0]++;if(res==='ok')v[1]++}}
// res: 'ok' sozinho, 'aj' com ajuda, 'er' após duas tentativas
function registrar(S,q,res,{ms=0,est=null,erro=null,d=hoje(),esc=false}={}){
  ausencia(S,res,d);
  const h=dia(S,d);h.n++;h[res]++;h.ms+=Math.min(ms,6e4);if(est&&res==='aj')S.est[est]=(S.est[est]||0)+1;
  if(q.id&&res==='ok')(S.pb||={})[q.id]=(S.pb[q.id]||0)+1;
  if(q.pro||q.t==='est'||S.p===10)missao7(S,q,res);
  if(q.t==='est'){S.n++;return null}
  if(!q.k){S.n++;const p={g:1,dez:11,dois:12,zu:0}[q.t];if(res==='ok')S.x[p]=(S.x[p]||0)+1;return null}
  const f=conta(S,q.k),era=vencida(S,q.k,d),novo=f.st<0,antesSt=f.st,antes=f.pk,[x]=q.k.split('x').map(Number),i=q.a===x?0:2;
  f.n++;f[res]++;if(res!=='ok')f.dc++;if(est&&res==='aj')f.est[est]=(f.est[est]||0)+1;for(const id of[].concat(erro||[]))f.e[id]=Math.round(((f.e[id]||0)+1/[].concat(erro).length)*100)/100;
  if(q.t==='mul'){f.o[i]++;if(res==='ok')f.o[i+1]++;f.uo[i/2]=res==='ok'?1:-1}else{const l=q.t[0]==='d'?f.dv:f.es;l[0]++;if(res==='ok')l[1]++}
  S.n++;S.rs=(S.rs||0)+1;f.ult=d;f.vi=S.n;S.ver=S.ver.filter(k=>k!==q.k);
  // Retenção: tentativas e acertos em cada intervalo de dias, para avaliar os parâmetros no futuro
  if(era&&antesSt>=2&&!f.oq){const v=(f.rv||={})[INTERVALOS[antesSt]]||=[0,0];v[0]++;if(res==='ok')v[1]++}
  // Erro isolado em uma ordem, com a outra já sabida: guarda o que a criança sabe e revê só a ordem que falhou
  const outra=quadrada(q.k)?0:f.uo[i?0:1];
  if(f.oq&&q.t==='mul'){f.oq=0;if(res==='ok')return{subiu:false,nivel:f.pk,ordem:true}}
  else if(res!=='ok'&&q.t==='mul'&&f.st>=2&&outra===1){f.st=Math.max(2,f.st-1);f.oq=S.n+CFG.ordemEm;f.d=Math.min(f.d,d+1);return{subiu:false,nivel:f.pk,isolado:true}}
  if(res!=='ok')f.oq=0;
  // Reconhecer entre alternativas e lembrar sozinho são coisas diferentes. Só a resposta escrita leva a conta a Planeta.
  {const v=esc?(f.rc||=[0,0]):(f.dg||=[0,0]);v[0]++;if(res==='ok')v[1]++}
  if(res==='ok'){if(novo)f.st=1;else if(era&&!(esc&&f.st>0)){if(f.st>=2)f.ret[INTERVALOS[f.st]]=(f.ret[INTERVALOS[f.st]]||0)+1;f.st=f.st===3&&ordemPendente(f,q.k)>=0?3:Math.min(6,f.st+1)}else return{subiu:false,nivel:f.pk}}
  else if(res==='aj')f.st=f.st>=2?1:Math.max(0,f.st);else f.st=Math.max(0,Math.min(1,f.st-1));
  if(f.st<2)f.q=S.n+(res==='ok'?INTERVALOS[f.st]:3);else f.d=d+(f.st===3&&ordemPendente(f,q.k)>=0?1:Math.max(1,Math.round(INTERVALOS[f.st]*(f.aj+f.er>f.ok?CFG.reducao:1))));
  f.pk=Math.max(f.pk,nivelDe(f.st));if(!f.nc&&consolidada(S,q.k))f.nc=f.n;return{subiu:f.pk>antes,nivel:f.pk,voltou:antes>2&&nivelDe(antesSt)<3&&nivelDe(f.st)>2}}
// Prioridade de uma revisão vencida: soma de critérios pedagógicos, cada um de 0 a 1, com pesos em CFG
function prioridade(S,k,d=hoje()){const f=S.f[k],p=CFG.pesos,curta=f.st<2,at=curta?(S.n-f.q)/10:(d-f.d)/Math.max(1,INTERVALOS[f.st]),lim=x=>Math.max(0,Math.min(1,x)),v=f.ok+f.aj+f.er;
  return p.atraso*lim(at)+p.erros*(v?lim((f.er*1.5)/v):0)+p.dicas*(v?lim(f.aj/v):0)+p.nivel*(1-Math.max(0,f.st)/6)+p.ordem*(f.oq?2:f.st>=2&&ordemPendente(f,k)>=0?1:0)+p.tempo*lim((S.n-(f.vi||0))/40)}
// Devolve {k,tipo}: 'revisar', 'verificar' ou 'nova'. null = sem conta disponível.
function proxima(S,fase,ult=null,{maxNovas=CFG.maxNovas,d=hoje(),r=Math.random}={}){
  const sei=FACTS.filter(k=>nivel(S,k)&&k!==ult),minhas=ehTab(fase)?daFase(fase):FACTS;
  const devidas=sei.filter(k=>vencida(S,k,d)).map(k=>[k,prioridade(S,k,d)+r()*.5]).sort((x,y)=>y[1]-x[1]).map(x=>x[0]);
  // Conteúdo novo ativo: só contas ainda não conquistadas. Recaídas não bloqueiam novidades, até um teto.
  const abertas=FACTS.filter(k=>nivel(S,k)&&S.f[k].st<2),novas=abertas.filter(k=>S.f[k].pk<3).length;
  const ver=S.ver.filter(k=>k!==ult&&!nivel(S,k)),verMinha=ver.filter(k=>minhas.includes(k));
  const nova=ehTab(fase)?minhas.find(k=>!nivel(S,k)&&!S.ver.includes(k)&&k!==ult):null,podeNova=nova&&novas<maxNovas&&abertas.length<CFG.maxAbertas;
  if(podeNova&&(S.rs||0)>=CFG.revisoesSeguidas)return{k:nova,tipo:'nova'};
  if(devidas.length)return{k:devidas[0],tipo:'revisar'};
  if(verMinha.length)return{k:verMinha[0],tipo:'verificar'};
  if(podeNova)return{k:nova,tipo:'nova'};
  if(ver.length)return{k:ver[0],tipo:'verificar'};
  const m=sei.filter(k=>minhas.includes(k)),l=m.length?m:sei;return l.length?{k:sorte(l,r),tipo:'revisar'}:null}
// ---------- Septura: missão de consolidação da tabuada do 7
const M7={est:['estratégias',2],div:['divisões',3],esc:['números escondidos',3],pro:['problemas',3],vil:['desafio dos três vilões',1]};
function missao7(S,q,res){if(res!=='ok')return;const c=q.t==='est'?'est':q.pro?'pro':!q.k?.split('x').includes('7')?null:q.t[0]==='d'?'div':q.t[0]==='f'?'esc':null;if(c){S.m7||={};S.m7[c]=(S.m7[c]||0)+1}}
const ROTEIRO7=['mul','est','inv','div','pro','rev','esc','mul','pro','vil','vil','vil'];
// i: posição na rodada, len: tamanho dela. As três últimas são sempre o desafio dos vilões. Devolve pergunta pronta, ou null para seguir o sorteio normal
function perguntaSete(S,i,ult,r=Math.random,len=12){const j=i-(len-3),tipo=j>=0?'vil':ROTEIRO7[i%9],sete=daFase(10),sei=sete.filter(k=>nivel(S,k)&&k!==ult),firme=sei.filter(k=>S.f[k].st>=1);
  if(tipo==='mul'||!sei.length)return null;
  if(tipo==='est')return perguntaEstrategia(sorte(sei,r),r);
  if(tipo==='inv'){const l=sei.filter(k=>ordemPendente(S.f[k],k)>=0),k=sorte(l.length?l:sei,r),o=ordemPendente(S.f[k],k),[a,b]=k.split('x').map(Number);return o===1?Q('mul',b,a,{k}):Q('mul',a,b,{k})}
  if(tipo==='rev'){const l=FACTS.filter(k=>k!==ult&&nivel(S,k)&&(S.f[k].er+S.f[k].aj>0)).sort((x,y)=>prioridade(S,y)-prioridade(S,x));return l.length?pergunta(S,l[0],10,{r}):null}
  if(!firme.length)return null;const k=sorte(firme,r);let[a,b]=k.split('x').map(Number);if(r()<.5)[a,b]=[b,a];
  if(tipo==='pro')return problema(k,r,null,S.pb||{});if(tipo==='div')return Q(r()<.6?'div':'divq',a,b,{k});if(tipo==='esc')return Q(r()<.5?'fat':'fat2',a,b,{k});
  return Q(['mul','div','fat'][j],a,b,{k,vil:j})}

// ---------- Conquista, situação atual e consolidação: três medidas diferentes
const conquistadas=S=>FACTS.filter(k=>S.f[k]?.pk>2).length;               // histórico: nunca diminui
const firmes=S=>FACTS.filter(k=>nivel(S,k)>2).length;                       // hoje
const consolidada=(S,k)=>{const f=S.f[k];return!!f&&f.st>=4&&ordemPendente(f,k)<0}; // lembrada após 1 e 3 dias, nas duas ordens
// Domínio completo: consolidada e também usada ao contrário (divisão ou número escondido)
const completa=(S,k)=>{const f=S.f[k];return consolidada(S,k)&&f.dv[1]+f.es[1]>0};
const consolidadas=S=>FACTS.filter(k=>consolidada(S,k)).length;
const recuperar=S=>FACTS.filter(k=>S.f[k]?.pk>2&&nivel(S,k)<3);             // já conquistadas que precisam de apoio agora
const progresso=(S,p)=>p===10?[daFase(10).filter(k=>S.f[k]?.pk>2).length+Object.keys(M7).reduce((t,c)=>t+Math.min(S.m7?.[c]||0,M7[c][1]),0),9+Object.values(M7).reduce((t,x)=>t+x[1],0)]:ehTab(p)?[daFase(p).filter(k=>S.f[k]?.pk>2).length,9]:[Math.min(S.x[p]||0,META[p]||0),META[p]||0];
function avancar(S){const a=S.p;while(S.p<13&&pronta(S,S.p))S.p++;return S.p>a}
// A fase conta conquistas (não voltam atrás). Para abrir a próxima, usa o MESMO critério do relatório: firme = nível 3 ou mais
const firmesNaFase=(S,p)=>daFase(p).filter(k=>nivel(S,k)>2).length;
function pronta(S,p){const[a,b]=progresso(S,p);return a>=b&&(!ehTab(p)||firmesNaFase(S,p)>=CFG.minFirmes)}
// Libera até a fase p. As contas anteriores não vistas entram na fila de verificação: nunca contam como dominadas.
function liberar(S,p){for(let i=2;i<p&&i<11;i++)for(const k of daFase(i))if(!nivel(S,k)&&!S.ver.includes(k))S.ver.push(k);S.p=p}

// ---------- Diagnóstico adaptativo (12 perguntas, pode parar antes)
const novoDiag=()=>({i:3,l:[],usadas:[]});
function perguntaDiag(D,r=Math.random){if(D.l.length===0)return gerar('g',r);
  // Prefere contas próprias da fase: 3 × 2 não mostra se a criança sabe a tabuada do 3
  const livres=daFase(D.i).filter(k=>!D.usadas.includes(k)),cedo=ORD.slice(0,D.i-2),prop=livres.filter(k=>!k.split('x').some(x=>cedo.includes(+x))),op=prop.length?prop:livres,k=sorte(op.length?op:FACTS.filter(k=>!D.usadas.includes(k)),r);D.usadas.push(k);
  let[a,b]=k.split('x').map(Number);if(r()<.5)[a,b]=[b,a];return Q(D.i>5&&D.l.length%4===3?'div':'mul',a,b,{k})}
function respostaDiag(D,q,ok){D.l.push({k:q.k||null,fase:q.k?D.i:1,ok});if(q.k)D.i=Math.max(2,Math.min(10,D.i+(ok?1:-1)))}
function fimDiag(S,D){const v=D.l.filter(x=>x.k),certo=v.filter(x=>x.ok);let p=1;
  if(D.l[0]?.ok||certo.length)p=2;
  for(let i=2;i<11;i++){const c=v.filter(x=>x.fase===i),e=c.filter(x=>!x.ok).length;if(!c.length){if(v.some(x=>x.fase>i&&x.ok))continue;break}if(e>=c.length-e)break;p=i+1}
  for(const x of certo){const f=conta(S,x.k);if(f.st<1){f.st=1;f.pk=Math.max(f.pk,2);f.q=S.n+INTERVALOS[1];f.ult=hoje()}}
  if(p>S.p)liberar(S,p);S.ver=S.ver.filter(k=>!nivel(S,k));S.diag={dia:hoje(),fase:p,certas:D.l.filter(x=>x.ok).length,total:D.l.length,dom:firmes(S)};return p}

// ---------- Indicadores anônimos para validação futura: sem apelido e sem data de nascimento
const pct=v=>v[0]?Math.round(v[1]/v[0]*100):null;
// ---------- Como você pensou? A criança escolhe. Não há resposta certa nem prêmio.
const PENSOU=[['contei','Contei os cristais','Contar funciona! Na próxima, experimente pular de grupo em grupo.'],['somei','Somei os grupos','Somar os grupos mostra o que a conta quer dizer.'],['dobro','Usei o dobro','O dobro é um ótimo atalho!'],['conhecida','Usei uma conta que já conhecia','Uma conta ajuda a outra. Boa ideia!'],['lembrei','Lembrei da resposta','Essa conta já mora na sua memória!'],['outro','Descobri de outro jeito','Que legal! Conte seu jeito para alguém.']],REPENSOU=/^(contei|somei|dobro|conhecida|lembrei|outro)$/;
const CADAPENSOU=6; // pergunta no máximo uma vez a cada 6 respostas
const podePensar=S=>S.n>=CADAPENSOU&&S.n-(S.ne||0)>=CADAPENSOU;
function registrarPensou(S,k,id,d=hoje()){if(!PENSOU.some(p=>p[0]===id))return false;(S.ep||={})[id]=(S.ep[id]||0)+1;const h=dia(S,d);(h.ep||={})[id]=(h.ep[id]||0)+1;if(S.f[k])S.f[k].ep=id;return true}
function indicadores(S){const soma={},ord=[0,0],dv=[0,0],es=[0,0],tb={};let nc=0,q=0;for(const k of FACTS){const f=S.f[k];if(!f)continue;for(const[i,v]of Object.entries(f.rv||{})){const t=soma[i]||=[0,0];t[0]+=v[0];t[1]+=v[1]}ord[0]+=f.o[0]+f.o[2];ord[1]+=f.o[1]+f.o[3];dv[0]+=f.dv[0];dv[1]+=f.dv[1];es[0]+=f.es[0];es[1]+=f.es[1];if(f.nc){nc+=f.nc;q++}}
  for(const t of ORD)tb[t]=tabela(t).reduce((s,k)=>s+(S.f[k]?.er||0),0);const r=resumo(S),tot=r.ok+r.aj+r.er;
  return{versao:VERSAO,respostas:tot,dias:r.dias,minutos:r.min,firmes:r.firmes,consolidadas:r.consolidadas,conquistadas:r.conquistadas,dependencia_de_dicas_pct:tot?Math.round(r.aj/tot*100):null,retencao_por_intervalo_dias:Object.fromEntries(Object.entries(soma).map(([i,v])=>[i,{tentativas:v[0],acerto_pct:pct(v)}])),retencao_apos_ausencia:Object.fromEntries(Object.entries(S.pv||{}).map(([i,v])=>[i+' dias ou mais',{respostas:v[0],acerto_pct:pct(v)}])),respostas_ate_consolidar:q?Math.round(nc/q*10)/10:null,acerto_multiplicacao_pct:pct(ord),acerto_divisao_pct:pct(dv),acerto_numero_escondido_pct:pct(es),erros_por_tabuada:tb,uso:S.ux||{},missoes:S.r,atividades_extras:S.px||0,professor:S.pf||{}}}
// ---------- Orientações para os responsáveis, só com dados reais
const NOMEERRO={soma:'somar os fatores em vez de multiplicar',faltou:'esquecer um grupo',sobrou:'contar um grupo a mais',vizinha:'trocar por uma conta vizinha',invertido:'inverter os algarismos',contagem:'pequenos deslizes de contagem',inversa:'relacionar multiplicação e divisão',repetiu:'repetir o número da própria conta',dezena:'esquecer o zero das dezenas',outro:'erros variados'};
const nomeEst=id=>{for(const l of Object.values(PODER))for(const e of l)if(e[0]===id)return e[1];return id};
const situacao=S=>({conquistadas:conquistadas(S),firmes:firmes(S),consolidadas:consolidadas(S),recuperar:recuperar(S)});
function resumo(S){const f=FACTS.map(k=>[k,S.f[k]]).filter(x=>x[1]?.n),so=a=>f.reduce((s,x)=>s+x[1][a],0),er={};f.forEach(([,x])=>Object.entries(x.e).forEach(([i,n])=>er[i]=(er[i]||0)+n));
  const o=f.filter(([,x])=>x.o[0]>1&&x.o[2]>1&&Math.abs(x.o[1]/x.o[0]-x.o[3]/x.o[2])>=.5).map(x=>x[0]);
  return{...situacao(S),dom:firmes(S),ok:so('ok'),aj:so('aj'),er:so('er'),rever:FACTS.filter(k=>vencida(S,k)).length,dificeis:f.filter(([,x])=>x.er+x.aj>1).sort((x,y)=>y[1].er*2+y[1].aj-x[1].er*2-x[1].aj).slice(0,5).map(x=>x[0]),erros:Object.entries(er).sort((x,y)=>y[1]-x[1]),est:Object.entries(S.est).sort((x,y)=>y[1]-x[1]),ordem:o,dias:Object.keys(S.hist).length,min:Math.round(Object.values(S.hist).reduce((s,h)=>s+h.ms,0)/6e4)}}
function orientacoes(S){const r=resumo(S),t=[],T=k=>k.replace('x',' × ');if(r.ok+r.aj+r.er<10)return['Ainda há poucos dados. Depois de uma ou duas rodadas, as orientações aparecem aqui.'];
  if(r.recuperar.length)t.push(`${r.recuperar.slice(0,3).map(T).join(', ')} ${r.recuperar.length>1?'já foram conquistadas, mas pedem':'já foi conquistada, mas pede'} reforço agora. Isso é normal.`);
  if(r.dificeis.length)t.push(`Retomem ${r.dificeis.slice(0,3).map(T).join(', ')} com tampinhas ou desenhos, montando fileiras.`);
  if(r.erros[0]&&r.erros[0][1]>1&&r.erros[0][0]!=='outro')t.push(`O padrão mais comum pode ser ${NOMEERRO[r.erros[0][0]]}. Peçam que a criança explique como pensou.`);
  if(r.est[0])t.push(`A estratégia que mais ajudou foi "${nomeEst(r.est[0][0])}". Usem o mesmo caminho em outras contas.`);
  if(r.ordem.length)t.push(`Mostrem que virar a conta não muda o resultado. A diferença apareceu em ${r.ordem.slice(0,2).map(T).join(' e ')}.`);
  if(r.rever>5)t.push(`Há ${r.rever} contas no ponto de revisar. Uma rodada curta hoje já ajuda.`);
  if(!t.length)t.push('O ritmo está bom. Continuem com uma ou duas rodadas curtas por dia.');return t}
if(typeof module!=='undefined')module.exports={ORD,FACTS,FASES,META,INTERVALOS,chave,daFase,tamanho,extenso,falaTexto,estrategias,Q,partes,falaPergunta,resolvida,gerar,pergunta,alternativas,hipotese,montar,registrar,proxima,progresso,avancar,liberar,conquistadas,firmes,consolidada,consolidadas,recuperar,CFG,hipoteses,perguntaSonda,respostaSonda,marcarSonda,problema,perguntaEstrategia,perguntaSete,prioridade,pronta,firmesNaFase,etapas,PROBLEMAS,indicadores,ordemPendente,novoDiag,perguntaDiag,respostaDiag,fimDiag,resumo,orientacoes,nivel,vencida,hoje,nivelDe,conta};
