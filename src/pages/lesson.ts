import { Exercises } from '../activities/exercises'
import type { Page } from '../app/page'
import { lessonById, lessons } from '../content/course'
import { progress } from '../core/progress'

export function lessonPage(id: string): Page | null {
  const lesson = lessonById(id)
  if (!lesson) return null
  const i = lessons.indexOf(lesson), next = lessons[i + 1], list = lesson.exercises
  const after = next ? { path: `/licao/${next.id}`, label: 'próxima lição' } : { path: '/pratica', label: 'ir para a prática' }
  return {
    name: `lição ${id.replace('-', '.')}`,
    where: `dia ${lesson.day} · ${lesson.title}`,
    noMouse: i >= 2,
    text: `# ${lesson.title}\n\n${lesson.prose.trim()}\n\n${next ? `=> /licao/${next.id} Próxima lição: ${next.title}\n` : ''}=> / Voltar ao curso`,
    activity: stage => new Exercises(stage, { list, after, start: Math.max(0, list.findIndex(e => !(e.id in progress.state.done))) }),
  }
}
