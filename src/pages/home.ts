import type { Page } from '../app/page'
import { days, lessonById, lessonDone, lessons } from '../content/course'
import { progress } from '../core/progress'
import type { Lesson } from '../core/types'

const intro = `Este curso ensina a editar código no Vim, do primeiro \`i\` até trabalhar em projetos com muitos arquivos. As lições estão divididas em sete dias de uns 40 minutos, mas a divisão é só uma sugestão: siga no seu ritmo.

Esta página já é um buffer do Vim. \`j\` desce, \`k\` sobe e \`Enter\` abre a linha do cursor. O mouse também funciona nas duas primeiras lições.`

export function homePage(_id: string, from: string): Page {
  const { done } = progress.state
  const next = lessons.find(l => !lessonDone(l)), all = lessons.flatMap(l => l.exercises), ok = all.filter(e => e.id in done).length
  const row = (l: Lesson) => {
    const n = l.exercises.filter(e => e.id in done).length
    return `=> /licao/${l.id} ${l.id.replace('-', '.')}  ${l.title.padEnd(38)}${n === l.exercises.length ? '  feito' : `${n}/${l.exercises.length}`.padStart(7)}`
  }
  const status = next ? 'O cursor está na próxima lição: `Enter` abre.' : 'Você terminou o curso. A prática não tem fim: há jogos, um desafio por dia e golfe.'
  const back = from !== '/' && !lessonById(from.replace('/licao/', ''))
  return {
    name: 'índice',
    at: back ? (from.startsWith('/pratica') ? '/pratica' : from) : next ? `/licao/${next.id}` : '/pratica',
    text: `# Curso intensivo de Vim

${ok ? `${ok} de ${all.length} exercícios feitos. ${status}` : intro}

## No seu Neovim

Se você tem o Neovim instalado, ou quer instalar, pode baixar o curso e fazer tudo dentro dele.

=> /neovim Como instalar no macOS, no Linux e no Windows

${days.map((d, i) => `## Dia ${i + 1}: ${d}\n\n${lessons.filter(l => l.day === i + 1).map(row).join('\n')}`).join('\n\n')}

## Fora das lições

=> /pratica/dias Só os exercícios, dia por dia, sem o texto
=> /cheatsheet Cheatsheet: todos os comandos e os equivalentes do VS Code
=> /pratica Prática: jogos, desafio do dia, golfe e editor livre
=> /inicio Página de entrada`,
  }
}
