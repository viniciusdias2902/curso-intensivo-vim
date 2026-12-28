import { Link } from '@tanstack/react-router'
import { days, exercisesOfDay, lessonById, lessonDone } from '../content/course'
import { games, golf, ROUNDS } from '../content/practice'
import { dayKey, streak } from '../core/days'
import { plural, secs } from '../core/format'
import { par } from '../core/keys'
import { progress } from '../core/progress'
import type { Game } from '../core/types'
import { dayName, Tally } from './Course'
import { Icon } from './Icon'
import { Site, useFirst } from './Site'
import { Text } from './Text'

/** O jogo que mais vale a pena agora: um ainda não jogado; senão, o de ritmo mais lento.
 *  Só entram os que a pessoa já tem como jogar. */
function suggestion(): Game {
  const { recent } = progress.state, pace = (g: Game) => recent[g.id]?.at(-1) ?? Infinity
  const ready = games.filter(g => lessonDone(lessonById(g.lesson)!))
  return [...(ready.length ? ready : games.slice(0, 1))].sort((a, b) => pace(b) - pace(a) || 0)[0]
}

const number = (id: string) => id.replace('-', '.')

/** Os jogos e o que mais há para treinar fora das lições. */
export function Practice() {
  const first = useFirst<HTMLAnchorElement>()
  const { best, best60, daily, tide, done } = progress.state, today = dayKey(), days = streak(daily), pick = suggestion()
  const played = today in daily
  const record = (g: Game) => [best[g.id] && `${secs(best[g.id] / ROUNDS)} s por rodada`, best60[g.id] && `${best60[g.id]} em 60 s`].filter(Boolean).join(' e ')
  const holes = golf.filter(e => e.id in done), under = holes.filter(e => done[e.id] <= par(e.sol)).length
  return (
    <Site title="Prática">
      <main className="page practice-page">
        <header>
          <div>
            <h1>Prática</h1>
            <p>Partidas curtas para manter e aumentar a velocidade. Nada aqui depende de ter feito o curso. Se um jogo pedir um comando novo, há um link para a lição que o ensina.</p>
          </div>
        </header>

        <section className="today card">
          <div>
            <h2>Desafio do dia</h2>
            <p>{played ? `Feito em ${secs(daily[today])} s. Dá para jogar de novo e baixar o tempo.` : 'Dez rodadas tiradas dos vários jogos, as mesmas para todos.'} {days ? `Você completou ${plural(days, 'dia seguido', 'dias seguidos')}.` : 'O desafio muda à meia-noite.'}</p>
          </div>
          <Link className={played ? 'go quiet' : 'go'} to="/pratica/dia" ref={played ? undefined : first} data-back>{played ? 'Jogar de novo' : 'Jogar o desafio'}</Link>
          <div>
            <h2>Sugestão: {pick.title}</h2>
            <p>{record(pick) ? `Seu recorde: ${record(pick)}. É o jogo em que você está mais devagar.` : 'Um jogo que você ainda não jogou e já tem como jogar.'}</p>
          </div>
          <Link className={played ? 'go' : 'go quiet'} to="/pratica/$id" params={{ id: pick.id }} ref={played ? first : undefined}>Jogar {pick.title}</Link>
        </section>

        <h2>Jogos contra o relógio</h2>
        <ul className="games">
          {games.map(g => (
            <li key={g.id}>
              <h3>{g.title}</h3>
              <p><Text>{g.about}</Text></p>
              <p className="record">{record(g) ? `Recorde: ${record(g)}` : <>Usa o que ensina a <Link to="/licao/$id" params={{ id: g.lesson }}>lição {number(g.lesson)}</Link></>}</p>
              <div>
                <Link className="key" to="/pratica/$id" params={{ id: g.id }} data-back aria-label={`${g.title}: dez rodadas`}>Dez rodadas</Link>
                <Link className="key" to="/pratica/$id/minuto" params={{ id: g.id }} data-back aria-label={`${g.title}: 60 segundos`}>60 segundos</Link>
              </div>
            </li>
          ))}
        </ul>

        <h2>Sem relógio</h2>
        <ul className="list">
          <li><Link to="/pratica/dias" data-back>Exercícios por dia</Link><span>Os exercícios do curso em sequência, sem o texto das lições.</span></li>
          <li><Link to="/pratica/revisao" data-back>Revisão</Link><span>Oito exercícios que você já fez, para refazer com menos teclas.</span></li>
          <li><Link to="/pratica/golfe" data-back>Golfe</Link><span>{holes.length ? `${holes.length} de ${golf.length} feitos, ${under} na referência.` : 'O mesmo resultado, gastando poucas teclas.'}</span></li>
          <li><Link to="/pratica/mare" data-back>Maré</Link><span>{tide ? `Recorde: ${plural(tide, 'linha', 'linhas')}.` : 'Apague as linhas de lixo antes que se acumulem.'}</span></li>
          <li><Link to="/livre" data-back>Editor livre</Link><span>Um projeto inteiro para mexer. O que você salvar fica guardado.</span></li>
          <li><Link to="/cheatsheet/treino">Fichas</Link><span>Veja um comando e tente lembrar o que ele faz.</span></li>
        </ul>
      </main>
    </Site>
  )
}

/** Escolher um dia para refazer só os exercícios. */
export function Drills() {
  const first = useFirst<HTMLAnchorElement>()
  return (
    <Site title="Exercícios por dia">
      <main className="page drills">
        <header>
          <div>
            <h1>Exercícios por dia</h1>
            <p>Todos os exercícios de um dia em sequência, sem o texto das lições. Serve para relembrar os comandos. Durante o exercício, <kbd>Espaço n</kbd> pula, <kbd>Espaço d</kbd> mostra a dica e <kbd>Espaço p</kbd> sai.</p>
          </div>
        </header>
        <ol className="list">
          {days.map((_, i) => (
            <li key={i}><Link to="/pratica/dias/$id" params={{ id: String(i + 1) }} ref={i ? undefined : first} data-back>Dia {i + 1}</Link><span>{dayName(i)}</span><Tally list={exercisesOfDay(i + 1)} /></li>
          ))}
        </ol>
        <p className="after"><Link className="more" to="/pratica"><Icon name="back" /> Voltar à prática</Link></p>
      </main>
    </Site>
  )
}
