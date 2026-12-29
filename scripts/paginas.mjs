/** Escolhe onde cada página do livro acaba. Roda dentro da página, antes de imprimir.
 *  O Chrome enche a folha até não caber mais e corta onde for. Aqui cada parte do livro é dividida
 *  de uma vez: entre todas as divisões possíveis, fica a que deixa menos espaço vazio e corta nos melhores lugares.
 *  Devolve quantas páginas cada parte ocupa, para conferir com o PDF. */
export function paginate(height) {
  const NEVER = 1e6
  const parts = []
  for (const a of document.querySelectorAll('.book > article')) a.classList.contains('opens') ? parts.push([a]) : parts.at(-1).push(a)
  const is = (e, s) => !!e?.matches(s)

  /** O preço de acabar a página entre dois trechos. */
  const cut = (all, j) => {
    const a = all[j - 1], b = all[j]
    if (is(a, 'h1, h2, h3, .part') || is(b, '.online')) return NEVER
    if (is(a, 'p') && is(b, '.keys-table, pre, ul') || is(b, '.aside') && is(a, 'p')) return is(b, '.aside') ? 25 : NEVER
    if (is(all[j - 2], 'h1') || is(b, '.example') && is(a, '.keys-table, pre')) return 45
    if (is(b, 'h1')) return 0
    if (is(b, 'h2')) return 4
    if (is(b, '.example, .try')) return 22
    return 12
  }

  function divide(part) {
    const all = part.flatMap(a => [...a.children]).flatMap(e => (is(e, '.practice-box') ? [...e.children] : [e]))
    const box = all.map(e => e.getBoundingClientRect())
    const best = [{ cost: 0 }]
    for (let j = 1; j <= all.length; j++) {
      best[j] = { cost: Infinity }
      for (let i = j - 1; i >= 0; i--) {
        const empty = 1 - (box[j - 1].bottom - box[i].top) / height
        if (empty < 0) break
        // A última página pode sobrar, mas não com uma caixa só.
        const cost = best[i].cost + (j === all.length ? 40 * Math.max(0, empty - 0.35) ** 2 * 4 : 160 * empty ** 2 + cut(all, j))
        if (cost < best[j].cost) best[j] = { cost, from: i }
      }
    }
    const starts = []
    for (let j = all.length; j > 0; j = best[j].from) starts.unshift(best[j].from)
    return { cost: best.at(-1).cost, starts: starts.map(i => all[i]) }
  }

  return parts.map(part => {
    // Com o texto um pouco mais junto, às vezes uma página inteira deixa de ser necessária.
    const loose = divide(part)
    part.forEach(a => a.classList.add('tight'))
    let chosen = divide(part)
    if (loose.cost <= chosen.cost + 12) { chosen = loose; part.forEach(a => a.classList.remove('tight')) }
    if (chosen.cost >= NEVER) throw new Error('uma página foi cortada em um lugar ruim: ' + part[0].id)
    chosen.starts.slice(1).forEach(e => e.classList.add('page-start'))
    return chosen.starts.length
  })
}
