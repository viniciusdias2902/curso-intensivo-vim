/** Os motions do Vim nas páginas comuns. O mouse e os atalhos do navegador continuam valendo.
 *  j e k vão ao item mais próximo que está à vista. Sem um, rolam a página, então servem para ler e para escolher. */

const ITEMS = 'a[href], button:not(:disabled), select, summary'
const STEP = 90

interface Box { left: number; right: number; top: number; bottom: number }
type Region = 'nav' | 'aside' | 'page'
export interface Pages { search(): void; help(): void; found(ok: boolean): void }

const site = () => document.querySelector<HTMLElement>('.site')!
const nav = () => site().querySelector<HTMLElement>(':scope > nav')!
const region = (e: Element): Region => nav().contains(e) ? 'nav' : e.closest('aside') ? 'aside' : 'page'
/** Onde a página começa a aparecer, abaixo da barra fixa. */
const ceiling = () => nav().getBoundingClientRect().bottom
const inView = (b: Box) => b.bottom > ceiling() && b.top < innerHeight
const items = () => [...site().querySelectorAll<HTMLElement>(ITEMS)].filter(e => e.checkVisibility()).map(e => ({ e, box: e.getBoundingClientRect(), where: region(e) }))
/** A distância entre dois intervalos, ou zero se eles se cruzam. */
const gap = (a: number, b: number, c: number, d: number) => Math.max(0, c - b, a - d)

function focused() {
  const e = document.activeElement as HTMLElement | null
  return e && e !== document.body && site().contains(e) ? e : null
}
/** Depois de G, k parte do fim da tela. No resto do tempo, sem foco, vale o começo dela. */
let ended = false
const leave = () => { ended = false; focused()?.blur(); getSelection()?.removeAllRanges() }
function go(e: HTMLElement) {
  getSelection()?.removeAllRanges()
  e.focus({ preventScroll: true })
  if (region(e) !== 'nav') e.scrollIntoView({ block: 'nearest' })
}

/** De onde sai o movimento: o item com foco, o trecho achado na busca ou a beira da tela. */
function origin(down: boolean): { box: Box; where: Region } {
  const e = focused()
  if (e) {
    const box = e.getBoundingClientRect(), where = region(e)
    if (where === 'nav' && !down || where !== 'nav' && inView(box)) return { box, where }
  }
  const s = getSelection()
  if (s?.rangeCount && !s.isCollapsed) { const box = s.getRangeAt(0).getBoundingClientRect(); if (inView(box)) return { box, where: 'page' } }
  const y = down ? ceiling() : innerHeight
  return { box: { left: 0, right: innerWidth, top: y, bottom: y }, where: 'page' }
}

function vertical(down: boolean) {
  const { box, where } = origin(down)
  if (where === 'nav') return
  const top = !down && scrollY <= 0 && !focused() && !ended
  const next = top ? undefined : items().filter(i => i.where === where && i.e !== document.activeElement && inView(i.box) && (down ? i.box.top >= box.bottom - 4 : i.box.bottom <= box.top + 4))
    .map(i => ({ e: i.e, far: (down ? i.box.top - box.bottom : box.top - i.box.bottom) + 0.3 * gap(box.left, box.right, i.box.left, i.box.right) }))
    .sort((a, b) => a.far - b.far)[0]
  if (next) return go(next.e)
  // No alto da página, k sobe para as abas.
  if (!down && scrollY <= 0) return (nav().querySelector<HTMLElement>('a.active:not(.brand-link)') ?? nav().querySelector('a'))?.focus()
  if (where === 'page') scrollBy(0, down ? STEP : -STEP)
}

function horizontal(right: boolean) {
  const e = focused()
  if (!e) return
  const box = e.getBoundingClientRect(), where = region(e)
  const next = items().filter(i => i.e !== e && (where === 'nav') === (i.where === 'nav') && (i.where === 'nav' || inView(i.box)) && (right ? i.box.left >= box.right - 4 : i.box.right <= box.left + 4))
    .map(i => ({ i, off: gap(box.top, box.bottom, i.box.top, i.box.bottom) }))
    // Na mesma linha ou, entre o índice lateral e a página, o mais próximo.
    .filter(({ i, off }) => off === 0 || i.where !== where)
    .map(({ i, off }) => ({ e: i.e, far: (right ? i.box.left - box.right : box.left - i.box.right) + 2 * off }))
    .sort((a, b) => a.far - b.far)[0]
  if (next) go(next.e)
}

function heading(down: boolean) {
  const top = ceiling(), all = [...site().querySelectorAll<HTMLElement>('main :is(h1, h2, h3)')].filter(e => e.checkVisibility())
  const at = all.map(e => ({ e, y: e.getBoundingClientRect().top - top }))
  leave()
  const next = down ? at.find(h => h.y > 40) : at.findLast(h => h.y < -4)
  if (next) scrollBy(0, next.y - 20)
  else scrollTo(0, down ? document.documentElement.scrollHeight : 0)
}

function tab(by: number) {
  const all = [...nav().querySelectorAll<HTMLElement>('a:not(.brand-link)')], at = all.findIndex(a => a.classList.contains('active'))
  all[at < 0 ? (by > 0 ? 0 : all.length - 1) : (at + by + all.length) % all.length].click()
}

let last = ''
/** O navegador procura no texto da página, dá a volta no fim e deixa o achado selecionado. */
function find(back: boolean) {
  if (!last) return true
  const ok = (window as unknown as { find(...a: unknown[]): boolean }).find(last, false, back, true)
  if (!ok) return false
  const at = getSelection()!.anchorNode?.parentElement
  const item = at?.closest<HTMLElement>(ITEMS)
  if (item) item.focus({ preventScroll: true })
  else focused()?.blur()
  at?.scrollIntoView({ block: 'center' })
  return true
}
export function searchFor(text: string) { if (text) last = text; leave(); return find(false) }

export function installMotions(p: Pages, signal: AbortSignal) {
  let count = '', g = false
  addEventListener('keydown', e => {
    const target = e.target as HTMLElement
    // O mapa de comandos vem antes: com um comando pela metade, a tecla é dele.
    if (e.defaultPrevented || e.metaKey || e.isComposing || document.querySelector('dialog[open]')) return
    if (target.matches('input, textarea')) { if (e.key === 'Escape') target.blur(); return }
    if (e.key === 'Shift') return
    // AltGr digita { e } em alguns teclados.
    if (e.altKey && !'{}/?'.includes(e.key)) return
    const times = Math.min(+count || 1, 99), after = g
    const repeat = (run: () => void) => () => { for (let i = 0; i < times; i++) run() }
    if (!e.ctrlKey && (/[1-9]/.test(e.key) || e.key === '0' && count)) { count += e.key; e.preventDefault(); return }
    count = ''
    g = false
    const half = innerHeight / 2
    const run: Record<string, () => void> = e.ctrlKey ? {
      d: repeat(() => scrollBy(0, half)), u: repeat(() => scrollBy(0, -half)),
      e: repeat(() => scrollBy(0, 30)), y: repeat(() => scrollBy(0, -30)),
      o: () => history.back(),
    } : after ? { g: () => { leave(); scrollTo(0, 0) }, t: () => tab(1), T: () => tab(-1) } : {
      j: repeat(() => vertical(true)), k: repeat(() => vertical(false)), h: repeat(() => horizontal(false)), l: repeat(() => horizontal(true)),
      g: () => { g = true }, G: () => { leave(); ended = true; scrollTo(0, document.documentElement.scrollHeight) },
      '}': repeat(() => heading(true)), '{': repeat(() => heading(false)),
      '/': () => { const own = site().querySelector<HTMLInputElement>('input[type=search]'); own ? own.focus() : p.search() },
      n: () => p.found(find(false)), N: () => p.found(find(true)),
      '?': () => p.help(), Escape: leave,
    }
    if (!Object.hasOwn(run, e.key)) {
      // O Enter do navegador só abre links e botões.
      if (e.key === 'Enter' && target instanceof HTMLSelectElement) { e.preventDefault(); target.showPicker?.() }
      return
    }
    e.preventDefault()
    // O aviso da busca some na tecla seguinte.
    p.found(true)
    run[e.key]()
  }, { signal })
}
