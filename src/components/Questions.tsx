import { tr } from '../core/lang'
import { questions as text } from '../content/texts'
import { Prose } from './Prose'
import { Site } from './Site'

export const Questions = () => (
  <Site title={tr('Perguntas', 'Questions')}>
    <main className="article questions">
      <h1>{tr('Perguntas', 'Questions')}</h1>
      <Prose>{text}</Prose>
      {/* O til que o Vim mostra depois do fim do arquivo. */}
      <details className="secret">
        <summary aria-label={tr('Depois do fim', 'After the end')}>~</summary>
        <p>{tr('No entanto, se você for um completo psicopata, ou apenas gostar de religiões pesadas, pode', 'However, if you are a complete psychopath, or just enjoy heavy religions, you can')} <a href="https://www.gnu.org/software/emacs/" target="_blank" rel="noreferrer">{tr('tentar a sorte aqui', 'try your luck here')}</a>.</p>
      </details>
    </main>
  </Site>
)
