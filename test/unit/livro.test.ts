import { expect, test } from 'vitest'
import { groups } from '../../src/content/comandos'
import { lessons } from '../../src/content/course'
import { bookBlocks, bookCuts, bookEdits, bookExamples, bookText } from '../../src/content/livro'

test('o livro não fala da tela do curso', () => {
  for (const l of lessons) {
    const text = bookText(l.id, l.prose)
    expect(text.match(/.*(neste site|este site|esta lição|próxima lição|neste editor|este texto é|página de prática|this site|this lesson|next lesson|this editor|this text is|practice page|on the right\. Click|day \d|à direita\. Clique| dia\b(?=[.,]? O |$)).*/gi), l.id).toBeNull()
  }
})

test('os trechos e exemplos do livro existem', () => {
  const ids = lessons.map(l => l.id)
  for (const id of [bookEdits, bookCuts, bookExamples].flatMap(Object.keys)) expect(ids).toContain(id)
  const commands = groups.flatMap(g => g.commands.filter(c => c.text).map(c => `${g.id} ${c.key}`))
  for (const [id] of Object.values(bookExamples).flat()) expect(commands).toContain(id)
  for (const l of lessons) expect(bookBlocks(l.id, l.prose).flatMap(b => b.examples)).toHaveLength(bookExamples[l.id]?.length ?? 0)
})
