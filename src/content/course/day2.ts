import type { Part } from '.'

const func = `function processar(pedidos) {
  const validos = [];

  for (const pedido of pedidos) {
    if (!pedido.cliente) {
      continue;
    }
    validos.push(pedido);
  }

  const total = validos.reduce((soma, p) => {
    return soma + p.valor;
  }, 0);

  if (total > 1000) {
    avisar(total);
  }

  return { validos, total };
}

function avisar(total) {
  console.log("total alto", total);
}`

export const day2: Part[] = [
  ['Palavras e linhas', [
    { title: 'De palavra em palavra', brief: 'Vá até cada marca com `w`. Uma delas pede `b`.',
      text: 'o vim anda de palavra em palavra e não de letra em letra', targets: ['anda', 'palavra', 'de', 'palavra#2'], hint: '`w` avança, `b` volta. Com número: `2w`.', sol: '2w2wb3w' },
    { title: 'Pontuação conta', brief: 'Para `w`, ponto e parêntese são palavras. `W` só para em espaço.', lang: 'js',
      text: 'app.usuarios.listar(filtro) || app.vazio()', targets: ['usuarios', '||', 'app#2'], hint: '`2w` chega em usuarios. Depois `W` pula o resto da expressão.', sol: '2wWW' },
    { title: 'As pontas', brief: 'Vá ao fim da linha com `$`, ao primeiro caractere com `^` e à coluna zero com `0`.', lang: 'js', start: 'preco',
      text: '    const total = preco * quantidade;', targets: [';', 'const', ' '], hint: 'Se o `^` for tecla morta no seu teclado, aperte espaço depois dele.', sol: '$^0' },
    { title: 'Fim da palavra', brief: 'Falta um `s` em `pedido`. Vá ao fim da palavra com `e` e insira depois com `a`.', lang: 'js', start: 'pedido',
      text: 'listar(pedido);', target: 'listar(pedidos);', hint: '`e`, `a`, a letra e `Esc`.', sol: 'eas<Esc>' },
    { title: 'Mover e editar', brief: 'Complete as duas linhas. Pense primeiro no movimento, depois no modo de entrar.', lang: 'js',
      text: 'const nome = lerNome()\n  return nome;', target: 'const nome = await lerNome();\n  return nome.trim();', hint: '`3w` chega em lerNome, `i` insere, `A` completa. Na segunda, `$` para no ponto e vírgula, e `i` insere antes dele.', sol: '3wiawait <Esc>A;<Esc>j$i.trim()<Esc>' },
  ]],
  ['Mirar um caractere', [
    { title: 'Diga o nome do caractere', brief: 'Chegue a cada marca com `f` e o caractere.', lang: 'js',
      text: 'const link = `/busca?q=${termo}&pagina=${n + 1}`;', targets: ['?', '&', '+'], hint: '`f?` leva ao ponto de interrogação.', sol: 'f?f&f+' },
    { title: 'Repetir a mira', brief: 'Vá de vírgula em vírgula: `f,` uma vez, depois `;`. Para voltar, `,`.', lang: 'js',
      text: 'criar(nome, email, senha, idade, cidade)', targets: [',', ',#2', ',#3', ',#4', ',#3'], hint: '`f,` `;` `;` `;` e uma `,` para voltar.', sol: 'f,;;;,' },
    { title: 'Parar antes', brief: '`t` para uma posição antes do caractere. As marcas estão sempre antes de uma pontuação.', lang: 'js',
      text: 'somar(primeiro, segundo)', targets: ['r(', 'o,', 'o)'], hint: '`t(`, `t,` e `t)`.', sol: 't(t,t)' },
    { title: 'Para trás', brief: 'O cursor está no fim da linha. Volte com `F`.', lang: 'js', start: ';',
      text: 'const url = base + "/api" + rota;', targets: ['"/', '='], hint: '`F"` para na aspa mais próxima. `;` continua para trás.', sol: 'F/hF=' },
    { title: 'Mira e troca', brief: 'Troque os dois traços por ponto. Use `f` para chegar e `r` para trocar.',
      text: 'versao 2-14-0', target: 'versao 2.14.0', hint: '`f-r.` e depois `;` leva ao próximo traço.', sol: 'f-r.;r.' },
  ]],
  ['Saltos verticais', [
    { title: 'Leia o número, salte', brief: 'O número ao lado da linha marcada é a distância. Digite o número e `j`, ou `k` para subir.', lang: 'js',
      text: func, targets: ['validos.push', 'const total', 'function processar'], hint: 'Se a margem diz 7, é `7j`. O cursor pode precisar de `^` ou `w` depois.', sol: '7j^3j^10k^' },
    { title: 'Topo, fim e linha exata', brief: 'Vá ao fim do arquivo com `G`, ao topo com `gg` e à linha 19 com `19G`.', lang: 'js', start: 'const total',
      text: func, targets: ['}#7', 'function processar', 'return {'], hint: '`G`, `gg`, `19G`. A linha 19 é a que devolve o resultado.', sol: 'Ggg19G' },
    { title: 'Bloco a bloco', brief: 'Use `}` para saltar de linha em branco em linha em branco e tire o `x` que sobrou antes do comentário.', lang: 'js',
      text: 'const a = 1;\nconst b = 2;\n\nconst c = 3;\nconst d = 4;\nconst e = 5;\n\nconst f = 6;\nconst g = 7;\nx// ok', target: 'const a = 1;\nconst b = 2;\n\nconst c = 3;\nconst d = 4;\nconst e = 5;\n\nconst f = 6;\nconst g = 7;\n// ok', hint: '`}` duas vezes e `3j`. Ou `G`, já que é a última linha.', sol: 'Gx' },
    { title: 'O outro lado do par', brief: 'O cursor está numa chave. `%` salta para a que fecha e volta.', lang: 'js', start: '{',
      text: func, targets: ['}#6', '{'], hint: 'Só `%`, duas vezes.', sol: '%%' },
    { title: 'Tudo junto', brief: 'Três consertos: tire o `x` sobrando do topo, o do meio e ponha `;` na última linha.', lang: 'js', start: 'aplicar',
      text: 'ximport fs from "fs";\n\nconst dados = ler();\nconst limpos = limpar(dados);\nconst prontos = aplicar(limpos);\n\nxsalvar(prontos);\navisar();\n\nsair()',
      target: 'import fs from "fs";\n\nconst dados = ler();\nconst limpos = limpar(dados);\nconst prontos = aplicar(limpos);\n\nsalvar(prontos);\navisar();\n\nsair();', hint: '`gg` e `x`; `6j` e `x`; `G` e `A;`.', sol: 'ggx6jxGA;<Esc>' },
  ]],
]
