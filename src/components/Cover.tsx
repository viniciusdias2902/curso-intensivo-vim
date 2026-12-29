import '../styles/book.css'

/** A capa do handbook. Também aparece na página de download, com as cores do tema atual. */
export const Cover = () => (
  <section className="cover">
    <p>Curso intensivo de Vim</p>
    <h1>Handbook<br />de Vim</h1>
    <div className="keys-drawing" aria-hidden="true">
      <svg viewBox="0 0 400 120"><path d="M66 32C110 32 120 88 200 88S290 32 334 32" /></svg>
      <span><kbd>c</kbd>trocar</span><span><kbd>i</kbd>dentro da</span><span><kbd>w</kbd>palavra</span>
    </div>
    <p className="author">Vinícius Dias</p>
    <footer><b>NORMAL</b><span>handbook.md</span><span>1:1</span></footer>
  </section>
)
