import { themes, useTheme, type Theme } from '../app/theme'
import { days, lessons } from '../content/course'
import { lang, other, TITLE, tr, type Lang } from '../core/lang'
import { Cover } from './Cover'
import { Site, useFirst } from './Site'

/** Os PDFs ficam fora do repositório: npm run livro os gera em public/livro. */
const names = { pt: 'curso-intensivo-de-vim', en: 'vim-crash-course' }
const fileOf = (t: Theme, l: Lang = lang) => `livro/${names[l]}-${t.id}.pdf`

/** O curso em PDF, em cada tema e nos dois idiomas. */
export function Download() {
  const first = useFirst<HTMLAnchorElement>(), now = useTheme()
  const list = (mode: string) => (
    <ul>{themes.filter(t => t.mode === mode).map(t => (
      <li key={t.id}><a href={fileOf(t)} download aria-label={`${tr('Baixar em', 'Download in')} ${t.name}`}>
        <span>{t.name}</span>
        <i aria-hidden="true" style={{ background: t.colors[0] }}>{t.colors.slice(1).map((c, i) => <b key={i} style={{ background: c }} />)}</i>
      </a></li>
    ))}</ul>
  )
  return (
    <Site title="PDF"><main className="page download">
      <div className="book book-cover" aria-hidden="true"><Cover /></div>
      <div>
        <h1>{TITLE}</h1>
        <p>{tr(`O curso em um livro curto, em PDF, para ler longe do computador ou deixar aberto ao lado do editor. Traz o texto das ${lessons.length} lições em ${days.length} partes, exemplos com antes e depois, exercícios resolvidos e o cheatsheet no fim.`,
          `The course as a short book, in PDF, to read away from the computer or keep open next to the editor. It has the text of the ${lessons.length} lessons in ${days.length} parts, examples with before and after, solved exercises and the cheatsheet at the end.`)}</p>
        <div className="formats">
          <a className="go" href={fileOf(now)} download ref={first}>{tr('Baixar em', 'Download in')} {now.name}</a>
          <a className="go quiet" href={fileOf(now, other)} download lang={tr('en', 'pt-BR')}>{tr('Download in English', 'Baixar em português')}</a>
        </div>
        <h2>{tr('Em outro tema', 'In another theme')}</h2>
        <p>{tr('Para imprimir, prefira um tema claro. As páginas são A5.', 'To print it, choose a light theme. The pages are A5.')}</p>
        <h3>{tr('Claros', 'Light')}</h3>{list('light')}
        <h3>{tr('Escuros', 'Dark')}</h3>{list('dark')}
      </div>
    </main></Site>
  )
}
