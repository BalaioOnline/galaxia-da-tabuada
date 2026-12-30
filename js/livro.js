// Ligação com o livro físico. Vazio de propósito: as páginas só entram depois da revisão editorial.
// Para preencher: python3 ferramentas/ligar_livro.py MATRIZ_DE_CORRESPONDENCIA.xlsx  (usa só linhas com situação "validada")
const PAGINAS={};
const paginaDe=id=>PAGINAS[id]?`No livro: página ${PAGINAS[id]}.`:'';
const idConta=(a,b)=>`APR-${String(a).padStart(2,'0')}x${String(b).padStart(2,'0')}`;
