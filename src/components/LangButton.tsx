import { other, setLang, tr } from '../core/lang'

/** Mostra o outro idioma e troca para ele. Não tira o foco do editor. */
export const LangButton = () => (
  <button className="lang" lang={tr('en', 'pt-BR')} onMouseDown={e => e.preventDefault()} onClick={() => setLang(other)}
    aria-label={tr('Read in English', 'Ler em português')} title={tr('Read in English', 'Ler em português')}>{other.toUpperCase()}</button>
)
