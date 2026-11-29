import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import Home from '../../src/pages/Home'

afterEach(() => {
  window.history.replaceState(null, '', '/')
})

function mount() {
  const scrollIntoView = vi.fn()
  Object.defineProperty(Element.prototype, 'scrollIntoView', { configurable: true, value: scrollIntoView })
  const view = render(<Home />)
  return { ...view, scrollIntoView, hero: within(view.container.querySelector('#hero')!) }
}

test('Hero navega em todos os cliques, inclusive ao voltar ao topo com a mesma âncora', () => {
  const { hero, scrollIntoView } = mount()
  const contact = document.getElementById('contact')
  const method = document.getElementById('solution')
  const start = hero.getByRole('button', { name: 'Comece agora' })
  const learn = hero.getByRole('button', { name: 'Conheça o método' })

  fireEvent.click(start)
  expect(window.location.hash).toBe('#contact')
  // A rolagem manual não modifica o fragmento da URL.
  Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 })
  fireEvent.click(start)
  fireEvent.click(start)
  expect(scrollIntoView).toHaveBeenCalledTimes(3)
  expect(scrollIntoView.mock.contexts).toEqual([contact, contact, contact])

  fireEvent.click(learn)
  fireEvent.click(learn)
  expect(window.location.hash).toBe('#solution')
  expect(scrollIntoView.mock.contexts.slice(3)).toEqual([method, method])
  fireEvent.click(start)
  expect(window.location.hash).toBe('#contact')
  expect(scrollIntoView.mock.contexts[5]).toBe(contact)
})

test('âncora preexistente e CTA do cabeçalho também funcionam sem duplicar histórico', () => {
  window.history.replaceState(null, '', '#contact')
  const { scrollIntoView } = mount()
  const pushState = vi.spyOn(window.history, 'pushState')
  const start = screen.getAllByRole('button', { name: 'Comece agora' })[0]
  fireEvent.click(start)
  fireEvent.click(start)
  expect(scrollIntoView).toHaveBeenCalledTimes(2)
  expect(pushState).not.toHaveBeenCalled()
})

test('navegação respeita movimento reduzido', () => {
  vi.mocked(window.matchMedia).mockImplementation((query) => ({ matches: query.includes('prefers-reduced-motion'), media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() }) as unknown as MediaQueryList)
  const { hero, scrollIntoView } = mount()
  fireEvent.click(hero.getByRole('button', { name: 'Comece agora' }))
  expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'instant', block: 'start' })
})

test('planos e menus mantêm links nativos válidos; menu móvel fecha e libera rolagem', () => {
  const { container } = mount()
  for (const link of container.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')) {
    expect(document.getElementById(link.hash.slice(1))).not.toBeNull()
    for (let click = 0; click < 2; click++) {
      const event = new MouseEvent('click', { bubbles: true, cancelable: true })
      fireEvent(link, event)
      expect(event.defaultPrevented).toBe(false)
    }
  }
  expect(screen.getAllByRole('link', { name: 'Consultar plano' })).toHaveLength(3)
  fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }))
  expect(document.documentElement.style.overflow).toBe('hidden')
  const menu = within(container.querySelector('#mobile-navigation')!)
  fireEvent.click(menu.getByRole('link', { name: 'Contato' }))
  expect(container.querySelector('#mobile-navigation')).toBeNull()
  expect(document.documentElement.style.overflow).not.toBe('hidden')
})
