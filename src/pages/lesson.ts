import { tr } from '../core/lang'
import { Exercises } from '../activities/exercises'
import type { Page } from '../app/page'
import { lessonById, lessons } from '../content/course'
import { progress } from '../core/progress'

export function lessonPage(id: string): Page | null {
  const lesson = lessonById(id)
  if (!lesson) return null
  const i = lessons.indexOf(lesson), next = lessons[i + 1], list = lesson.exercises
  const after = next ? { path: `/licao/${next.id}`, label: tr('próxima lição', 'next lesson') } : { path: '/pratica', label: tr('ir para a prática', 'go to the practice') }
  return {
    name: `${tr('lição', 'lesson')} ${id.replace('-', '.')}`,
    where: `${tr('dia', 'day')} ${lesson.day} · ${lesson.title}`,
    noMouse: i >= 2,
    text: `# ${lesson.title}\n\n${lesson.prose.trim()}\n\n${next ? `=> /licao/${next.id} ${tr('Próxima lição', 'Next lesson')}: ${next.title}\n` : ''}=> / ${tr('Voltar ao curso', 'Back to the course')}`,
    activity: stage => new Exercises(stage, { list, after, start: Math.max(0, list.findIndex(e => !(e.id in progress.state.done))) }),
  }
}
