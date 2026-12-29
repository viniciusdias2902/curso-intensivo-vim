import { useUi } from '../app/ui'
import { ThemeButton } from './ThemeButton'

export function Tabline() {
  const where = useUi(s => s.where), dots = useUi(s => s.panel?.dots), mouse = useUi(s => s.mouse)
  return (
    <header className="tabline">
      <span className="brand">Curso intensivo de Vim</span>
      <span id="where">{where}</span>
      <span id="dots">{dots?.map((d, i) => <i key={i} className={`${d.now ? 'now' : ''} ${d.ok ? 'ok' : ''}`} />)}</span>
      <span id="mouse">{mouse ? '' : 'sem mouse'}</span>
      <ThemeButton />
    </header>
  )
}
