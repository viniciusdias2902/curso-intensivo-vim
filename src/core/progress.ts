import { createStore } from '@tanstack/react-store'
import { dayKey } from './days'

/** O progresso fica no navegador de quem pratica. Nada vai para o servidor. */
export interface Progress {
  /** id do exercício → menor número de teclas usado. */
  done: Record<string, number>
  /** jogo → melhor tempo em 10 rodadas, em ms. */
  best: Record<string, number>
  /** jogo → mais rodadas em 60 segundos. */
  best60: Record<string, number>
  /** jogo → ms por rodada das últimas partidas, da mais antiga à mais nova. */
  recent: Record<string, number[]>
  /** dia (AAAA-MM-DD) → melhor tempo do desafio, em ms. */
  daily: Record<string, number>
  /** Recorde da Maré, em linhas apagadas. */
  tide: number
  /** Fichas que a pessoa lembrou → em que momento (ms). */
  cards: Record<string, number>
  mouse: 'auto' | 'on' | 'off'
  /** Arquivos do editor livre. */
  free: Record<string, string> | null
}

/** Nome histórico: trocar a chave apagaria o progresso de quem já começou. */
export const KEY = 'vim-em-sete-dias'
const KEEP = 12

const isMap = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const only = <T>(v: unknown, ok: (x: unknown) => boolean): Record<string, T> =>
  isMap(v) ? Object.fromEntries(Object.entries(v).filter(([, x]) => ok(x))) as Record<string, T> : {}
const num = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0

/** Aceita dados de versões antigas ou estragados: fica só o que tem a forma certa. */
export function clean(raw: unknown): Progress {
  const r = isMap(raw) ? raw : {}
  const free = only<string>(r.free, x => typeof x === 'string')
  return {
    done: only(r.done, num),
    best: only(r.best, num),
    best60: only(r.best60, num),
    recent: only(r.recent, x => Array.isArray(x) && x.every(num)),
    daily: only(r.daily, num),
    tide: num(r.tide) ? r.tide : 0,
    cards: only(r.cards, num),
    mouse: r.mouse === 'on' || r.mouse === 'off' ? r.mouse : 'auto',
    free: Object.keys(free).length ? free : null,
  }
}

const load = () => { try { return clean(JSON.parse(localStorage.getItem(KEY) ?? '{}')) } catch { return clean({}) } }

export const progress = createStore<Progress>(load())
progress.subscribe(() => {
  try { localStorage.setItem(KEY, JSON.stringify(progress.state)) } catch { /* sem armazenamento, sem progresso */ }
})

// O curso pode estar aberto em mais de uma aba. Sem isto, a última a gravar apagaria o que a outra fez.
if (typeof addEventListener === 'function') addEventListener('storage', e => {
  if (e.key === KEY && e.newValue) try { progress.setState(() => clean(JSON.parse(e.newValue!))) } catch { /* gravação estragada: fica o que há aqui */ }
})

const patch = (p: Partial<Progress>) => progress.setState(s => ({ ...s, ...p }))

export function recordExercise(id: string, keys: number) {
  const { done } = progress.state
  patch({ done: { ...done, [id]: Math.min(keys, done[id] ?? Infinity) } })
}

/** Guarda uma partida de dez rodadas e devolve o recorde anterior. */
export function recordTen(game: string, ms: number, rounds: number): number | undefined {
  const { best, recent } = progress.state, old = best[game]
  patch({
    best: { ...best, [game]: Math.min(ms, old ?? Infinity) },
    recent: { ...recent, [game]: [...(recent[game] ?? []), Math.round(ms / rounds)].slice(-KEEP) },
  })
  return old
}

export function recordMinute(game: string, rounds: number): number {
  const { best60 } = progress.state, old = best60[game] ?? 0
  if (rounds > old) patch({ best60: { ...best60, [game]: rounds } })
  return old
}

export function recordDaily(ms: number, day = dayKey()): number | undefined {
  const { daily } = progress.state, old = daily[day]
  patch({ daily: { ...daily, [day]: Math.min(ms, old ?? Infinity) } })
  return old
}

export function recordTide(score: number): number {
  const old = progress.state.tide
  if (score > old) patch({ tide: score })
  return old
}

export const setMouse = (mouse: Progress['mouse']) => patch({ mouse })
export const saveFree = (free: Record<string, string>) => patch({ free })

/** Marca uma ficha como lembrada ou devolve à pilha. */
export function recordCard(id: string, known: boolean) {
  const { [id]: _, ...rest } = progress.state.cards
  patch({ cards: known ? { ...rest, [id]: Date.now() } : rest })
}
export const resetCards = (ids: string[]) => patch({ cards: Object.fromEntries(Object.entries(progress.state.cards).filter(([id]) => !ids.includes(id))) })
