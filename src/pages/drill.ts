import { Exercises } from '../activities/exercises'
import type { Page } from '../app/page'
import { days, lessons } from '../content/course'
import { progress } from '../core/progress'

const PATH = '/pratica/dias'
const ofDay = (d: number) => lessons.filter(l => l.day === d).flatMap(l => l.exercises)

/** A lista de dias, para refazer os exercícios sem passar pelo texto das lições. */
export function drillsPage(_id: string, from: string): Page {
  const { done } = progress.state
  const row = (name: string, i: number) => {
    const list = ofDay(i + 1), n = list.filter(e => e.id in done).length
    return `=> ${PATH}/${i + 1} ${`Dia ${i + 1}: ${name}`.padEnd(42)}${n === list.length ? 'feito' : `${n}/${list.length}`}`
  }
  return {
    name: 'exercícios por dia', at: from.startsWith(PATH + '/') ? from : `${PATH}/1`,
    text: `# Exercícios por dia

Todos os exercícios de um dia em sequência, sem o texto das lições. Serve para relembrar os comandos depois de ter feito o curso.

Começa sempre do primeiro. \`Espaço n\` pula um exercício, \`Espaço d\` mostra a dica e \`Espaço p\` sai.

${days.map(row).join('\n')}

=> /pratica Voltar à prática
=> / Voltar ao índice`,
  }
}

export function drillPage(id: string, from: string): Page {
  const day = Number(id), list = ofDay(day)
  if (!list.length) return drillsPage(id, from)
  return {
    name: 'exercícios', where: `Exercícios do dia ${day} · ${days[day - 1]}`, text: '', noText: true, focus: 'edit', noMouse: day > 1,
    activity: stage => new Exercises(stage, { list, drill: true, after: { path: PATH, label: 'escolher outro dia' } }),
  }
}
