import { Outlet, useRouter } from '@tanstack/react-router'
import { useLayoutEffect, useRef, useState } from 'react'
import { Session } from '../app/session'
import { expose } from '../app/testing'
import { useUi } from '../app/ui'
import { Board } from './Board'
import { EchoLine } from './EchoLine'
import { GoalPanel } from './GoalPanel'
import { Picker } from './Picker'
import { SessionContext } from './SessionContext'
import { Tabline } from './Tabline'
import { TaskPanel } from './TaskPanel'
import { WhichKey } from './WhichKey'
import { Window } from './Window'

/** As janelas ficam montadas o tempo todo. Trocar de página só troca o que há nelas. */
export function App() {
  const router = useRouter()
  const reader = useRef<HTMLDivElement>(null), tree = useRef<HTMLDivElement>(null)
  const edit = useRef<HTMLDivElement>(null), commands = useRef<HTMLDivElement>(null)
  const [session, setSession] = useState<Session | null>(null)
  const split = useUi(s => s.split), showTree = useUi(s => s.tree), text = useUi(s => s.text), mouse = useUi(s => s.mouse)

  useLayoutEffect(() => {
    const s = new Session(
      { reader: reader.current!, tree: tree.current!, edit: edit.current!, commands: commands.current! },
      path => { router.history.push(path) },
    )
    expose(s)
    setSession(s)
    return () => s.destroy()
  }, [router])

  useLayoutEffect(() => session?.refocus(), [session, split, showTree, text])
  useLayoutEffect(() => {
    document.body.classList.toggle('nomouse', !mouse)
    // Fora do curso, na página de entrada, o cursor sempre aparece.
    return () => document.body.classList.remove('nomouse')
  }, [mouse])

  return (
    <SessionContext value={session}>
      <Tabline />
      <main className="wins">
        <Window id="reader" ref={reader} hidden={!text} />
        <div className="right" id="right" hidden={!split}>
          <TaskPanel />
          <div className="ed">
            <Window id="tree" ref={tree} hidden={!showTree} />
            <Window id="edit" ref={edit} />
          </div>
          <GoalPanel />
        </div>
        {!split && <Board />}
        <Picker />
        <WhichKey />
      </main>
      <EchoLine ref={commands} />
      {session && <Outlet />}
    </SessionContext>
  )
}
