import { Exercises } from '../activities/exercises'
import { Sprint } from '../activities/sprint'
import { Tide } from '../activities/tide'
import type { Page } from '../app/page'
import { lessonById, lessonDone, lessons } from '../content/course'
import { dailyRounds, games, golf, MINUTE, roundOf, ROUNDS } from '../content/practice'
import { dayKey, streak } from '../core/days'
import { plural, secs } from '../core/format'
import { par } from '../core/keys'
import { progress, recordDaily, recordMinute, recordTen } from '../core/progress'
import type { Exercise, Game } from '../core/types'

const back = '=> /pratica Voltar à prática\n=> / Voltar ao índice'

/** O jogo que mais vale a pena agora: um ainda não jogado; senão, o de ritmo mais lento.
 *  Só entram os que a pessoa já tem como jogar. */
function suggestion(): Game {
  const { recent } = progress.state, pace = (g: Game) => recent[g.id]?.at(-1) ?? Infinity
  const ready = games.filter(g => lessonDone(lessonById(g.lesson)!))
  return [...(ready.length ? ready : games.slice(0, 1))].sort((a, b) => pace(b) - pace(a) || 0)[0]
}

export function practicePage(_id: string, from: string): Page {
  const { best, best60, daily, tide, done } = progress.state, today = dayKey(), days = streak(daily), pick = suggestion()
  const line = (path: string, name: string, note: string) => `=> ${path} ${name.padEnd(28)}${note}`
  const record = (g: Game) => [best[g.id] && `${secs(best[g.id] / ROUNDS)} s por rodada`, best60[g.id] && `${best60[g.id]} em 60 s`].filter(Boolean).join(', ') || `lição ${g.lesson.replace('-', '.')}`
  const holes = golf.filter(e => e.id in done), under = holes.filter(e => done[e.id] <= par(e.sol)).length
  return {
    name: 'prática',
    at: from.startsWith('/pratica/') ? from.replace(/\/(minuto|\d+)$/, '') : today in daily ? `/pratica/${pick.id}` : '/pratica/dia',
    text: `# Prática

Partidas curtas para manter e aumentar a velocidade. Nada aqui depende de ter feito o curso. Se um jogo pedir um comando que você não conhece, a lição que o ensina aparece ao lado do nome.

## Hoje

${line('/pratica/dia', 'Desafio do dia', today in daily ? `feito em ${secs(daily[today])} s` : 'as mesmas dez rodadas para todos')}
${line(`/pratica/${pick.id}`, `Sugestão: ${pick.title}`, record(pick))}

${days ? `Você completou o desafio em ${plural(days, 'dia seguido', 'dias seguidos')}.` : 'O desafio muda à meia-noite. Dias seguidos ficam contados aqui.'}

## Jogos contra o relógio

${games.map(g => line(`/pratica/${g.id}`, g.title, record(g))).join('\n')}

## Relembrar o curso

${line('/pratica/dias', 'Exercícios por dia', 'um dia inteiro, sem o texto')}
${line('/pratica/revisao', 'Revisão', 'refazer com menos teclas')}

## Outros jogos

${line('/pratica/mare', 'Maré', tide ? `recorde: ${plural(tide, 'linha', 'linhas')}` : 'apagar lixo antes que acumule')}
${line('/pratica/golfe', 'Golfe', holes.length ? `${holes.length} de ${golf.length} feitos, ${under} na referência` : 'mesmo resultado, menos teclas')}

=> /livre Editor livre: um projeto inteiro para mexer
=> /cheatsheet Cheatsheet: todos os comandos
=> / Índice do curso
=> /inicio Página de entrada`,
  }
}

const timed = (g: Game) => {
  const { best, best60, recent } = progress.state, runs = recent[g.id] ?? []
  const records = [best[g.id] && `dez rodadas em ${secs(best[g.id])} s`, best60[g.id] && `${plural(best60[g.id], 'rodada', 'rodadas')} em 60 segundos`].filter(Boolean)
  return `${records.length ? `**Recordes:** ${records.join(' e ')}.\n\n` : ''}${runs.length > 1 ? `**Segundos por rodada nas últimas partidas:** ${runs.map(secs).join(' · ')}\n\n` : ''}`
}

const about = (g: Game) => {
  const l = lessonById(g.lesson)!
  return `# ${g.title}\n\n${g.about}\n\nO relógio começa na primeira tecla.\n\n${timed(g)}=> /pratica/${g.id} Dez rodadas\n=> /pratica/${g.id}/minuto Sessenta segundos\n=> /licao/${l.id} Lição: ${l.title}\n${back}`
}

export function gamePage(id: string, from: string): Page {
  const g = games.find(g => g.id === id)
  if (!g) return practicePage(id, from)
  return {
    name: 'jogo', where: `${g.title} · dez rodadas`, text: about(g), at: `/pratica/${id}/minuto`, focus: 'edit',
    activity: stage => new Sprint(stage, {
      make: i => roundOf(g, i), limit: { rounds: ROUNDS },
      onEnd: r => {
        const old = recordTen(id, r.ms, r.rounds)
        return old === undefined ? 'Primeira partida registrada.' : r.ms < old ? `Recorde. O anterior era ${secs(old)} s.` : `Seu recorde é ${secs(old)} s.`
      },
    }),
  }
}

export function minutePage(id: string, from: string): Page {
  const g = games.find(g => g.id === id)
  if (!g) return practicePage(id, from)
  return {
    name: 'jogo', where: `${g.title} · 60 segundos`, text: about(g), at: `/pratica/${id}`, focus: 'edit',
    activity: stage => new Sprint(stage, {
      make: i => roundOf(g, i), limit: { ms: MINUTE },
      onEnd: r => {
        const old = recordMinute(id, r.rounds)
        return r.rounds > old ? `Recorde. O anterior era ${old}.` : `Seu recorde é ${plural(old, 'rodada', 'rodadas')}.`
      },
    }),
  }
}

export function dailyPage(): Page {
  const day = dayKey(), rounds = dailyRounds(day), old = progress.state.daily[day]
  return {
    name: 'desafio', where: `Desafio de ${day.split('-').reverse().join('/')}`, focus: 'edit',
    text: `# Desafio do dia

Dez rodadas tiradas dos vários jogos. O sorteio usa a data como semente, então quem jogar hoje recebe as mesmas dez rodadas e dá para comparar tempos.

Pode repetir quantas vezes quiser: fica o melhor tempo do dia.

${old ? `**Seu tempo hoje:** ${secs(old)} s\n\n` : ''}${back}`,
    activity: stage => new Sprint(stage, {
      make: i => rounds[i], limit: { rounds: rounds.length },
      onEnd: r => {
        const old = recordDaily(r.ms, day), n = streak(progress.state.daily)
        return `${old !== undefined && r.ms < old ? `Antes eram ${secs(old)} s. ` : ''}${plural(n, 'dia seguido', 'dias seguidos')}.`
      },
    }),
  }
}

export const tidePage = (): Page => ({
  name: 'jogo', where: 'Maré', focus: 'edit',
  text: `# Maré

Linhas de lixo entram no arquivo em posições aleatórias, cada vez mais rápido. Apague cada uma antes que se juntem oito. O jogo começa na primeira tecla.

Vale qualquer comando:

| \`3jdd\` | desce três linhas e apaga
| \`j.\` | desce e repete o último \`dd\`
| \`/lixo\` | busca a próxima, com \`n\` para seguir
| \`:g/lixo/d\` | apaga todas as linhas que contêm \`lixo\`

Uma linha boa que for apagada ou alterada volta com mais uma de lixo. Uma linha de lixo só sai da conta quando é apagada inteira.

${back}`,
  activity: stage => new Tide(stage),
})

export const golfPage = (): Page => {
  const { done } = progress.state
  return {
    name: 'golfe', where: 'Golfe', focus: 'edit',
    text: `# Golfe

O texto é simples e o objetivo é gastar poucas teclas. A referência é a melhor solução que o curso conhece. Se você achar uma mais curta, o contador mostra.

Quase sempre a economia vem de um comando que age sobre várias linhas: macro, \`:g\`, \`:s\` ou bloco visual.

${golf.map((e, i) => `- ${String(i + 1).padStart(2)}. ${e.title}: ${e.id in done ? `${plural(done[e.id], 'tecla', 'teclas')}, referência ${par(e.sol)}` : `referência ${par(e.sol)}`}`).join('\n')}

${back}`,
    activity: stage => new Exercises(stage, { list: golf, start: Math.max(0, golf.findIndex(e => !(e.id in done))), after: { path: '/pratica', label: 'voltar à prática' } }),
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
  if (!list.length) return { name: 'revisão', text: `# Revisão\n\nAinda não há o que revisar. Faça alguns exercícios do curso e volte.\n\n${back}` }
  return {
    name: 'revisão', where: 'Revisão', focus: 'edit',
    text: `# Revisão\n\nOito exercícios que você já fez, começando pelos que gastaram mais teclas que a referência. Refaça tentando chegar perto dela.\n\n\`Espaço s\` mostra uma solução curta.\n\n${back}`,
    activity: stage => new Exercises(stage, { list, after: { path: '/pratica', label: 'voltar à prática' } }),
  }
}
