import { themes, useTheme, type Theme } from '../app/theme'
import { days, lessons } from '../content/course'
import { Cover } from './Cover'
import { Site, useFirst } from './Site'

/** Os PDFs ficam fora do repositório: npm run livro os gera em public/livro. */
const fileOf = (t: Theme) => `livro/handbook-de-vim-${t.id}.pdf`

export function Handbook() {
  const first = useFirst<HTMLAnchorElement>(), now = useTheme()
  const list = (mode: string) => (
    <ul>{themes.filter(t => t.mode === mode).map(t => (
      <li key={t.id}><a href={fileOf(t)} download aria-label={`Baixar em ${t.name}`}>
        <span>{t.name}</span>
        <i aria-hidden="true" style={{ background: t.colors[0] }}>{t.colors.slice(1).map((c, i) => <b key={i} style={{ background: c }} />)}</i>
      </a></li>
    ))}</ul>
  )
  return (
    <Site title="Handbook"><main className="page handbook">
      <div className="book book-cover" aria-hidden="true"><Cover /></div>
      <div>
        <h1>Handbook de Vim</h1>
        <p>O curso em um livro curto, em PDF, para ler longe do computador ou deixar aberto ao lado do editor. Traz o texto das {lessons.length} lições em {days.length} partes, exemplos com antes e depois, exercícios resolvidos e o cheatsheet no fim.</p>
        <a className="go" href={fileOf(now)} download ref={first}>Baixar em {now.name}</a>
        <h2>Em outro tema</h2>
        <p>Para imprimir, prefira um tema claro. As páginas são A5.</p>
        <h3>Claros</h3>{list('light')}
        <h3>Escuros</h3>{list('dark')}
      </div>
    </main></Site>
  )
}
