import { progress } from '../../core/progress'
import type { Exercise, Lesson } from '../../core/types'
import { day1 } from './day1'
import { day2 } from './day2'
import { day3 } from './day3'
import { day4 } from './day4'
import { day5 } from './day5'
import { day6 } from './day6'
import { day7 } from './day7'
export { shop as freeProject } from './project'

export const days = ['modos e movimento básico', 'movimentos', 'operadores', 'objetos de texto e seleção', 'busca e substituição', 'arquivos', 'macros e projeto']

const prose = import.meta.glob<string>('../lessons/*.md', { query: '?raw', import: 'default', eager: true })

export type Part = [title: string, exercises: Omit<Exercise, 'id'>[]]

export const lessons: Lesson[] = [day1, day2, day3, day4, day5, day6, day7].flatMap((parts, d) =>
  parts.map(([title, list], l) => {
    const id = `${d + 1}-${l + 1}`
    return { id, day: d + 1, title, prose: prose[`../lessons/${id}.md`], exercises: list.map((e, i) => ({ id: `${id}-${i + 1}`, ...e })) }
  }))

export const lessonById = (id: string) => lessons.find(l => l.id === id)
export const lessonDone = (l: Lesson) => l.exercises.every(e => e.id in progress.state.done)
/** Os exercícios de um dia, na ordem das lições. */
export const exercisesOfDay = (day: number) => lessons.filter(l => l.day === day).flatMap(l => l.exercises)
