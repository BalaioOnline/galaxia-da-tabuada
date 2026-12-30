// Um só canal de fala por vez: ou a voz do aplicativo, ou o leitor de tela (pela região #vivo).
const synth=window.speechSynthesis;let voz=null,ultima='';
function acharVoz(){try{const l=synth?.getVoices()||[];voz=l.find(v=>/^pt[-_]BR/i.test(v.lang)&&v.localService)||l.find(v=>/^pt[-_]BR/i.test(v.lang))||l.find(v=>/^pt/i.test(v.lang))||null}catch{}}
acharVoz();try{synth?.addEventListener?.('voiceschanged',()=>{acharVoz();if(typeof avisoVoz==='function'&&A)avisoVoz()})}catch{}
const calar=()=>{abaixa(false);try{synth?.cancel()}catch{}};
function falar(t){if(!t)return;ultima=t;const f=falaTexto(t);
  if(A.voz==='app'){calar();if(!synth)return;const u=new SpeechSynthesisUtterance(f);u.lang='pt-BR';if(voz)u.voice=voz;u.rate=A.vel;u.volume=A.volv;u.pitch=1.1;u.onstart=()=>abaixa(true);u.onend=u.onerror=()=>abaixa(false);try{synth.speak(u)}catch{}}
  else{const v=$('vivo');v.textContent='';setTimeout(()=>v.textContent=f,60)}}
const textoVoz=()=>!synth?'Este navegador não tem voz própria. Use o leitor de tela do aparelho.':!voz?'Não encontrei uma voz em português. A fala pode sair com outro sotaque. Instale uma voz em português nas configurações do aparelho ou use o leitor de tela.':voz.localService?`Voz encontrada: ${voz.name}. Funciona sem internet.`:`Voz encontrada: ${voz.name}. Ela depende de internet.`;
