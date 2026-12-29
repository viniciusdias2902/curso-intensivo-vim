import { tr } from '../core/lang'
import '../styles/book.css'

/** A capa do livro. Também aparece na página de download, com as cores do tema atual. */
export const Cover = () => (
  <section className="cover">
    <p>{tr('Sete partes curtas e um cheatsheet', 'Seven short parts and a cheatsheet')}</p>
    <h1>{tr(['Curso', 'intensivo', 'de Vim'], ['Vim', 'Crash', 'Course']).map(w => <span key={w}>{w} </span>)}</h1>
    <div className="keys-drawing" aria-hidden="true">
      <svg viewBox="0 0 400 120"><path d="M66 32C110 32 120 88 200 88S290 32 334 32" /></svg>
      <span><kbd>c</kbd>{tr('trocar', 'change')}</span><span><kbd>i</kbd>{tr('dentro da', 'inside the')}</span><span><kbd>w</kbd>{tr('palavra', 'word')}</span>
    </div>
    <p className="author">Vinícius Dias</p>
    <footer><b>NORMAL</b><span>{tr('curso.md', 'course.md')}</span><span>1:1</span></footer>
  </section>
)
