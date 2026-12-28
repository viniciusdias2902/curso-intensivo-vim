import { createHashHistory, createRootRoute, createRoute, createRouter } from '@tanstack/react-router'
import { App } from '../components/App'
import { Show } from '../components/Show'
import { cheatPage } from '../pages/cheat'
import { freePage } from '../pages/free'
import { homePage } from '../pages/home'
import { lessonPage } from '../pages/lesson'
import { neovimPage } from '../pages/neovim'
import { dailyPage, gamePage, golfPage, minutePage, practicePage, reviewPage, tidePage } from '../pages/practice'

const root = createRootRoute({ component: App, notFoundComponent: () => <Show page={homePage} /> })
const page = <P extends string>(path: P, make: Parameters<typeof Show>[0]['page']) =>
  createRoute({ getParentRoute: () => root, path, component: () => <Show page={make} /> })

/** O caminho fica no hash (#/licao/1-1): o servidor só precisa entregar um index.html. */
export const router = createRouter({
  history: createHashHistory(),
  routeTree: root.addChildren([
    page('/', homePage),
    page('/licao/$id', lessonPage),
    page('/pratica', practicePage),
    page('/pratica/dia', dailyPage),
    page('/pratica/revisao', reviewPage),
    page('/pratica/golfe', golfPage),
    page('/pratica/mare', tidePage),
    page('/pratica/$id', gamePage),
    page('/pratica/$id/minuto', minutePage),
    page('/livre', freePage),
    page('/cola', cheatPage),
    page('/neovim', neovimPage),
  ]),
})

declare module '@tanstack/react-router' { interface Register { router: typeof router } }
