import { tr } from '../core/lang'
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
  const record = (g: Game) => [best[g.id] && `${secs(best[g.id] / ROUNDS)} s ${tr('por rodada', 'per round')}`, best60[g.id] && `${best60[g.id]} ${tr('em', 'in')} 60 s`].filter(Boolean).join(tr(' e ', ' and '))
  const holes = golf.filter(e => e.id in done), under = holes.filter(e => done[e.id] <= par(e.sol)).length
  return (
    <Site title={tr('Prática', 'Practice')}>
      <main className="page practice-page">
        <header>
          <div>
            <h1>{tr('Prática', 'Practice')}</h1>
            <p>{tr('Partidas curtas para manter e aumentar a velocidade. Nada aqui depende de ter feito o curso. Se um jogo pedir um comando novo, há um link para a lição que o ensina.', 'Short games to keep and improve your speed. Nothing here requires having done the course. If a game asks for a new command, there is a link to the lesson that teaches it.')}</p>
          </div>
        </header>

        <section className="today card">
          <div>
            <h2>{tr('Desafio do dia', 'Daily challenge')}</h2>
            <p>{played ? tr(`Feito em ${secs(daily[today])} s. Dá para jogar de novo e baixar o tempo.`, `Done in ${secs(daily[today])} s. You can play again to lower your time.`) : tr('Dez rodadas tiradas dos vários jogos, as mesmas para todos.', 'Ten rounds taken from the different games, the same for everyone.')} {days ? tr(`Você completou ${plural(days, 'dia seguido', 'dias seguidos')}.`, `You have completed ${plural(days, 'day', 'days')} in a row.`) : tr('O desafio muda à meia-noite.', 'The challenge changes at midnight.')}</p>
          </div>
          <Link className={played ? 'go quiet' : 'go'} to="/pratica/dia" ref={played ? undefined : first} data-back>{played ? tr('Jogar de novo', 'Play again') : tr('Jogar o desafio', 'Play the challenge')}</Link>
          <div>
            <h2>{tr('Sugestão', 'Suggestion')}: {pick.title}</h2>
            <p>{record(pick) ? tr(`Seu recorde: ${record(pick)}. É o jogo em que você está mais devagar.`, `Your record: ${record(pick)}. This is the game you are slowest at.`) : tr('Um jogo que você ainda não jogou e já tem como jogar.', 'A game you have not played yet and are ready for.')}</p>
          </div>
          <Link className={played ? 'go' : 'go quiet'} to="/pratica/$id" params={{ id: pick.id }} ref={played ? first : undefined}>{tr('Jogar', 'Play')} {pick.title}</Link>
        </section>

        <h2>{tr('Jogos contra o relógio', 'Games against the clock')}</h2>
        <ul className="games">
          {games.map(g => (
            <li key={g.id}>
              <h3>{g.title}</h3>
              <p><Text>{g.about}</Text></p>
              <p className="record">{record(g) ? `${tr('Recorde', 'Record')}: ${record(g)}` : <>{tr('Usa o que ensina a', 'Uses what is taught in')} <Link to="/licao/$id" params={{ id: g.lesson }}>{tr('lição', 'lesson')} {number(g.lesson)}</Link></>}</p>
              <div>
                <Link className="key" to="/pratica/$id" params={{ id: g.id }} data-back aria-label={`${g.title}: ${tr('dez rodadas', 'ten rounds')}`}>{tr('Dez rodadas', 'Ten rounds')}</Link>
                <Link className="key" to="/pratica/$id/minuto" params={{ id: g.id }} data-back aria-label={`${g.title}: ${tr('60 segundos', '60 seconds')}`}>{tr('60 segundos', '60 seconds')}</Link>
              </div>
            </li>
          ))}
        </ul>

        <h2>{tr('Sem relógio', 'No clock')}</h2>
        <ul className="list">
          <li><Link to="/pratica/dias" data-back>{tr('Exercícios por dia', 'Exercises by day')}</Link><span>{tr('Os exercícios do curso em sequência, sem o texto das lições.', 'The course exercises in sequence, without the lesson text.')}</span></li>
          <li><Link to="/pratica/revisao" data-back>{tr('Revisão', 'Review')}</Link><span>{tr('Oito exercícios que você já fez, para refazer com menos teclas.', 'Eight exercises you have already done, to redo with fewer keys.')}</span></li>
          <li><Link to="/pratica/golfe" data-back>{tr('Golfe', 'Golf')}</Link><span>{holes.length ? tr(`${holes.length} de ${golf.length} feitos, ${under} na referência.`, `${holes.length} of ${golf.length} done, ${under} at the reference.`) : tr('O mesmo resultado, gastando poucas teclas.', 'The same result, using few keys.')}</span></li>
          <li><Link to="/pratica/mare" data-back>{tr('Maré', 'Tide')}</Link><span>{tide ? `${tr('Recorde', 'Record')}: ${plural(tide, tr('linha', 'line'), tr('linhas', 'lines'))}.` : tr('Apague as linhas de lixo antes que se acumulem.', 'Delete the junk lines before they pile up.')}</span></li>
          <li><Link to="/livre" data-back>{tr('Editor livre', 'Free editor')}</Link><span>{tr('Um projeto inteiro para mexer. O que você salvar fica guardado.', 'A whole project to play with. What you save is kept.')}</span></li>
          <li><Link to="/cheatsheet/treino">{tr('Fichas', 'Flashcards')}</Link><span>{tr('Veja um comando e tente lembrar o que ele faz.', 'See a command and try to remember what it does.')}</span></li>
        </ul>
      </main>
    </Site>
  )
}

/** Escolher um dia para refazer só os exercícios. */
export function Drills() {
  const first = useFirst<HTMLAnchorElement>()
  return (
    <Site title={tr('Exercícios por dia', 'Exercises by day')}>
      <main className="page drills">
        <header>
          <div>
            <h1>{tr('Exercícios por dia', 'Exercises by day')}</h1>
            <p><Text>{tr('Todos os exercícios de um dia em sequência, sem o texto das lições. Serve para relembrar os comandos. Durante o exercício, `Espaço n` pula, `Espaço d` mostra a dica e `Espaço p` sai.', 'All the exercises of one day in sequence, without the lesson text. Good for refreshing the commands. During the exercise, `Space n` skips, `Space d` shows the hint and `Space p` leaves.')}</Text></p>
          </div>
        </header>
        <ol className="list">
          {days.map((_, i) => (
            <li key={i}><Link to="/pratica/dias/$id" params={{ id: String(i + 1) }} ref={i ? undefined : first} data-back>{tr('Dia', 'Day')} {i + 1}</Link><span>{dayName(i)}</span><Tally list={exercisesOfDay(i + 1)} /></li>
          ))}
        </ol>
        <p className="after"><Link className="more" to="/pratica"><Icon name="back" /> {tr('Voltar à prática', 'Back to the practice')}</Link></p>
      </main>
    </Site>
  )
}
