import { tr } from '../../core/lang'
import { progress } from '../../core/progress'
import type { Exercise, Lesson } from '../../core/types'
import { day1 } from './day1'
import { day2 } from './day2'
import { day3 } from './day3'
import { day4 } from './day4'
import { day5 } from './day5'
import { day6 } from './day6'
import { day7 } from './day7'
import { day1 as en1 } from '../en/course/day1'
import { day2 as en2 } from '../en/course/day2'
import { day3 as en3 } from '../en/course/day3'
import { day4 as en4 } from '../en/course/day4'
import { day5 as en5 } from '../en/course/day5'
import { day6 as en6 } from '../en/course/day6'
import { day7 as en7 } from '../en/course/day7'
import { shop as shopEn } from '../en/course/project'
import { shop } from './project'

export const freeProject = tr(shop, shopEn)

export const days = tr(['modos e movimento básico', 'movimentos', 'operadores', 'objetos de texto e seleção', 'busca e substituição', 'arquivos', 'macros e projeto'],
  ['modes and basic motions', 'motions', 'operators', 'text objects and selection', 'search and substitution', 'files', 'macros and project'])

const texts = import.meta.glob<string>(['../lessons/*.md', '../en/lessons/*.md'], { query: '?raw', import: 'default', eager: true })

export type Part = [title: string, exercises: Omit<Exercise, 'id'>[]]

export const lessons: Lesson[] = tr([day1, day2, day3, day4, day5, day6, day7], [en1, en2, en3, en4, en5, en6, en7]).flatMap((parts, d) =>
  parts.map(([title, list], l) => {
    const id = `${d + 1}-${l + 1}`
    return { id, day: d + 1, title, prose: texts[`../${tr('', 'en/')}lessons/${id}.md`], exercises: list.map((e, i) => ({ id: `${id}-${i + 1}`, ...e })) }
  }))

export const lessonById = (id: string) => lessons.find(l => l.id === id)
export const lessonDone = (l: Lesson) => l.exercises.every(e => e.id in progress.state.done)
/** Os exercícios de um dia, na ordem das lições. */
export const exercisesOfDay = (day: number) => lessons.filter(l => l.day === day).flatMap(l => l.exercises)
