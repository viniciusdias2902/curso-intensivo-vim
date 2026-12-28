import { createHashHistory, createRootRoute, createRoute, createRouter, Navigate } from '@tanstack/react-router'
import { App } from '../components/App'
import { Cheatsheet } from '../components/Cheatsheet'
import { Install } from '../components/Install'
import { Show } from '../components/Show'
import { Welcome } from '../components/Welcome'
import { drillPage, drillsPage } from '../pages/drill'
import { freePage } from '../pages/free'
import { homePage } from '../pages/home'
import { lessonPage } from '../pages/lesson'
import { dailyPage, gamePage, golfPage, minutePage, practicePage, reviewPage, tidePage } from '../pages/practice'

// Quem chega pelo endereço puro vê primeiro a página de entrada. O índice do curso é #/.
if (location.hash.length < 2) history.replaceState(null, '', location.pathname + location.search + '#/inicio')

const root = createRootRoute({ notFoundComponent: () => <Navigate to="/" replace /> })
const welcome = createRoute({ getParentRoute: () => root, path: '/inicio', component: Welcome })
const cheatsheet = createRoute({ getParentRoute: () => root, path: '/cheatsheet', component: Cheatsheet })
const cola = createRoute({ getParentRoute: () => root, path: '/cola', component: () => <Navigate to="/cheatsheet" replace /> })
const install = createRoute({ getParentRoute: () => root, path: '/neovim', component: Install })
const course = createRoute({ getParentRoute: () => root, id: 'curso', component: App })
const page = <P extends string>(path: P, make: Parameters<typeof Show>[0]['page']) =>
  createRoute({ getParentRoute: () => course, path, component: () => <Show page={make} /> })

/** O caminho fica no hash (#/licao/1-1): o servidor só precisa entregar um index.html. */
export const router = createRouter({
  history: createHashHistory(),
  scrollRestoration: true,
  routeTree: root.addChildren([welcome, cheatsheet, cola, install, course.addChildren([
    page('/', homePage),
    page('/licao/$id', lessonPage),
    page('/pratica', practicePage),
    page('/pratica/dia', dailyPage),
    page('/pratica/revisao', reviewPage),
    page('/pratica/golfe', golfPage),
    page('/pratica/mare', tidePage),
    page('/pratica/dias', drillsPage),
    page('/pratica/dias/$id', drillPage),
    page('/pratica/$id', gamePage),
    page('/pratica/$id/minuto', minutePage),
    page('/livre', freePage),
  ])]),
})

declare module '@tanstack/react-router' { interface Register { router: typeof router } }
