import { act, fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import Card from '../../src/components/Card'
import TestimonialCard from '../../src/components/TestimonialCard'
import LandingSections from '../../src/components/LandingSections'
import EducationalAnimation from '../../src/components/EducationalAnimation'
import animation from '../../src/assets/learning-book.json'

function settle(track: Element) {
  const event = new Event('transitionend', { bubbles: true })
  Object.defineProperty(event, 'propertyName', { value: 'transform' })
  fireEvent(track, event)
}

test('Card e TestimonialCard renderizam props, imagem e limite de estrelas', () => {
  render(<><Card title="Método" description="Prática" /><TestimonialCard name="Exemplo" text="Texto recebido" image="/avatar-example.svg" stars={9} /></>)
  expect(screen.getByRole('heading', { name: 'Método' })).toBeInTheDocument()
  expect(screen.getByText('Texto recebido')).toBeInTheDocument()
  expect(screen.getByRole('img')).toHaveAttribute('src', '/avatar-example.svg')
  expect(screen.getByLabelText('5 de 5 estrelas')).toBeInTheDocument()
})

test('carrossel avança até cópia do primeiro e reposiciona sem animação inversa', () => {
  vi.useFakeTimers()
  const { container } = render(<LandingSections />)
  const track = container.querySelector('.testimonial-track')!
  expect(track).toHaveStyle({ transform: 'translateX(-100%)' })
  for (let index = 0; index < 2; index++) {
    fireEvent.click(screen.getByText('Próximo'))
    settle(track)
  }
  fireEvent.click(screen.getByText('Próximo'))
  expect(track).toHaveStyle({ transform: 'translateX(-400%)' })
  settle(track)
  expect(track).toHaveStyle({ transform: 'translateX(-100%)', transition: 'none' })
  act(() => vi.advanceTimersByTime(50))
  expect(track).toHaveAttribute('data-transition', 'on')
  fireEvent.click(screen.getByText('Anterior'))
  expect(track).toHaveStyle({ transform: 'translateX(-0%)' })
  settle(track)
  expect(track).toHaveStyle({ transform: 'translateX(-300%)', transition: 'none' })
})

test('autoplay pausa no hover e no controle, e retoma ao sair', () => {
  vi.useFakeTimers()
  const { container } = render(<LandingSections />)
  const track = container.querySelector('.testimonial-track')!
  const carousel = screen.getByRole('region', { name: 'Depoimentos ilustrativos' })
  fireEvent.mouseEnter(carousel)
  act(() => vi.advanceTimersByTime(6000))
  expect(track).toHaveStyle({ transform: 'translateX(-100%)' })
  fireEvent.mouseLeave(carousel)
  act(() => vi.advanceTimersByTime(6000))
  expect(track).toHaveStyle({ transform: 'translateX(-200%)' })
  settle(track)
  fireEvent.click(screen.getByText('Pausar'))
  act(() => vi.advanceTimersByTime(12000))
  expect(track).toHaveStyle({ transform: 'translateX(-200%)' })
})

test('movimento reduzido desativa autoplay e Lottie; navegação manual continua', () => {
  vi.useFakeTimers()
  vi.mocked(window.matchMedia).mockImplementation((query) => ({ matches: true, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() }) as unknown as MediaQueryList)
  const { container } = render(<LandingSections />)
  act(() => vi.advanceTimersByTime(12000))
  const track = container.querySelector('.testimonial-track')!
  expect(track).toHaveStyle({ transform: 'translateX(-100%)' })
  expect(container.querySelector('.learning-animation')).toBeNull()
  fireEvent.click(screen.getByText('Anterior'))
  expect(track).toHaveStyle({ transform: 'translateX(-300%)' })
})

test('três preços demonstrativos preservam o destaque Premium', () => {
  const { container } = render(<LandingSections />)
  expect(screen.getByText('R$ 49,90')).toBeInTheDocument()
  expect(screen.getByText('R$ 89,90')).toBeInTheDocument()
  expect(screen.getByText('R$ 149,90')).toBeInTheDocument()
  expect(container.querySelector('.pricing-card.premium')).toHaveTextContent('Premium')
  expect(screen.getByText(/Não constituem uma oferta comercial/)).toBeInTheDocument()
})

test('animação decorativa usa JSON original local sem assets externos', async () => {
  const { container } = render(<EducationalAnimation />)
  expect(await screen.findByTestId('lottie-mock')).toBeInTheDocument()
  expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
  expect(animation.assets).toEqual([])
  expect(JSON.stringify(animation)).not.toMatch(/https?:\/\//)
})
