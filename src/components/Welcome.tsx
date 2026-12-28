import { Link } from '@tanstack/react-router'
import { useLayoutEffect, useRef } from 'react'
import { lessonDone, lessons } from '../content/course'
import { games } from '../content/practice'
import questions from '../content/perguntas.md?raw'
import { resources } from '../content/resources'
import { progress } from '../core/progress'
import { Prose } from './Prose'
import { Site } from './Site'

/** A porta de entrada: uma página comum, fora do editor, em que o mouse sempre funciona. */
export function Welcome() {
  const first = useRef<HTMLAnchorElement>(null)
  // Enter começa o curso. O React ignora autoFocus em links.
  useLayoutEffect(() => first.current?.focus({ preventScroll: true }), [])
  const { done } = progress.state
  const started = lessons.some(l => l.exercises.some(e => e.id in done))
  const next = started ? lessons.find(l => !lessonDone(l)) : undefined
  const exercises = lessons.reduce((n, l) => n + l.exercises.length, 0)
  return (
    <Site><div className="welcome">
      <header>
        <h1>Curso intensivo de Vim</h1>
        <p>Aprenda a editar código no Vim praticando, do primeiro <kbd>i</kbd> até trabalhar em projetos com muitos arquivos. São {lessons.length} lições e {exercises} exercícios, para fazer em sete dias ou no seu ritmo.</p>
      </header>

      <main>
        <h2>Por onde começar</h2>
        <p>Há duas formas de fazer o curso, com as mesmas lições e exercícios. Se estiver em dúvida, comece pelo navegador. A prática é separada e pode ser aberta direto.</p>
        <div className="ways">
          <section className="way">
            <h3>Curso no navegador</h3>
            <p>O editor já está nesta página. É só abrir e começar.</p>
            <ul>
              <li>Não precisa instalar nem configurar nada.</li>
              <li>O mouse funciona nas duas primeiras lições. Depois é só teclado.</li>
              <li>O progresso fica guardado neste navegador.</li>
            </ul>
            <Link className="go" to="/" ref={first}>{started ? 'Continuar o curso' : 'Começar o curso'}</Link>
            <footer><b>NAVEGADOR</b>{next ? `próxima: lição ${next.id.replace('-', '.')}` : 'nada para instalar'}</footer>
          </section>
          <section className="way nvim">
            <h3>Curso no Neovim</h3>
            <p>O curso roda dentro do editor, no seu terminal.</p>
            <ul>
              <li>Precisa do Neovim 0.10 ou mais novo. O tutorial mostra como instalar.</li>
              <li>Usa arquivos reais. A sua configuração do Neovim não é alterada.</li>
              <li>Dá para abrir só os exercícios ou usar a configuração sem o curso.</li>
            </ul>
            <Link className="go" to="/neovim">Ver como instalar</Link>
            <footer><b>NEOVIM</b>macOS, Linux e Windows</footer>
          </section>
          <section className="way practice">
            <h3>Só a prática</h3>
            <p>Para quem já conhece os comandos e quer ganhar velocidade.</p>
            <ul>
              <li>{games.length} jogos contra o relógio, em partidas curtas.</li>
              <li>Um desafio por dia, o mesmo para todos.</li>
              <li>Os exercícios do curso, dia por dia, sem o texto das lições.</li>
              <li>Golfe, Maré, revisão e um editor livre.</li>
            </ul>
            <Link className="go" to="/pratica">Abrir a prática</Link>
            <footer><b>PRÁTICA</b>jogos, desafio do dia e golfe</footer>
          </section>
        </div>

        <h2>Recursos</h2>
        <ul className="resources">
          <li><Link to="/cheatsheet">Cheatsheet</Link><span>Todos os comandos em uma página, com filtro.</span></li>
          {resources.map(r => (
            <li key={r.title}>
              {r.href ? <a href={r.href} target="_blank" rel="noreferrer">{r.title}</a> : <span className="name">{r.title}</span>}
              <span>{r.about}</span>
              {!r.href && <em>em breve</em>}
            </li>
          ))}
        </ul>

        <h2>Perguntas</h2>
        <div className="questions"><Prose>{questions}</Prose></div>

        {/* O til que o Vim mostra depois do fim do arquivo. */}
        <details className="secret">
          <summary aria-label="Depois do fim">~</summary>
          <p>No entanto, se você for um completo psicopata, ou apenas gostar de religiões pesadas, pode <a href="https://www.gnu.org/software/emacs/" target="_blank" rel="noreferrer">tentar a sorte aqui</a>.</p>
        </details>
      </main>
    </div></Site>
  )
}
