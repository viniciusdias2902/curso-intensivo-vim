import { createHashHistory, createRootRoute, createRoute, createRouter, lazyRouteComponent, Navigate } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { App } from '../components/App'
import { Cheatsheet } from '../components/Cheatsheet'
import { Course } from '../components/Course'
import { Deck } from '../components/Deck'
import { Handbook } from '../components/Handbook'
import { Install } from '../components/Install'
import { Drills, Practice } from '../components/Practice'
import { Questions } from '../components/Questions'
import { Show } from '../components/Show'
import { Welcome } from '../components/Welcome'
import { drillPage } from '../pages/drill'
import { freePage } from '../pages/free'
import { lessonPage } from '../pages/lesson'
import { dailyPage, gamePage, golfPage, minutePage, reviewPage, tidePage } from '../pages/practice'

// Quem chega pelo endereço puro vê primeiro a página de entrada. A lista de lições é #/.
if (location.hash.length < 2) history.replaceState(null, '', location.pathname + location.search + '#/inicio')

const root = createRootRoute({ notFoundComponent: () => <Navigate to="/" replace /> })
const common = <P extends string>(path: P, component: () => ReactNode) => createRoute({ getParentRoute: () => root, path, component })
/** O editor e as janelas: tudo o que é exercício, jogo ou texto de lição. */
const editor = createRoute({ getParentRoute: () => root, id: 'curso', component: App })
const page = <P extends string>(path: P, make: Parameters<typeof Show>[0]['page']) =>
  createRoute({ getParentRoute: () => editor, path, component: () => <Show page={make} /> })

/** O caminho fica no hash (#/licao/1-1): o servidor só precisa entregar um index.html. */
export const router = createRouter({
  history: createHashHistory(),
  scrollRestoration: true,
  routeTree: root.addChildren([
    common('/inicio', Welcome),
    common('/', Course),
    common('/pratica', Practice),
    common('/pratica/dias', Drills),
    common('/cheatsheet', Cheatsheet),
    common('/cheatsheet/treino', Deck),
    common('/cola', () => <Navigate to="/cheatsheet" replace />),
    common('/neovim', Install),
    common('/perguntas', Questions),
    common('/handbook', Handbook),
    // O livro inteiro, de onde scripts/livro.mjs tira os PDFs.
    createRoute({ getParentRoute: () => root, path: '/handbook/folha', component: lazyRouteComponent(() => import('../components/Book'), 'Book') }),
    editor.addChildren([
      page('/licao/$id', lessonPage),
      page('/pratica/dia', dailyPage),
      page('/pratica/revisao', reviewPage),
      page('/pratica/golfe', golfPage),
      page('/pratica/mare', tidePage),
      page('/pratica/dias/$id', drillPage),
      page('/pratica/$id', gamePage),
      page('/pratica/$id/minuto', minutePage),
      page('/livre', freePage),
    ]),
  ]),
})

declare module '@tanstack/react-router' { interface Register { router: typeof router } }
