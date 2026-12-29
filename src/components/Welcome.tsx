import { Link } from '@tanstack/react-router'
import { useTheme } from '../app/theme'
import { lessonDone, lessons } from '../content/course'
import { games } from '../content/practice'
import { resources } from '../content/resources'
import { progress } from '../core/progress'
import { Icon } from './Icon'
import { Keyboard, learned } from './Keyboard'
import { CommandMap } from './Map'
import { Site, useFirst } from './Site'

/** Uma foto do editor em cada tema. scripts/images.mjs as refaz. */
const photos = import.meta.glob<string>('../assets/exercicio/*.webp', { eager: true, query: '?url', import: 'default' })

/** A porta de entrada. Enter começa o curso. */
export function Welcome() {
  const first = useFirst<HTMLAnchorElement>()
  const { done } = progress.state
  const started = lessons.some(l => l.exercises.some(e => e.id in done)), next = lessons.find(l => !lessonDone(l))
  const exercises = lessons.reduce((n, l) => n + l.exercises.length, 0), keys = learned()
  return (
    <Site><main className="welcome">
      <section className="opening">
        <header>
          <div>
            <h1>Poucas teclas, muitos comandos</h1>
            <p>Combine uma ação, um alcance e um alvo. São {lessons.length} lições e {exercises} exercícios em um editor de verdade, para fazer em sete dias ou no seu ritmo.</p>
          </div>
          {started && next
            ? <Link className="go" to="/licao/$id" params={{ id: next.id }} ref={first}>Continuar na lição {next.id.replace('-', '.')}</Link>
            : <Link className="go" to={started ? '/' : '/licao/$id'} params={{ id: '1-1' }} ref={first}>{started ? 'Rever o curso' : 'Começar o curso'}</Link>}
        </header>
        <CommandMap />
      </section>

      <section className="browser">
        <img src={photos[`../assets/exercicio/${useTheme().id}.webp`]} loading="lazy" alt="Um exercício resolvido no editor, com a solução da pessoa ao lado da de referência." />
        <div>
          <h2>O exercício é no editor, não em um vídeo</h2>
          <p>Cada lição tem um texto curto e alguns exercícios. Ao terminar um, você vê a sua solução ao lado da de referência e o que mudaria para gastar menos teclas.</p>
          <p>Não precisa instalar nada. O mouse funciona nas duas primeiras lições e depois é só teclado.</p>
          <Link className="more" to="/">Ver as {lessons.length} lições <Icon name="arrow" /></Link>
        </div>
      </section>

      <section className="others">
        <div className="nvim">
          <h2>Dentro do seu Neovim</h2>
          <p>As mesmas lições no terminal, com arquivos reais. A sua configuração não é alterada. Funciona no macOS, no Linux e no Windows, a partir do Neovim 0.10.</p>
          <Link className="more" to="/neovim">Ver como instalar <Icon name="arrow" /></Link>
        </div>
        <div className="practice">
          <h2>Só a prática</h2>
          <p>Para quem já conhece os comandos: {games.length} jogos contra o relógio, um desafio por dia, golfe e os exercícios do curso sem o texto das lições.</p>
          <Link className="more" to="/pratica">Abrir a prática <Icon name="arrow" /></Link>
        </div>
      </section>

      <section className="why">
        <h2>Vale a pena aprender Vim na era da IA?</h2>
        <p>Por produtividade, provavelmente não. O motivo honesto é achar divertido.</p>
        <Link className="more" to="/perguntas">Ler a resposta inteira <Icon name="arrow" /></Link>
      </section>

      <section className="known">
        <header>
          <h2>{keys.done ? `Você já aprendeu ${keys.done} de ${keys.all} teclas` : 'As teclas acendem conforme você aprende'}</h2>
          <p>Cada letra tem uma função no modo Normal. Escolha uma tecla para ler a dela. Para decorar, use o <Link to="/cheatsheet">cheatsheet</Link> ou <Link to="/cheatsheet/treino">treine com as fichas</Link>.</p>
        </header>
        <Keyboard />
      </section>

      <section className="soon">
        <h2>Mais material</h2>
        <ul className="resources">
          {resources.map(r => (
            <li key={r.title}>
              {r.to ? <Link to={r.to}>{r.title}</Link> : r.href ? <a href={r.href} target="_blank" rel="noreferrer">{r.title}</a> : <b>{r.title}</b>}
              <span>{r.about}</span>
              {!r.to && !r.href && <em>em breve</em>}
            </li>
          ))}
        </ul>
      </section>
    </main></Site>
  )
}
