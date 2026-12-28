import type { Part } from '.'

const code = `import { ler } from "./disco.js";

const LIMITE = 50;

export function carregar(caminho) {
  const bruto = ler(caminho);
  const linhas = bruto.split("\\n");

  if (linhas.length > LIMITE) {
    throw new Error("arquivo grande demais");
  }

  const saida = [];
  for (const linha of linhas) {
    const limpa = linha.trim();
    if (limpa === "") continue;
    saida.push(limpa);
  }

  return saida;
}

export function contar(caminho) {
  return carregar(caminho).length;
}`

export const day5: Part[] = [
  ['Buscar é mover', [
    { title: 'Buscar uma palavra visível', brief: 'Vá até `throw` com `/thr` e `Enter`. Depois até `return`.', lang: 'js',
      text: code, targets: ['throw', 'return saida'], hint: 'Bastam as primeiras letras.', sol: '/thr<CR>/ret<CR>' },
    { title: 'Onde mais aparece?', brief: 'O cursor está em `linhas`. Use `*` para ir ao próximo uso e `n` para seguir.', lang: 'js', start: 'linhas',
      text: code, targets: ['linhas#2', 'linhas#3', 'linhas'], hint: '`*`, `n`, `n`. No fim do arquivo, a busca dá a volta.', sol: '*nn' },
    { title: 'Ir e voltar', brief: 'Busque `Error` e volte para onde estava com `Ctrl-o`.', lang: 'js', start: 'contar',
      text: code, targets: ['Error', 'contar'], hint: '`?Err` busca para trás. `/Err` também chega, dando a volta.', sol: '?Err<CR><C-o>' },
    { title: 'Apagar até lá', brief: 'Apague do cursor até antes de `return`, usando a busca como movimento.', lang: 'js', start: 'const x',
      text: 'function f() {\n  const x = 1;\n  const y = 2;\n  console.log(x, y); return 3;\n}', target: 'function f() {\n  return 3;\n}', hint: '`d/ret` e `Enter`.', sol: 'd/ret<CR>' },
    { title: 'Buscar e consertar', brief: 'Há dois `lenght` errados. Conserte os dois.', lang: 'js',
      text: 'const a = lista.length;\nconst b = nome.lenght;\nif (a > b) {\n  cortar(nome, a.length);\n  avisar(b, texto.lenght);\n}', target: 'const a = lista.length;\nconst b = nome.length;\nif (a > b) {\n  cortar(nome, a.length);\n  avisar(b, texto.length);\n}', hint: '`/lengh` acha o erro, `cwlength` e `Esc` consertam, `n.` repete. Mais curto: `xp` troca duas letras de lugar.', sol: '/ht<CR>xpnxp' },
  ]],
  ['Substituir', [
    { title: 'Na linha', brief: 'Troque todos os `-` por `_` nesta linha com `:s`. Sem o `g`, só o primeiro muda.', lang: 'txt',
      text: 'nome-do-arquivo-final.txt\nnão-mexa-aqui', target: 'nome_do_arquivo_final.txt\nnão-mexa-aqui', hint: '`:s/-/_/g` e `Enter`.', sol: ':s/-/_/g<CR>' },
    { title: 'No arquivo', brief: 'Renomeie `user` para `usuario` no arquivo inteiro.', lang: 'js',
      text: 'const user = ler();\nif (user.ativo) {\n  saudar(user, user.nome);\n}\nsalvar(user);', target: 'const usuario = ler();\nif (usuario.ativo) {\n  saudar(usuario, usuario.nome);\n}\nsalvar(usuario);', hint: 'O `%` é o arquivo inteiro: `:%s/user/usuario/g`.', sol: ':%s/user/usuario/g<CR>' },
    { title: 'Perguntando', brief: 'Troque `10` por `20`, menos no comentário. Use `gc` no fim e responda `y` ou `n`.', lang: 'js',
      text: 'const largura = 10;\n// o mínimo é 10\nconst altura = 10;', target: 'const largura = 20;\n// o mínimo é 10\nconst altura = 20;', hint: '`:%s/10/20/gc` e então `y`, `n`, `y`.', sol: ':%s/10/20/gc<CR>yny' },
    { title: 'Só na seleção', brief: 'Troque `let` por `const` apenas dentro de `montar`. Selecione as linhas antes do `:`.', lang: 'js', start: 'let a',
      text: 'function montar() {\n  let a = 1;\n  let b = 2;\n  return a + b;\n}\n\nlet contador = 0;', target: 'function montar() {\n  const a = 1;\n  const b = 2;\n  return a + b;\n}\n\nlet contador = 0;', hint: '`Vj:` e complete com `s/let/const/`.', sol: 'Vj:s/let/const/<CR>' },
    { title: 'Com grupo', brief: 'Ponha aspas em volta de cada nome. `(\\w+)` captura, `$1` devolve.', lang: 'js',
      text: 'ana,\nbruno,\ncarla,', target: '"ana",\n"bruno",\n"carla",', hint: '`:%s/(\\w+)/"$1"/`. No Vim original, `:%s/\\v(\\w+)/"\\1"/`.', sol: ':%s/(\\w+)/"$1"/<CR>' },
  ]],
  ['Vários lugares de uma vez', [
    { title: 'A receita', brief: 'Renomeie `tmp` para `cache` nos três lugares: `*`, `N`, `cgn`, o nome, `Esc` e pontos.', lang: 'js', start: 'tmp',
      text: 'const tmp = abrir();\ntmp.gravar(dados);\nfechar(tmp);', target: 'const cache = abrir();\ncache.gravar(dados);\nfechar(cache);', hint: '`*N` marca a palavra e volta ao começo. Depois do primeiro, cada `.` troca o próximo.', sol: '*Ncgncache<Esc>..' },
    { title: 'Pular uma', brief: 'Troque `erro` por `falha`, menos o que está no comentário.', lang: 'js', start: 'erro',
      text: 'const erro = ler();\nif (erro) sair();\n// erro é nulo quando dá certo\nmostrar(erro);', target: 'const falha = ler();\nif (falha) sair();\n// erro é nulo quando dá certo\nmostrar(falha);', hint: 'Quando a próxima for a do comentário, `n` vai até ela e outro `n` passa. Aí `.`.', sol: '*Ncgnfalha<Esc>.nn.' },
    { title: 'Escolha a ferramenta', brief: 'Tire o prefixo `app_` de todas as chaves.',
      text: 'app_nome=loja\napp_porta=80\napp_modo=teste\napp_log=sim', target: 'nome=loja\nporta=80\nmodo=teste\nlog=sim', hint: 'É tudo, sem exceção: `:%s/app_//`. Em coluna também dá: `Ctrl-v3jlllx`.', sol: '<C-v>G3lx' },
  ]],
]
