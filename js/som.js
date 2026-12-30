// Sons sintetizados: ruído filtrado (motor, vento, impacto) e tons curtos
let ac,bus,nz,vol;function ligaAudio(){if(ac)return;ac=new(window.AudioContext||window.webkitAudioContext)();bus=ac.createDynamicsCompressor();vol=ac.createGain();bus.connect(vol).connect(ac.destination);nz=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
function snd(n){if(!D.som)return;try{
  ligaAudio();
  ac.resume?.();volEf();const t0=ac.currentTime+.01;
  const env=(g,t,d,v,at)=>{if(d>1){const a=g.gain;a.setValueAtTime(.0001,t);a.linearRampToValueAtTime(v,t+at);a.setValueAtTime(v,t+d*.6);a.linearRampToValueAtTime(v*.3,t+d*.82);a.linearRampToValueAtTime(.0001,t+d);return}g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+d)};
  const N=(t,d,f0,f1,v,type='lowpass',q=.7,at=.02)=>{t+=t0;const o=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();o.buffer=nz;o.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);env(g,t,d,v,at);o.connect(f).connect(g).connect(bus);o.start(t,Math.random()*2);o.stop(t+d)};
  const T=(t,d,f0,f1,v,type='sine',at=.01)=>{t+=t0;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);env(g,t,d,v,at);o.connect(g).connect(bus);o.start(t);o.stop(t+d)};
  const bell=(t,f,d=.25)=>{T(t,d,f,f,.16,'triangle');T(t,d*.7,f*2,f*2,.05)};
  const lift=(t,d=2.4)=>{N(t,d,160,1300,.75,'lowpass',.7,d*.3);N(t,d,450,2100,.3,'bandpass',.6,d*.35);T(t,d,44,82,.4,'sine',d*.25);for(let i=0;i<16;i++)N(t+.15+Math.random()*(d-.5),.05+Math.random()*.06,900,500,.22,'bandpass',1)};
  ({lift:()=>lift(0),
    pop:()=>{N(0,.5,1700,260,.42,'lowpass',.8,.06);T(.4,.16,130,48,.5);N(.4,.12,700,200,.35)},
    tap:()=>{T(0,.12,300,900,.2);N(0,.06,2500,1200,.12,'bandpass')},
    key:()=>{N(0,.035,2800,1800,.2,'bandpass',1.5,.004);T(0,.04,900,700,.06)},
    ok:()=>{N(0,.62,420,2600,.5,'bandpass',1.3,.32);N(.62,.3,1900,140,.8,'lowpass',.8,.005);T(.62,.24,170,45,.7,'sine',.005);for(let i=0;i<6;i++)N(.7+i*.055,.045,3200,2400,.14,'bandpass',1.2,.006);bell(.85,784);bell(.97,1047,.35)},
    ding:()=>{bell(0,659);bell(.11,784);bell(.22,1047,.4)},
    big:()=>{[523,659,784,1047].forEach((f,i)=>bell(i*.1,f,i===3?.6:.22))},
    // Erro: duas notas suaves, sem buzina e sem risada
    no:()=>{T(0,.22,440,430,.1,'triangle');T(.2,.34,392,385,.09,'triangle')},
    // Identidade sonora das coleções
    fogo:()=>{N(0,1.3,500,1100,.4,'lowpass',.8,.3);for(let i=0;i<14;i++)N(.1+Math.random(),.05,1400,700,.2,'bandpass',1)},
    gelo:()=>{[2093,2637,3136,2349,3520].forEach((f,i)=>T(i*.11,.5,f,f*1.01,.07));N(.1,.5,5200,3000,.06,'highpass')},
    raios:()=>{for(let i=0;i<7;i++)N(i*.07+Math.random()*.03,.06,3600,900,.3,'bandpass',2,.003);T(0,.6,110,95,.12,'sawtooth');N(.5,.5,900,120,.4)},
    natureza:()=>{[[0,2400,3100],[.18,2900,2300],[.42,2500,3300],[.62,3100,2600]].forEach(([t,a,b])=>T(t,.13,a,b,.09));N(0,1.2,900,1600,.09,'bandpass',.8,.5)},
    arco:()=>{[523,587,659,784,880,1047].forEach((f,i)=>bell(i*.1,f,.35))},
    sombras:()=>{T(0,1.4,196,165,.16,'sine',.4);T(.1,1.3,294,247,.1,'sine',.5);N(0,1.3,300,700,.12,'lowpass',.7,.6)},
    cristais:()=>{[784,1175,1568].forEach((f,i)=>{T(i*.16,1.05,f,f,.1);T(i*.16,.9,f*2.01,f*2.01,.03)})},
    imperador:()=>{[[0,523],[.16,523],[.3,659],[.46,784],[.68,1047]].forEach(([t,f])=>{T(t,.3,f,f,.13,'triangle');T(t,.3,f/2,f/2,.09,'triangle')})},
    lift0:()=>{T(0,.35,300,620,.12,'triangle');T(.12,.3,620,420,.08,'triangle')},
    patente:()=>{[[0,392],[.14,523],[.28,659],[.42,784],[.62,659],[.76,1047]].forEach(([t,f],i)=>{T(t,i>4?.7:.24,f,f,.13,'triangle');T(t,i>4?.7:.24,f*1.5,f*1.5,.05)});N(.76,.8,3000,6000,.07,'highpass')},
    saber:()=>{[659,784,988,1319].forEach((f,i)=>bell(i*.12,f,.5))},
    win:()=>{T(0,.9,280,1900,.14,'triangle',.1);lift(.1,2.6);[523,523,659,784,1047].forEach((f,i)=>bell(1.1+[0,.15,.28,.42,.58][i],f,i===4?.8:.2))}})[n]()}catch{}}

// Um som curto por foguete, com pausa entre os grupos e pausa dupla na separação (corte). Só timbre e ritmo: nada depende de lado do fone. Devolve a duração em ms.
function tocaGrupos(a,b,vel=1,corte=0){const p=.24/vel,gap=.6/vel;try{snd('key');if(!ac)return 0;const t0=ac.currentTime+.25;
  for(let i=0;i<a;i++)for(let j=0;j<b;j++){const t=t0+i*(b*p+gap)+(corte&&i>=corte?gap*1.5:0)+j*p,o=ac.createOscillator(),g=ac.createGain();o.frequency.value=i%2?523:392;o.type='triangle';g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+p*.7);o.connect(g).connect(vol);o.start(t);o.stop(t+p)}
  // Um toque grave marca o fim da contagem
  {const t=t0+a*(b*p+gap)+(corte?gap*1.5:0),o=ac.createOscillator(),g=ac.createGain();o.frequency.value=165;o.type='sine';g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.22,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.3);o.connect(g).connect(vol);o.start(t);o.stop(t+.32)}
  return(a*(b*p+gap)+.55)*1000}catch{return 0}}

// Reta numérica em som: cada salto sobe uma nota
function tocaReta(a,vel=1){try{snd('key');if(!ac)return 0;const t0=ac.currentTime+.25,p=.55/vel;for(let i=0;i<=a;i++){const o=ac.createOscillator(),g=ac.createGain(),t=t0+i*p,f=262*Math.pow(2,i*2/12);o.type='triangle';o.frequency.setValueAtTime(i?f*.8:f,t);o.frequency.exponentialRampToValueAtTime(f,t+.12);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+p*.85);o.connect(g).connect(vol);o.start(t);o.stop(t+p)}return(a+1)*p*1000}catch{return 0}}

// ---------- Fala em primeiro lugar: enquanto a voz do jogo fala, efeitos e música baixam sozinhos
let falando=false;const volEf=()=>{if(vol)vol.gain.setTargetAtTime(A.vole*(falando?.3:1),ac.currentTime,.06)},abaixa=v=>{if(falando===v)return;falando=v;volEf();volMus()};
// ---------- Música: feita para este jogo, com código. Não usa gravação, amostra nem melodia de ninguém. Vem desligada.
// Quatro acordes longos e poucas notas soltas da mesma escala, sorteadas. Fica mais baixa durante as contas.
let mus=null;const ACORDES=[[131,196,294,330],[110,165,262,330],[87.3,175,262,392],[98,196,294,440]],SOLTAS=[523,587,659,784,880];
const alvoMus=()=>!D?.som||!A.mus||A.voz==='leitor'||document.hidden?0:A.mus*.5*(falando?.2:1)*(modo==='jogo'||modo==='teste'?.45:1),volMus=()=>{if(mus)mus.g.gain.setTargetAtTime(alvoMus(),ac.currentTime,.5)};
function musica(){try{if(!alvoMus()){if(mus){volMus();clearInterval(mus.t);const m=mus;mus=null;setTimeout(()=>m.g.disconnect(),2500)}return}if(!ac)return;if(!mus){const g=ac.createGain();g.gain.value=0;g.connect(ac.destination);mus={g,n:0,t:setInterval(trecho,8000)};trecho()}volMus()}catch{}}
function trecho(){if(!mus||!alvoMus())return musica();const t0=ac.currentTime+.05,c=ACORDES[mus.n++%4],nota=(f,t,d,v,tipo)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=tipo;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.35);g.gain.linearRampToValueAtTime(.0001,t+d);o.connect(g).connect(mus.g);o.start(t);o.stop(t+d+.05)};
  c.forEach((f,i)=>{nota(f,t0,9.5,.07,'sine');nota(f*1.003,t0+i*.2,9,.035,'triangle')});for(let i=0;i<3;i++)if(Math.random()<.7)nota(SOLTAS[Math.random()*5|0],t0+1+i*2.2+Math.random(),1.8,.03,'sine')}
document.addEventListener('visibilitychange',()=>{if(D)musica()});
