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
    fireEvent.click(screen.getByRole('button', { name: 'Próximo depoimento' }))
    settle(track)
  }
  fireEvent.click(screen.getByRole('button', { name: 'Próximo depoimento' }))
  expect(track).toHaveStyle({ transform: 'translateX(-400%)' })
  settle(track)
  expect(track).toHaveStyle({ transform: 'translateX(-100%)', transition: 'none' })
  act(() => vi.advanceTimersByTime(50))
  expect(track).toHaveAttribute('data-transition', 'on')
  fireEvent.click(screen.getByRole('button', { name: 'Depoimento anterior' }))
  expect(track).toHaveStyle({ transform: 'translateX(-0%)' })
  settle(track)
  expect(track).toHaveStyle({ transform: 'translateX(-300%)', transition: 'none' })
})

test('autoplay pausa no hover e retoma ao sair', () => {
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
  act(() => vi.advanceTimersByTime(6000))
  expect(track).toHaveStyle({ transform: 'translateX(-300%)' })
})

test('movimento reduzido desativa autoplay e Lottie; navegação manual continua', () => {
  vi.useFakeTimers()
  vi.mocked(window.matchMedia).mockImplementation((query) => ({ matches: true, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() }) as unknown as MediaQueryList)
  const { container } = render(<LandingSections />)
  act(() => vi.advanceTimersByTime(12000))
  const track = container.querySelector('.testimonial-track')!
  expect(track).toHaveStyle({ transform: 'translateX(-100%)' })
  expect(container.querySelector('.learning-animation')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Depoimento anterior' }))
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


test('dots selecionam depoimentos, indicam o ativo e preservam o loop nas extremidades', () => {
  vi.useFakeTimers()
  const { container } = render(<LandingSections />)
  const track = container.querySelector('.testimonial-track')!
  const first = screen.getByRole('button', { name: 'Ir para depoimento 1 de 3' })
  const third = screen.getByRole('button', { name: 'Ir para depoimento 3 de 3' })
  expect(first).toHaveAttribute('aria-current', 'true')
  fireEvent.click(third)
  expect(track).toHaveStyle({ transform: 'translateX(-0%)' })
  settle(track)
  act(() => vi.advanceTimersByTime(50))
  expect(track).toHaveStyle({ transform: 'translateX(-300%)' })
  expect(third).toHaveAttribute('aria-current', 'true')
  fireEvent.click(first)
  expect(track).toHaveStyle({ transform: 'translateX(-400%)' })
  settle(track)
  act(() => vi.advanceTimersByTime(50))
  expect(track).toHaveStyle({ transform: 'translateX(-100%)' })
  expect(first).toHaveAttribute('aria-current', 'true')
  fireEvent.click(first)
  fireEvent.click(screen.getByRole('button', { name: 'Próximo depoimento' }))
  expect(track).toHaveStyle({ transform: 'translateX(-200%)' })
})

test('teclas direcionais, Home e End navegam; foco pausa e retoma somente ao sair', () => {
  vi.useFakeTimers()
  const { container } = render(<LandingSections />)
  const track = container.querySelector('.testimonial-track')!
  const carousel = screen.getByRole('region', { name: 'Depoimentos ilustrativos' })
  const arrow = screen.getByRole('button', { name: 'Próximo depoimento' })
  fireEvent.focus(arrow)
  act(() => vi.advanceTimersByTime(6000))
  expect(track).toHaveStyle({ transform: 'translateX(-100%)' })
  fireEvent.keyDown(arrow, { key: 'ArrowRight' })
  settle(track)
  expect(track).toHaveStyle({ transform: 'translateX(-200%)' })
  fireEvent.keyDown(arrow, { key: 'Home' })
  settle(track)
  expect(track).toHaveStyle({ transform: 'translateX(-100%)' })
  fireEvent.keyDown(arrow, { key: 'End' })
  settle(track)
  act(() => vi.advanceTimersByTime(50))
  expect(track).toHaveStyle({ transform: 'translateX(-300%)' })
  fireEvent.blur(arrow, { relatedTarget: document.body })
  fireEvent.mouseLeave(carousel)
  act(() => vi.advanceTimersByTime(6000))
  expect(track).toHaveStyle({ transform: 'translateX(-400%)' })
})

test('carrossel mantém somente duas setas e três dots, sem controle de pausa', () => {
  const { container } = render(<LandingSections />)
  const carousel = container.querySelector('.testimonial-carousel')!
  expect(carousel.querySelectorAll('button')).toHaveLength(5)
  expect(carousel.querySelectorAll('.carousel-dots button')).toHaveLength(3)
  expect(screen.getByRole('button', { name: 'Depoimento anterior' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Próximo depoimento' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /Pausar|Retomar/ })).not.toBeInTheDocument()
  expect(carousel.querySelector('.carousel-playback')).toBeNull()
})

test('fotos são três assets locais distintos e os depoimentos continuam identificados como fictícios', () => {
  const { container } = render(<LandingSections />)
  const photos = [...container.querySelectorAll<HTMLImageElement>('.testimonial-card img')]
  expect(new Set(photos.map(photo => photo.getAttribute('src'))).size).toBe(3)
  for (const photo of photos) {
    expect(photo.getAttribute('src')).not.toMatch(/^https?:/)
    expect(photo.alt).toContain('personagem fictício')
    expect(photo).toHaveAttribute('loading', 'lazy')
  }
  expect(screen.getByText(/Fotografias ilustrativas de pessoas sem vínculo/)).toBeInTheDocument()
})
