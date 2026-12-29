import { tr } from '../core/lang'
import { Exercises } from '../activities/exercises'
import type { Page } from '../app/page'
import { days, exercisesOfDay } from '../content/course'

/** Os exercícios de um dia em sequência, sem o texto das lições. */
export function drillPage(id: string): Page | null {
  const day = Number(id), list = exercisesOfDay(day)
  if (!list.length) return null
  return {
    name: tr('exercícios', 'exercises'), where: `${tr('Exercícios do dia', 'Exercises of day')} ${day} · ${days[day - 1]}`, text: '', noText: true, focus: 'edit', noMouse: day > 1,
    activity: stage => new Exercises(stage, { list, drill: true, after: { path: '/pratica/dias', label: tr('escolher outro dia', 'pick another day') } }),
  }
}
