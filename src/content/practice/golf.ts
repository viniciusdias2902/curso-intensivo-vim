import { tr } from '../../core/lang'
import type { Exercise } from '../../core/types'
import { holes } from '../en/practice/golf'

/** Golfe: textos simples, com o objetivo de gastar poucas teclas. `sol` é a melhor solução conhecida. */
export const pt: Omit<Exercise, 'id'>[] = [
  { title: 'Cinco linhas', brief: 'Uma linha vira cinco, com os números em sequência.',
    text: 'item 1', target: 'item 1\nitem 2\nitem 3\nitem 4\nitem 5', hint: 'Duplicar e somar um é uma macro de quatro teclas.', sol: 'qqyyp<C-a>q3@q' },
  { title: 'Uma por linha', brief: 'Separe a lista: uma fruta por linha, sem as vírgulas.',
    text: 'manga, pera, uva, figo', target: 'manga\npera\nuva\nfigo', hint: 'No lado novo de um `:s`, `\\r` é uma quebra de linha.', sol: ':s/, /\\r/g<CR>' },
  { title: 'Uma linha só', brief: 'O contrário: junte tudo com vírgulas.',
    text: 'manga\npera\nuva', target: 'manga, pera, uva', hint: '`J` já põe o espaço. Falta a vírgula nas duas primeiras.', sol: 'A,<Esc>j.kJJ' },
  { title: 'Sem buracos', brief: 'Apague todas as linhas em branco.', lang: 'js',
    text: 'abrir();\n\nler();\n\n\nmudar();\n\ngravar();\n\nfechar();', target: 'abrir();\nler();\nmudar();\ngravar();\nfechar();', hint: '`:g/padrão/d` apaga toda linha que casa. Linha vazia é `^$`.', sol: ':g/^$/d<CR>' },
  { title: 'Sem rastro', brief: 'Apague todas as linhas de depuração.', lang: 'js',
    text: 'const a = ler();\nconsole.log(a);\nconst b = somar(a);\nconsole.log(a, b);\nif (b > 9) {\n  console.log("alto");\n  avisar(b);\n}\nconsole.log("fim");', target: 'const a = ler();\nconst b = somar(a);\nif (b > 9) {\n  avisar(b);\n}', hint: 'O padrão do `:g` pode ser bem curto, desde que não pegue linha boa.', sol: ':g/og/d<CR>' },
  { title: 'Alfabética', brief: 'Ponha as linhas em ordem.',
    text: 'pera\nuva\nfigo\nmanga\ncaju\nlima', target: 'caju\nfigo\nlima\nmanga\npera\nuva', hint: 'Existe um comando de dois pontos só para isso.', sol: ':sor<CR>' },
  { title: 'Aspas novas', brief: 'Troque todas as aspas duplas por simples.', lang: 'js',
    text: 'const a = "um";\nconst b = ["dois", "três"];\nmostrar("fim");', target: "const a = 'um';\nconst b = ['dois', 'três'];\nmostrar('fim');", hint: '`:%s` com `g` no fim.', sol: ":%s/\"/'/g<CR>" },
  { title: 'Sem a casca', brief: 'Tire a tag `<b>` e deixe o texto dela.', lang: 'html',
    text: '<p>Leia o <b>manual</b> antes.</p>', target: '<p>Leia o manual antes.</p>', start: 'manual', hint: 'Copie o miolo, selecione a tag inteira e cole por cima.', sol: 'yitvatp' },
  { title: 'Camelo', brief: 'De `total_de_itens` para `totalDeItens`.', lang: 'js',
    text: 'const total_de_itens = 3;', target: 'const totalDeItens = 3;', hint: '`x` apaga o traço, `~` troca a letra. O `f` chega em cada um.', sol: 'f_x~f_x~' },
  { title: 'Muro de comentário', brief: 'Comente as seis linhas.', lang: 'js',
    text: 'abrir();\nler();\nmudar();\nconferir();\ngravar();\nfechar();', target: '// abrir();\n// ler();\n// mudar();\n// conferir();\n// gravar();\n// fechar();', hint: '`gc` é um operador e aceita qualquer movimento.', sol: 'gcG' },
]

export const golf: Exercise[] = tr(pt, holes).map((h, i) => ({ id: `golfe-${i + 1}`, ...h }))
