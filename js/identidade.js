// Identidade visual oficial, em um só lugar. Referência: Prova Editorial 02. Naves, cristais, formas do Tabitron, selos e biblioteca do livro leem daqui.
const PALETA={
azul:['#2f7fe6','Azul Cometa','Naves, armaduras e botões principais'],azulEsc:['#173f9e','Azul Órbita','Sombra das naves e das armaduras'],noite:['#14204a','Azul Noite','Contornos e textos sobre fundo claro'],
ouro:['#ffc928','Dourado Estelar','Detalhes das naves, patentes e destaques'],ouroEsc:['#d98a0b','Dourado Sombra','Sombra do dourado'],
roxo:['#8a4fe0','Roxo Cristal','Cristais'],roxoEsc:['#4d2496','Roxo Profundo','Sombra dos cristais e títulos'],lilas:['#c79bff','Lilás Brilho','Luz dos cristais'],
casco:['#f1f3ff','Branco Casco','Corpo do Tabitron e das naves'],cascoEsc:['#c3caf2','Cinza Lunar','Sombra do branco'],vidro:['#dff5fd','Vidro Claro','Compartimento de carga'],
luz:['#42d9ff','Ciano Energia','Olhos e luzes'],capa:['#c81e3a','Vermelho Comandante','Capa do Tabitron Comandante Galáctico'],chama:['#ff9348','Laranja Propulsor','Fogo dos propulsores']};
const COR=Object.fromEntries(Object.entries(PALETA).map(([k,v])=>[k,v[0]]));
// Contagem: todo cristal que faz parte da conta tem esta cor. Enfeite nunca usa o desenho do cristal.
const CORCR={roxo:['#f3e6ff',COR.lilas,COR.roxo,COR.roxoEsc],lilas:['#ffffff','#ecd9ff','#b98cf0','#7a4fc0'],azul:['#e2fbff','#7fe6fa','#2bb3e0','#126a9c'],rosa:['#ffe6f3','#ff9acb','#e2509a','#98205f'],verde:['#e4ffef','#86eeb2','#2fb877','#13704a'],amarelo:['#fff9dc','#ffe07a','#f0b01f','#96640a'],vermelho:['#ffe9e4','#ff9c88','#e2482f','#8c1f14']};
