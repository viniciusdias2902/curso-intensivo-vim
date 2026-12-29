import { tr } from '../core/lang'
import { Link } from '@tanstack/react-router'
import { useTheme } from '../app/theme'
import { lessonDone, lessons } from '../content/course'
import { games } from '../content/practice'
import { resources } from '../content/resources'
import { progress } from '../core/progress'
import { Cover } from './Cover'
import { Icon } from './Icon'
import { Keyboard, learned } from './Keyboard'
import { CommandMap } from './Map'
import { Site, useFirst } from './Site'

/** Uma foto do editor em cada tema. scripts/images.mjs as refaz. */
const photos = import.meta.glob<string>(['../assets/exercicio/*.webp', '../assets/exercicio/en/*.webp'], { eager: true, query: '?url', import: 'default' })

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
            <h1>{tr('Poucas teclas, muitos comandos', 'A few keys, many commands')}</h1>
            <p>{tr(`Combine uma ação, um alcance e um alvo. São ${lessons.length} lições e ${exercises} exercícios em um editor de verdade, para fazer em sete dias ou no seu ritmo.`,
              `Combine an action, a scope and a target. ${lessons.length} lessons and ${exercises} exercises in a real editor, to do in seven days or at your own pace.`)}</p>
          </div>
          {started && next
            ? <Link className="go" to="/licao/$id" params={{ id: next.id }} ref={first}>{tr('Continuar na lição', 'Continue with lesson')} {next.id.replace('-', '.')}</Link>
            : <Link className="go" to={started ? '/' : '/licao/$id'} params={{ id: '1-1' }} ref={first}>{started ? tr('Rever o curso', 'Review the course') : tr('Começar o curso', 'Start the course')}</Link>}
        </header>
        <CommandMap />
      </section>

      <section className="browser">
        <img src={photos[`../assets/exercicio/${tr('', 'en/')}${useTheme().id}.webp`]} loading="lazy" alt={tr('Um exercício resolvido no editor, com a solução da pessoa ao lado da de referência.', 'A solved exercise in the editor, with the person\'s solution next to the reference one.')} />
        <div>
          <h2>{tr('O exercício é no editor, não em um vídeo', 'You practice in the editor, not in a video')}</h2>
          <p>{tr('Cada lição tem um texto curto e alguns exercícios. Ao terminar um, você vê a sua solução ao lado da de referência e o que mudaria para gastar menos teclas.', 'Each lesson has a short text and a few exercises. When you finish one, you see your solution next to the reference and what would change to use fewer keys.')}</p>
          <p>{tr('Não precisa instalar nada. O mouse funciona nas duas primeiras lições e depois é só teclado.', 'There is nothing to install. The mouse works in the first two lessons. After that it is keyboard only.')}</p>
          <Link className="more" to="/">{tr(`Ver as ${lessons.length} lições`, `See the ${lessons.length} lessons`)} <Icon name="arrow" /></Link>
        </div>
      </section>

      <section className="paperback">
        <Link to="/pdf" tabIndex={-1} aria-hidden="true"><div className="book book-cover"><Cover /></div></Link>
        <div>
          <h2>{tr('O curso também é um livro', 'The course is also a book')}</h2>
          <p>{tr('Um PDF gratuito com o texto das lições, exemplos com antes e depois, exercícios resolvidos e o cheatsheet no fim. Tem 61 páginas pequenas, boas de ler no celular ou no tablet.', 'A free PDF with the text of the lessons, examples with before and after, solved exercises and the cheatsheet at the end. It has 61 small pages, easy to read on a phone or tablet.')}</p>
          <p>{tr('Você escolhe entre 18 temas, em português ou em inglês.', 'Pick one of 18 themes, in English or Portuguese.')}</p>
          <Link className="go quiet" to="/pdf">{tr('Baixar o PDF', 'Download the PDF')}</Link>
        </div>
      </section>

      <section className="others">
        <div className="nvim">
          <h2>{tr('Dentro do seu Neovim', 'Inside your Neovim')}</h2>
          <p>{tr('As mesmas lições no terminal, com arquivos reais. A sua configuração não é alterada. Funciona no macOS, no Linux e no Windows, a partir do Neovim 0.10.', 'The same lessons in the terminal, with real files. Your configuration is not changed. It works on macOS, Linux and Windows, from Neovim 0.10 on.')}</p>
          <Link className="more" to="/neovim">{tr('Ver como instalar', 'See how to install')} <Icon name="arrow" /></Link>
        </div>
        <div className="practice">
          <h2>{tr('Só a prática', 'Just the practice')}</h2>
          <p>{tr(`Para quem já conhece os comandos: ${games.length} jogos contra o relógio, um desafio por dia, golfe e os exercícios do curso sem o texto das lições.`,
            `For those who already know the commands: ${games.length} games against the clock, a daily challenge, golf and the course exercises without the lesson text.`)}</p>
          <Link className="more" to="/pratica">{tr('Abrir a prática', 'Open the practice')} <Icon name="arrow" /></Link>
        </div>
      </section>

      <section className="why">
        <h2>{tr('Vale a pena aprender Vim na era da IA?', 'Is Vim worth learning in the age of AI?')}</h2>
        <p>{tr('Por produtividade, provavelmente não. O motivo honesto é achar divertido.', 'For productivity, probably not. The honest reason is that it is fun.')}</p>
        <Link className="more" to="/perguntas">{tr('Ler a resposta inteira', 'Read the full answer')} <Icon name="arrow" /></Link>
      </section>

      <section className="known">
        <header>
          <h2>{keys.done ? tr(`Você já aprendeu ${keys.done} de ${keys.all} teclas`, `You have learned ${keys.done} of ${keys.all} keys`) : tr('As teclas acendem conforme você aprende', 'The keys light up as you learn')}</h2>
          <p>{tr('Cada letra tem uma função no modo Normal. Escolha uma tecla para ler a dela. Para decorar, use o', 'Each letter has a function in Normal mode. Pick a key to read what it does. To memorize them, use the')} <Link to="/cheatsheet">cheatsheet</Link> {tr('ou', 'or')} <Link to="/cheatsheet/treino">{tr('treine com as fichas', 'train with the flashcards')}</Link>.</p>
        </header>
        <Keyboard />
      </section>

      <section className="soon">
        <h2>{tr('Mais material', 'More material')}</h2>
        <ul className="resources">
          {resources.map(r => (
            <li key={r.title}>
              {r.href ? <a href={r.href} target="_blank" rel="noreferrer">{r.title}</a> : <b>{r.title}</b>}
              <span>{r.about}</span>
              {!r.href && <em>{tr('em breve', 'coming soon')}</em>}
            </li>
          ))}
        </ul>
      </section>
    </main></Site>
  )
}
