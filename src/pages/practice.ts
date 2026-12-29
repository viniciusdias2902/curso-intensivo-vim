import { tr } from '../core/lang'
import { Exercises } from '../activities/exercises'
import { Sprint } from '../activities/sprint'
import { Tide } from '../activities/tide'
import type { Page } from '../app/page'
import { lessonById, lessons } from '../content/course'
import { dailyRounds, games, golf, MINUTE, roundOf, ROUNDS } from '../content/practice'
import { dayKey, streak } from '../core/days'
import { plural, secs } from '../core/format'
import { par } from '../core/keys'
import { progress, recordDaily, recordMinute, recordTen } from '../core/progress'
import type { Exercise, Game } from '../core/types'

const back = tr('=> /pratica Voltar à prática\n=> / Voltar ao curso', '=> /pratica Back to the practice\n=> / Back to the course')

const timed = (g: Game) => {
  const { best, best60, recent } = progress.state, runs = recent[g.id] ?? []
  const records = [best[g.id] && `${tr('dez rodadas em', 'ten rounds in')} ${secs(best[g.id])} s`, best60[g.id] && `${plural(best60[g.id], tr('rodada', 'round'), tr('rodadas', 'rounds'))} ${tr('em 60 segundos', 'in 60 seconds')}`].filter(Boolean)
  return `${records.length ? `**${tr('Recordes', 'Records')}:** ${records.join(tr(' e ', ' and '))}.\n\n` : ''}${runs.length > 1 ? `**${tr('Segundos por rodada nas últimas partidas', 'Seconds per round in the last games')}:** ${runs.map(secs).join(' · ')}\n\n` : ''}`
}

const about = (g: Game) => {
  const l = lessonById(g.lesson)!
  return `# ${g.title}\n\n${g.about}\n\n${tr('O relógio começa na primeira tecla.', 'The clock starts on the first key.')}\n\n${timed(g)}=> /pratica/${g.id} ${tr('Dez rodadas', 'Ten rounds')}\n=> /pratica/${g.id}/minuto ${tr('Sessenta segundos', 'Sixty seconds')}\n=> /licao/${l.id} ${tr('Lição', 'Lesson')}: ${l.title}\n${back}`
}

export function gamePage(id: string): Page | null {
  const g = games.find(g => g.id === id)
  if (!g) return null
  return {
    name: tr('jogo', 'game'), where: `${g.title} · ${tr('dez rodadas', 'ten rounds')}`, text: about(g), at: `/pratica/${id}/minuto`, focus: 'edit',
    activity: stage => new Sprint(stage, {
      make: i => roundOf(g, i), limit: { rounds: ROUNDS },
      onEnd: r => {
        const old = recordTen(id, r.ms, r.rounds)
        return old === undefined ? tr('Primeira partida registrada.', 'First game recorded.') : r.ms < old ? tr(`Recorde. O anterior era ${secs(old)} s.`, `Record. The previous one was ${secs(old)} s.`) : tr(`Seu recorde é ${secs(old)} s.`, `Your record is ${secs(old)} s.`)
      },
    }),
  }
}

export function minutePage(id: string): Page | null {
  const g = games.find(g => g.id === id)
  if (!g) return null
  return {
    name: tr('jogo', 'game'), where: `${g.title} · ${tr('60 segundos', '60 seconds')}`, text: about(g), at: `/pratica/${id}`, focus: 'edit',
    activity: stage => new Sprint(stage, {
      make: i => roundOf(g, i), limit: { ms: MINUTE },
      onEnd: r => {
        const old = recordMinute(id, r.rounds)
        return r.rounds > old ? tr(`Recorde. O anterior era ${old}.`, `Record. The previous one was ${old}.`) : tr(`Seu recorde é ${plural(old, 'rodada', 'rodadas')}.`, `Your record is ${plural(old, 'round', 'rounds')}.`)
      },
    }),
  }
}

export function dailyPage(): Page {
  const day = dayKey(), rounds = dailyRounds(day), old = progress.state.daily[day]
  return {
    name: tr('desafio', 'challenge'), where: tr(`Desafio de ${day.split('-').reverse().join('/')}`, `Challenge for ${day}`), focus: 'edit',
    text: `${tr(`# Desafio do dia

Dez rodadas tiradas dos vários jogos. O sorteio usa a data como semente, então quem jogar hoje recebe as mesmas dez rodadas e dá para comparar tempos.

Pode repetir quantas vezes quiser: fica o melhor tempo do dia.`, `# Daily challenge

Ten rounds taken from the different games. The draw uses the date as its seed, so whoever plays today gets the same ten rounds and you can compare times.

You can repeat it as many times as you like: the best time of the day is kept.`)}

${old ? `**${tr('Seu tempo hoje', 'Your time today')}:** ${secs(old)} s\n\n` : ''}${back}`,
    activity: stage => new Sprint(stage, {
      make: i => rounds[i], limit: { rounds: rounds.length },
      onEnd: r => {
        const old = recordDaily(r.ms, day), n = streak(progress.state.daily)
        return `${old !== undefined && r.ms < old ? tr(`Antes eram ${secs(old)} s. `, `It was ${secs(old)} s before. `) : ''}${plural(n, tr('dia seguido', 'day in a row'), tr('dias seguidos', 'days in a row'))}.`
      },
    }),
  }
}

export const tidePage = (): Page => ({
  name: tr('jogo', 'game'), where: tr('Maré', 'Tide'), focus: 'edit',
  text: `${tr(`# Maré

Linhas de lixo entram no arquivo em posições aleatórias, cada vez mais rápido. Apague cada uma antes que se juntem oito. O jogo começa na primeira tecla.

Vale qualquer comando:

| \`3jdd\` | desce três linhas e apaga
| \`j.\` | desce e repete o último \`dd\`
| \`/lixo\` | busca a próxima, com \`n\` para seguir
| \`:g/lixo/d\` | apaga todas as linhas que contêm \`lixo\`

Uma linha boa que for apagada ou alterada volta com mais uma de lixo. Uma linha de lixo só sai da conta quando é apagada inteira.`, `# Tide

Junk lines enter the file at random positions, faster and faster. Delete each one before eight pile up. The game starts on the first key.

Any command works:

| \`3jdd\` | goes down three lines and deletes
| \`j.\` | goes down and repeats the last \`dd\`
| \`/junk\` | searches for the next one, with \`n\` to go on
| \`:g/junk/d\` | deletes every line that contains \`junk\`

A good line that is deleted or changed comes back with one more line of junk. A junk line only leaves the count when it is deleted whole.`)}

${back}`,
  activity: stage => new Tide(stage),
})

export const golfPage = (): Page => {
  const { done } = progress.state
  return {
    name: tr('golfe', 'golf'), where: tr('Golfe', 'Golf'), focus: 'edit',
    text: `${tr(`# Golfe

O texto é simples e o objetivo é gastar poucas teclas. A referência é a melhor solução que o curso conhece. Se você achar uma mais curta, o contador mostra.

Quase sempre a economia vem de um comando que age sobre várias linhas: macro, \`:g\`, \`:s\` ou bloco visual.`, `# Golf

The text is simple and the goal is to use few keys. The reference is the best solution the course knows. If you find a shorter one, the counter shows it.

The savings almost always come from a command that acts on several lines: a macro, \`:g\`, \`:s\` or a visual block.`)}

${golf.map((e, i) => `- ${String(i + 1).padStart(2)}. ${e.title}: ${e.id in done ? `${plural(done[e.id], tr('tecla', 'key'), tr('teclas', 'keys'))}, ${tr('referência', 'reference')} ${par(e.sol)}` : `${tr('referência', 'reference')} ${par(e.sol)}`}`).join('\n')}

${back}`,
    activity: stage => new Exercises(stage, { list: golf, start: Math.max(0, golf.findIndex(e => !(e.id in done))), after: { path: '/pratica', label: tr('voltar à prática', 'back to the practice') } }),
  }
}

/** Os oito exercícios feitos com mais folga em relação à referência, com um pouco de sorteio. */
function reviewList(): Exercise[] {
  const { done } = progress.state
  return lessons.flatMap(l => l.exercises).filter(e => e.id in done)
    .map(e => ({ e, r: done[e.id] / par(e.sol) + Math.random() * 0.3 }))
    .sort((a, b) => b.r - a.r).slice(0, 8).map(x => x.e)
}

export function reviewPage(): Page {
  const list = reviewList()
  if (!list.length) return { name: tr('revisão', 'review'), text: `${tr('# Revisão\n\nAinda não há o que revisar. Faça alguns exercícios do curso e volte.', '# Review\n\nThere is nothing to review yet. Do some exercises of the course and come back.')}\n\n${back}` }
  return {
    name: tr('revisão', 'review'), where: tr('Revisão', 'Review'), focus: 'edit',
    text: `${tr('# Revisão\n\nOito exercícios que você já fez, começando pelos que gastaram mais teclas que a referência. Refaça tentando chegar perto dela.\n\n`Espaço s` mostra uma solução curta.', '# Review\n\nEight exercises you have already done, starting with the ones that took more keys than the reference. Redo them and try to get close to it.\n\n`Space s` shows a short solution.')}\n\n${back}`,
    activity: stage => new Exercises(stage, { list, after: { path: '/pratica', label: tr('voltar à prática', 'back to the practice') } }),
  }
}
