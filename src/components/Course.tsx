import { tr } from '../core/lang'
import { Link } from '@tanstack/react-router'
import { days, lessonDone, lessons } from '../content/course'
import { progress } from '../core/progress'
import type { Exercise } from '../core/types'
import { Icon } from './Icon'
import { Site, useFirst } from './Site'

/** "3 de 5", ou o sinal de feito. */
export function Tally({ list }: { list: Exercise[] }) {
  const n = list.filter(e => e.id in progress.state.done).length
  return n === list.length ? <span className="tally done"><Icon name="check" />{tr('feito', 'done')}</span> : <span className="tally">{n} {tr('de', 'of')} {list.length}</span>
}

const capital = (s: string) => s[0].toUpperCase() + s.slice(1)
export const dayName = (i: number) => capital(days[i])

/** As lições, dia por dia. */
export function Course() {
  const first = useFirst<HTMLAnchorElement>()
  const all = lessons.flatMap(l => l.exercises), done = all.filter(e => e.id in progress.state.done).length
  const next = lessons.find(l => !lessonDone(l))
  return (
    <Site title={tr('Curso', 'Course')}>
      <main className="page course">
        <header>
          <div>
            <h1>{tr('Curso', 'Course')}</h1>
            <p>{next
              ? done ? tr(`${done} de ${all.length} exercícios feitos. A próxima é a lição ${next.id.replace('-', '.')}, ${next.title}.`, `${done} of ${all.length} exercises done. Next is lesson ${next.id.replace('-', '.')}, ${next.title}.`)
                : tr('Sete dias de uns 40 minutos. A divisão é uma sugestão: siga no seu ritmo e na ordem que quiser.', 'Seven days of about 40 minutes. The split is a suggestion: go at your own pace and in any order you like.')
              : tr('Você terminou o curso. A prática não tem fim: há jogos, um desafio por dia e golfe.', 'You finished the course. Practice has no end: there are games, a daily challenge and golf.')}</p>
          </div>
          {next
            ? <Link className="go" to="/licao/$id" params={{ id: next.id }} ref={first}>{done ? tr('Continuar', 'Continue') : tr('Começar', 'Start')}</Link>
            : <Link className="go" to="/pratica" ref={first}>{tr('Ir para a prática', 'Go to the practice')}</Link>}
        </header>
        <progress max={all.length} value={done} aria-label={tr('Exercícios feitos', 'Exercises done')} />
        <ol className="days">
          {days.map((_, i) => (
            <li key={i}>
              <h2><span>{tr('Dia', 'Day')} {i + 1}</span>{dayName(i)}</h2>
              <ul>
                {lessons.filter(l => l.day === i + 1).map(l => (
                  <li key={l.id}>
                    <Link className={l === next ? 'key lesson next' : 'key lesson'} to="/licao/$id" params={{ id: l.id }}>
                      <span className="number">{l.id.replace('-', '.')}</span><b>{l.title}</b><Tally list={l.exercises} />
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <p className="after">{tr('Prefere ler em um livro?', 'Would you rather read a book?')} <Link to="/pdf">{tr('Baixe o curso em PDF', 'Download the course as a PDF')}</Link>.</p>
        <p className="after">{tr('Já fez o curso?', 'Already done the course?')} <Link to="/pratica/dias">{tr('Refaça os exercícios de um dia', 'Redo the exercises of one day')}</Link>{tr(', sem o texto das lições.', ', without the lesson text.')}</p>
      </main>
    </Site>
  )
}
