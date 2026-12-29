import { SPACE } from '../core/lang'
import { menu } from '../app/leader'
import { useUi } from '../app/ui'

/** O menu que aparece ao apertar Espaço. */
export function WhichKey() {
  if (!useUi(s => s.leader)) return null
  return <div className="which" id="which">{menu.map(m => <span key={m.key}><kbd>{m.key === ' ' ? SPACE : m.key}</kbd> {m.label}</span>)}</div>
}
