import text from '../content/perguntas.md?raw'
import { Prose } from './Prose'
import { Site } from './Site'

export const Questions = () => (
  <Site title="Perguntas">
    <main className="article questions">
      <h1>Perguntas</h1>
      <Prose>{text}</Prose>
      {/* O til que o Vim mostra depois do fim do arquivo. */}
      <details className="secret">
        <summary aria-label="Depois do fim">~</summary>
        <p>No entanto, se você for um completo psicopata, ou apenas gostar de religiões pesadas, pode <a href="https://www.gnu.org/software/emacs/" target="_blank" rel="noreferrer">tentar a sorte aqui</a>.</p>
      </details>
    </main>
  </Site>
)
