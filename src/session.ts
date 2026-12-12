import { useLayoutEffect, useState } from 'react'
import { brands } from './catalog'

type Entry = { saved: boolean; actions: string[] }
type Session = Record<string, Entry>
const blank: Entry = { saved: false, actions: [] }

export function useNotebook() {
  const [session, setSession] = useState<Session>({})
  function read(id: string) {
    return session[id] ?? blank
  }
  function toggle(id: string, key: string) {
    const { saved, actions } = read(id)
    const research = 'Save for Research'
    const updated = actions.includes(key) ? actions.filter((a) => a !== key) : [...actions, key]
    const next =
      key === 'bookmark'
        ? { saved: !saved, actions }
        : { saved: saved || (key === research && updated.includes(research)), actions: updated }
    setSession({ ...session, [id]: next })
  }
  const assigned = (id: string, brand: string) => read(id).actions.includes('Send to ' + brand)
  const inBank = (id: string) =>
    brands.some((b) => assigned(id, b.name)) || read(id).actions.includes('Product Opportunity')
  return { read, toggle, assigned, inBank }
}

// Browser entries retain their own scroll position and triggering control.
export function useTrail() {
  const [route, setRoute] = useState(() => location.hash.slice(1) || 'discover')
  useLayoutEffect(() => {
    history.scrollRestoration = 'manual'
    function restore() {
      setRoute(location.hash.slice(1) || 'discover')
      requestAnimationFrame(() => {
        const state = history.state
        const trigger = Array.from(document.querySelectorAll('main button')).find(
          (b) => b.textContent === state?.focus,
        )
        const element = trigger ?? document.querySelector('h1')
        if (element instanceof HTMLElement) element.focus({ preventScroll: true })
        window.scrollTo(0, state?.y ?? 0)
      })
    }
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])
  function go(to: string) {
    const focus = document.activeElement?.closest('button')
    history.replaceState({ ...history.state, y: scrollY, focus: focus?.textContent || null }, '')
    history.pushState({ internal: true }, '', '#' + to)
    setRoute(to)
    requestAnimationFrame(() => {
      window.scrollTo(0, 0)
      document.querySelector('h1')?.focus({ preventScroll: true })
    })
  }
  return { route, go, back: () => (history.state?.internal ? history.back() : go('discover')) }
}
