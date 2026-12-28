import { Link } from '@tanstack/react-router'
import { days, lessonDone, lessons } from '../content/course'
import { progress } from '../core/progress'
import type { Exercise } from '../core/types'
import { Icon } from './Icon'
import { Site, useFirst } from './Site'

/** "3 de 5", ou o sinal de feito. */
export function Tally({ list }: { list: Exercise[] }) {
  const n = list.filter(e => e.id in progress.state.done).length
  return n === list.length ? <span className="tally done"><Icon name="check" />feito</span> : <span className="tally">{n} de {list.length}</span>
}

const capital = (s: string) => s[0].toUpperCase() + s.slice(1)
export const dayName = (i: number) => capital(days[i])

/** As lições, dia por dia. */
export function Course() {
  const first = useFirst<HTMLAnchorElement>()
  const all = lessons.flatMap(l => l.exercises), done = all.filter(e => e.id in progress.state.done).length
  const next = lessons.find(l => !lessonDone(l))
  return (
    <Site title="Curso">
      <main className="page course">
        <header>
          <div>
            <h1>Curso</h1>
            <p>{next
              ? done ? `${done} de ${all.length} exercícios feitos. A próxima é a lição ${next.id.replace('-', '.')}, ${next.title}.` : 'Sete dias de uns 40 minutos. A divisão é uma sugestão: siga no seu ritmo e na ordem que quiser.'
              : 'Você terminou o curso. A prática não tem fim: há jogos, um desafio por dia e golfe.'}</p>
          </div>
          {next
            ? <Link className="go" to="/licao/$id" params={{ id: next.id }} ref={first}>{done ? 'Continuar' : 'Começar'}</Link>
            : <Link className="go" to="/pratica" ref={first}>Ir para a prática</Link>}
        </header>
        <progress max={all.length} value={done} aria-label="Exercícios feitos" />
        <ol className="days">
          {days.map((_, i) => (
            <li key={i}>
              <h2><span>Dia {i + 1}</span>{dayName(i)}</h2>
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
        <p className="after">Já fez o curso? <Link to="/pratica/dias">Refaça os exercícios de um dia</Link>, sem o texto das lições.</p>
      </main>
    </Site>
  )
}
