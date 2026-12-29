import { tr } from '../core/lang'
import * as en from './en/comandos'

/** Os comandos do cheatsheet que agem no texto, com o que ajuda a lembrar e um exemplo.
 *  O efeito de cada exemplo não é escrito à mão: `npm run efeitos` executa as teclas no Neovim
 *  e grava o resultado em efeitos.json, um por idioma. Rode depois de mudar um exemplo. */
export interface Command {
  /** O que aparece na tecla. */
  key: string
  does: string
  /** De onde vem a letra, ou como lembrar. */
  why?: string
  /** O texto do exemplo, com ¦ antes do caractere sob o cursor. */
  text?: string
  /** As teclas do exemplo, quando não são só `key`. */
  run?: string
}
export interface Group { id: string; title: string; idea: string; commands: Command[] }

const line = '  const ¦total = preco * taxa;'
const mid = '  const total = ¦preco * taxa;'
const end = '  const total = preco * ¦taxa;'
const list = 'import loja\n\nabrir()\nlistar()\n¦somar()\nsalvar()\nfechar()\n\nfim()'
const two = 'const a = ¦1;\nconst b = 2;'
const find = '¦preco = 10;\ntaxa = 2;\ntotal = preco * taxa;\navisar(preco);'

const pt: Group[] = [
  {
    id: 'na-linha', title: 'Mover na linha', idea: 'Letra minúscula anda para a frente ou para trás em pedaços. O número antes repete: `3w` anda três palavras.',
    commands: [
      { key: 'h', does: 'uma letra à esquerda', why: 'É a tecla mais à esquerda das quatro.', text: mid },
      { key: 'l', does: 'uma letra à direita', why: 'É a tecla mais à direita das quatro.', text: mid },
      { key: 'w', does: 'começo da próxima palavra', why: 'w de word, palavra.', text: line },
      { key: 'b', does: 'começo da palavra anterior', why: 'b de back, voltar.', text: end },
      { key: 'e', does: 'fim da palavra', why: 'e de end, fim.', text: line },
      { key: 'W', does: 'próxima palavra, parando só em espaço', why: 'Maiúscula dá um passo maior. B e E seguem a mesma regra.', text: 'abrir(¦pedido.id, taxa);' },
      { key: 'B', does: 'palavra anterior, parando só em espaço', why: 'O b com passo maior.', text: 'abrir(pedido.id, ¦taxa);' },
      { key: 'E', does: 'fim da palavra, parando só em espaço', why: 'O e com passo maior.', text: '¦abrir(pedido.id, taxa);' },
      { key: '0', does: 'primeira coluna da linha', why: 'A contagem começa no zero.', text: mid },
      { key: '^', does: 'primeiro caractere que não é espaço', why: 'Em expressões regulares, ^ é o começo.', text: mid },
      { key: '$', does: 'fim da linha', why: 'Em expressões regulares, $ é o fim.', text: mid },
      { key: 'f', does: 'até um caractere', why: 'f de find, achar. Depois dele vem o caractere.', text: line, run: 'f*' },
      { key: 't', does: 'até logo antes de um caractere', why: 't de till, até. Para um passo antes do f.', text: line, run: 't*' },
      { key: 'F', does: 'o f para trás', why: 'Maiúscula inverte o sentido.', text: end, run: 'F=' },
      { key: 'T', does: 'o t para trás', why: 'Maiúscula inverte o sentido.', text: end, run: 'T=' },
      { key: ';', does: 'repete o último f ou t', why: 'Fica embaixo do dedo mínimo, pronto para repetir.', text: 'soma(¦a, b, c, d)', run: 'f,;' },
      { key: ',', does: 'repete no sentido contrário', why: 'Volta quando o ; passou do ponto.', text: 'soma(¦a, b, c, d)', run: 'f,;,' },
    ],
  },
  {
    id: 'no-arquivo', title: 'Mover no arquivo', idea: 'O número ao lado de cada linha diz quantas linhas faltam até ela. Leia e salte.',
    commands: [
      { key: 'j', does: 'uma linha abaixo', why: 'O j tem um gancho que aponta para baixo.', text: list },
      { key: 'k', does: 'uma linha acima', why: 'A haste do k aponta para cima.', text: list },
      { key: '3j', does: 'três linhas abaixo', why: 'O número vem da margem. `7k` sobe sete.', text: list },
      { key: 'gg', does: 'começo do arquivo', why: 'g de go, ir. Duas vezes para o topo.', text: list },
      { key: 'G', does: 'fim do arquivo', why: 'O g maiúsculo vai para a outra ponta.', text: list },
      { key: '42G', does: 'uma linha pelo número', why: 'Sem número, G vai ao fim. Com número, vai à linha. O exemplo usa 7G.', text: list, run: '7G' },
      { key: '{', does: 'linha em branco anterior', why: 'A chave abre para trás, em direção ao começo.', text: list },
      { key: '}', does: 'próxima linha em branco', why: 'A chave fecha mais à frente.', text: list },
      { key: '%', does: 'par de ( ), [ ] ou { }', why: 'O sinal tem dois círculos, um de cada lado.', text: 'if ¦(total > soma(a, b)) sair();' },
      { key: 'Ctrl-d', does: 'meia tela para baixo', why: 'd de down, baixo.' },
      { key: 'Ctrl-u', does: 'meia tela para cima', why: 'u de up, cima.' },
      { key: 'zz', does: 'centraliza a linha na tela', why: 'O texto se move, o cursor continua na mesma linha.' },
    ],
  },
  {
    id: 'operadores', title: 'Operadores', idea: 'O operador diz o que fazer e espera saber onde. Repetido, vale para a linha inteira.',
    commands: [
      { key: 'd', does: 'apaga', why: 'd de delete. Aqui com w: apaga a palavra.', text: mid, run: 'dw' },
      { key: 'c', does: 'apaga e entra em Insert', why: 'c de change, trocar. O exemplo digita valor.', text: mid, run: 'cwvalor<Esc>' },
      { key: 'y', does: 'copia', why: 'y de yank, puxar. O exemplo copia a palavra e cola no fim.', text: mid, run: 'yw$p' },
      { key: 'dd', does: 'apaga a linha', why: 'Letra repetida vale para a linha.', text: list },
      { key: 'cc', does: 'troca a linha', why: 'Letra repetida vale para a linha.', text: list, run: 'cccalcular()<Esc>' },
      { key: 'yy', does: 'copia a linha', why: 'Letra repetida vale para a linha. O exemplo cola embaixo com p.', text: list, run: 'yyp' },
      { key: 'D', does: 'apaga até o fim da linha', why: 'O mesmo que d$.', text: mid },
      { key: 'C', does: 'troca até o fim da linha', why: 'O mesmo que c$.', text: mid, run: 'C10;<Esc>' },
      { key: '>', does: 'aumenta a indentação', why: 'A seta empurra o texto para a direita.', text: list, run: '>>' },
      { key: '<', does: 'diminui a indentação', why: 'A seta puxa o texto para a esquerda.', text: mid, run: '<<' },
      { key: 'gc', does: 'comenta e tira o comentário', why: 'c de comment. gcc vale para a linha.' },
      { key: 'gU', does: 'deixa em maiúsculas', why: 'U de uppercase, a letra já é maiúscula.', text: mid, run: 'gUiw' },
      { key: 'gu', does: 'deixa em minúsculas', why: 'A letra minúscula faz minúsculas.', text: 'const ¦TOTAL = 10;', run: 'guiw' },
    ],
  },
  {
    id: 'objetos', title: 'Objetos', idea: '`i` pega só o que está dentro e `a` leva também o que está em volta. Vêm depois de um operador, aqui o `d`.',
    commands: [
      { key: 'iw', does: 'a palavra', why: 'inner word, a palavra por dentro.', text: '  const total = pr¦eco * taxa;', run: 'diw' },
      { key: 'aw', does: 'a palavra e o espaço', why: 'a word, uma palavra completa.', text: '  const total = pr¦eco * taxa;', run: 'daw' },
      { key: 'i"', does: 'dentro das aspas', why: 'Troque por i\' para apóstrofos.', text: 'avisar("Pedido ¦salvo");', run: 'di"' },
      { key: 'i\'', does: 'dentro dos apóstrofos', why: 'A segunda tecla é o próprio sinal.', text: "avisar('Pedido ¦salvo');", run: "di'" },
      { key: 'i(', does: 'dentro dos parênteses', why: 'A segunda tecla é o próprio sinal.', text: 'calcular(pre¦co, taxa);', run: 'di(' },
      { key: 'i[', does: 'dentro dos colchetes', why: 'A segunda tecla é o próprio sinal.', text: 'const cores = [azul, ¦verde];', run: 'di[' },
      { key: 'i{', does: 'dentro das chaves', why: 'Apaga o corpo inteiro de uma função.', text: 'function abrir() {\n  li¦gar();\n  mostrar();\n}', run: 'di{' },
      { key: 'i<', does: 'dentro de < e >', why: 'A segunda tecla é o próprio sinal.', text: 'List<Ped¦ido>', run: 'di<' },
      { key: 'it', does: 'o conteúdo da tag', why: 't de tag.', text: '<b>Ofer¦ta</b> de hoje', run: 'dit' },
      { key: 'at', does: 'a tag inteira', why: 't de tag, com o que está em volta.', text: '<b>Ofer¦ta</b> de hoje', run: 'dat' },
      { key: 'ip', does: 'o parágrafo', why: 'p de paragraph. Vai de uma linha em branco à outra.', text: list, run: 'dip' },
      { key: 'ap', does: 'o parágrafo e a linha em branco', why: 'Leva junto o espaço que o separa do próximo.', text: list, run: 'dap' },
    ],
  },
  {
    id: 'inserir', title: 'Inserir', idea: 'Cada letra entra em Insert em um lugar diferente. A maiúscula vai para a ponta da linha.',
    commands: [
      { key: 'i', does: 'antes do cursor', why: 'i de insert.', text: 'let ¦total = 0;', run: 'isub<Esc>' },
      { key: 'a', does: 'depois do cursor', why: 'a de append, acrescentar.', text: 'let tota¦l = 0;', run: 'aGeral<Esc>' },
      { key: 'I', does: 'no começo da linha', why: 'Maiúscula leva à ponta: o começo.', text: '  let total ¦= 0;', run: 'I// <Esc>' },
      { key: 'A', does: 'no fim da linha', why: 'Maiúscula leva à outra ponta: o fim.', text: '¦let total = 0', run: 'A;<Esc>' },
      { key: 'o', does: 'em uma linha nova abaixo', why: 'o de open, abrir uma linha.', text: list, run: 'ocalcular()<Esc>' },
      { key: 'O', does: 'em uma linha nova acima', why: 'O maiúsculo é mais alto, e abre acima.', text: list, run: 'Ocalcular()<Esc>' },
      { key: 'R', does: 'digita por cima do que existe', why: 'R de replace, substituir.', text: 'let total = ¦100;', run: 'R250<Esc>' },
      { key: 'Esc', does: 'volta ao modo Normal', why: 'Escape, a saída.' },
    ],
  },
  {
    id: 'editar', title: 'Editar', idea: 'Correções rápidas. O ponto repete a última mudança inteira, e é o comando que mais economiza teclas.',
    commands: [
      { key: 'x', does: 'apaga um caractere', why: 'Um x risca a letra.', text: 'const tot¦tal = 0;' },
      { key: 'r', does: 'troca um caractere', why: 'r de replace, substituir um só.', text: 'const ¦dotal = 0;', run: 'rt' },
      { key: 'p', does: 'cola depois', why: 'p de put, pôr. O exemplo recorta a linha antes.', text: two, run: 'ddp' },
      { key: 'P', does: 'cola antes', why: 'Maiúscula inverte o lado.', text: 'const a = 1;\nconst b = ¦2;', run: 'ddkP' },
      { key: '"0p', does: 'cola a última cópia', why: 'O registro 0 só guarda cópias. O que foi apagado não passa por ele.', text: '¦novo antigo', run: 'yiwwdiw"0p' },
      { key: 'u', does: 'desfaz', why: 'u de undo.' },
      { key: 'Ctrl-r', does: 'refaz', why: 'r de redo.' },
      { key: '.', does: 'repete a última mudança', why: 'O exemplo põe um ; e o ponto repete na linha de baixo.', text: '¦abrir()\nfechar()', run: 'A;<Esc>j.' },
      { key: 'J', does: 'junta com a linha de baixo', why: 'J de join, juntar.', text: '¦if (ok)\n  sair();' },
      { key: '~', does: 'inverte maiúscula e minúscula', why: 'A onda sobe e desce, como a letra.', text: '¦pedido' },
      { key: 'Ctrl-a', does: 'soma um ao número', why: 'a de add, somar.', text: 'version = ¦41', run: '<C-a>' },
      { key: 'Ctrl-x', does: 'subtrai um do número', why: 'O x risca, aqui tira um.', text: 'version = ¦41', run: '<C-x>' },
      { key: 'v', does: 'seleciona por caractere', why: 'v de visual. O exemplo marca a palavra e apaga.', text: mid, run: 'ved' },
      { key: 'V', does: 'seleciona linhas', why: 'Maiúscula pega mais. O exemplo marca duas linhas e apaga.', text: list, run: 'Vjd' },
      { key: 'Ctrl-v', does: 'seleciona um bloco', why: 'Uma coluna de várias linhas. O exemplo apaga os sinais.', text: '¦- pão\n- leite\n- café', run: '<C-v>2jld' },
      { key: 'qa', does: 'começa a gravar a macro a', why: 'Pense em gravar em um q, de quadro. Um q sozinho para.' },
      { key: '@a', does: 'executa a macro a', why: 'Leia o @ como em inglês: at a. O exemplo grava em uma linha e executa na outra.', text: '¦abrir()\nfechar()', run: 'qaA;<Esc>j0q@a' },
    ],
  },
  {
    id: 'buscar', title: 'Buscar', idea: 'A busca também é um movimento. Um operador antes dela vale até o resultado.',
    commands: [
      { key: '/', does: 'busca para a frente', why: 'A barra se inclina para a frente.', text: find, run: '/taxa<CR>' },
      { key: '?', does: 'busca para trás', why: 'É o / com Shift. Maiúscula inverte o sentido.', text: 'taxa = 2;\ntotal = 10;\n¦avisar(total);', run: '?taxa<CR>' },
      { key: 'n', does: 'próximo resultado', why: 'n de next.', text: find, run: '/preco<CR>n' },
      { key: 'N', does: 'resultado anterior', why: 'Maiúscula inverte o sentido.', text: find, run: '/preco<CR>nN' },
      { key: '*', does: 'próxima vez da palavra sob o cursor', why: 'Não precisa digitar a palavra.', text: find },
      { key: '#', does: 'vez anterior da palavra sob o cursor', why: 'O * para trás.', text: 'preco = 10;\ntotal = preco * 2;\navisar(¦preco);' },
      { key: 'gn', does: 'a próxima ocorrência, como objeto', why: 'g mais o n de next. O exemplo troca e o ponto repete.', text: '¦preco = 10;\navisar(preco);', run: '*Ncgnvalor<Esc>.' },
      { key: ':%s', does: 'troca no arquivo todo', why: '% é o arquivo e s é substitute. Com c no fim, pergunta em cada um.', text: find, run: ':%s/preco/valor/g<CR>' },
    ],
  },
]

/** As peças do mapa: ação + alcance + alvo. */
const verbsPt = [
  { key: 'd', does: 'apagar' }, { key: 'c', does: 'trocar' }, { key: 'y', does: 'copiar' }, { key: 'v', does: 'marcar' },
]
const scopesPt = [{ key: 'i', does: 'dentro de' }, { key: 'a', does: 'em volta de' }]
const targetsPt = [
  { key: 'w', does: 'palavra', i: 'a palavra', a: 'a palavra e o espaço ao lado', text: 'const total = ¦preco * 2;' },
  { key: '"', does: 'aspas', i: 'o que está dentro das aspas', a: 'as aspas e o que há nelas', text: 'avisar("Pedido ¦salvo");' },
  { key: '(', does: 'parênteses', i: 'o que está dentro dos parênteses', a: 'os parênteses e o que há neles', text: 'calcular(¦preco, taxa);' },
  { key: '{', does: 'bloco', i: 'o que está dentro das chaves', a: 'as chaves e o que há nelas', text: 'if (ok) { ¦salvar(); }' },
  { key: '[', does: 'colchetes', i: 'o que está dentro dos colchetes', a: 'os colchetes e o que há neles', text: 'cores = [azul, ¦verde];' },
  { key: 't', does: 'tag', i: 'o conteúdo da tag', a: 'a tag inteira', text: '<b>¦Oferta</b> de hoje' },
]

export const groups = tr(pt, en.groups)
export const verbs = tr(verbsPt, en.verbs)
export const scopes = tr(scopesPt, en.scopes)
export const targets = tr(targetsPt, en.targets)
