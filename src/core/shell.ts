/** Um pedaço colorido de uma linha: de, até e a classe. */
export type Token = [from: number, to: number, cls: string]

const parts = /((?<==)[^\s;|"'$]+)|(#.*$)|("[^"]*"|'[^']*')|(\$(?:env:)?\w+|\b[A-Z_]+(?==))|((?<=\s)--?[A-Za-z][\w-]*)|([;|]|&&)|([^\s;|"'$=]+|=)/g

/** Comandos de terminal e os de dois-pontos do Vim, para o manual. */
export function shell(text: string): Token[][] {
  let command = true
  return text.split('\n').map((line, i, all) => {
    // Depois de uma barra no fim, a linha continua a anterior.
    if (!all[i - 1]?.endsWith('\\')) command = true
    const out: Token[] = []
    for (const m of line.matchAll(parts)) {
      const [word, value, comment, string, variable, option, next] = m, add = (cls: string) => { out.push([m.index, m.index + word.length, cls]) }
      if (value) continue
      if (comment) add('c-comment')
      else if (string) { add('c-string'); command = false }
      else if (variable) add('c-property')
      else if (option) add('c-constant')
      else if (next) command = true
      else if (/^\w+$/.test(word) && line[m.index + word.length] === '=') add('c-property')
      else if (command && word !== '=') { add('c-fnname'); command = word === 'sudo' }
    }
    return out
  })
}
