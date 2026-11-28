import { useCallback, useEffect, useRef, useState } from 'react'
import Card from './Card'
import TestimonialCard from './TestimonialCard'
import EducationalAnimation from './EducationalAnimation'
import useReducedMotion from '../hooks/useReducedMotion'
import '../styles/sections.css'

const testimonials = [
  { name: 'Aluno A', text: 'Conectar o inglês ao meu dia a dia tornou a prática mais natural.', stars: 5 },
  { name: 'Aluno B', text: 'Aprender passo a passo me ajudou a organizar meus estudos.', stars: 4 },
  { name: 'Aluno C', text: 'Praticar a comunicação me deu mais confiança para continuar.', stars: 5 },
]

export default function LandingSections() {
  const [position, setPosition] = useState(1)
  const [transition, setTransition] = useState(true)
  const locked = useRef(false)
  const frame = useRef(0)
  const reducedMotion = useReducedMotion()
  const count = testimonials.length
  const active = (position - 1 + count) % count
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const move = useCallback((direction: number) => {
    if (locked.current) return
    if (reducedMotion) setPosition((current) => 1 + (current - 1 + direction + count) % count)
    else {
      locked.current = true
      setPosition((current) => current + direction)
    }
  }, [reducedMotion, count])

  function finishTransition() {
    if (position === 0 || position === count + 1) {
      setTransition(false)
      setPosition(position === 0 ? count : 1)
      frame.current = requestAnimationFrame(() => {
        frame.current = requestAnimationFrame(() => {
          setTransition(true)
          locked.current = false
        })
      })
    } else locked.current = false
  }

  useEffect(() => {
    if (paused || hovered || focused || reducedMotion) return
    const timer = window.setInterval(() => move(1), 6000)
    return () => window.clearInterval(timer)
  }, [paused, hovered, focused, reducedMotion, move])

  // A preference change can cancel the CSS transition before transitionend fires.
  useEffect(() => {
    if (!reducedMotion) return
    frame.current = requestAnimationFrame(() => {
      setPosition((current) => 1 + (current - 1 + count) % count)
      setTransition(true)
      locked.current = false
    })
    return () => cancelAnimationFrame(frame.current)
  }, [reducedMotion, count])
  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  return (
    <>
      <section id="solution" className="container landing-section" aria-labelledby="solution-title">
        <div className="section-heading">
          <h2 id="solution-title">Nosso método</h2>
          <EducationalAnimation />
          <p>Um aprendizado claro, prático e conectado ao seu dia a dia.</p>
        </div>
        <div className="even-columns gap-1.5">
          <Card title="Passo a passo" description="Desenvolva suas habilidades de inglês com objetivos claros a cada etapa." />
          <Card title="Inglês na prática" description="Conecte o que você aprende às situações do seu dia a dia." />
          <Card title="Confiança para comunicar" description="Pratique suas habilidades e avance na sua comunicação em inglês." />
        </div>
      </section>
      <section id="testimonials" className="landing-section" aria-labelledby="testimonials-title">
        <div className="container section-heading">
          <h2 id="testimonials-title">Depoimentos</h2>
          <p>Exemplos fictícios para demonstração acadêmica do carrossel.</p>
        </div>
        <div className="container testimonial-carousel" role="region" aria-roledescription="carrossel" aria-label="Depoimentos ilustrativos"
          onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
          onFocusCapture={() => setFocused(true)}
          onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) }}>
          <div className="testimonial-window">
            <div className="testimonial-track" data-transition={transition ? 'on' : 'off'}
              style={{ transform: `translateX(-${position * 100}%)`, transition: transition ? undefined : 'none' }}
              onTransitionEnd={(event) => { if (event.target === event.currentTarget && event.propertyName === 'transform') finishTransition() }}>
              {[testimonials[count - 1], ...testimonials, testimonials[0]].map((item, index) => (
                <div key={`${item.name}-${index}`} className="testimonial-slide" aria-hidden={index === 0 || index === count + 1 || active !== index - 1}>
                  <TestimonialCard {...item} image="/avatar-example.svg" />
                </div>
              ))}
            </div>
          </div>
          <div className="carousel-controls">
            <button className="btn-wrapper" type="button" onClick={() => move(-1)}>Anterior</button>
            <span>{active + 1} / {testimonials.length}</span>
            <button className="btn-wrapper" type="button" onClick={() => move(1)}>Próximo</button>
            <button className="btn-wrapper" type="button" onClick={() => setPaused(!paused)} aria-pressed={paused}>{paused ? 'Reproduzir' : 'Pausar'}</button>
          </div>
        </div>
      </section>
      <section id="pricing" className="container landing-section" aria-labelledby="pricing-title">
        <div className="section-heading">
          <h2 id="pricing-title">Planos</h2>
          <p>Planos e preços demonstrativos para esta atividade acadêmica. Não constituem uma oferta comercial.</p>
        </div>
        <div className="even-columns gap-1.5">
          {[
            { name: 'Básico', price: '49,90', description: 'Para começar a organizar seus estudos.', features: ['Objetivos de aprendizagem', 'Prática de inglês no dia a dia'] },
            { name: 'Essencial', price: '89,90', description: 'Para dar continuidade ao aprendizado.', features: ['Desenvolvimento de habilidades', 'Prática de comunicação'] },
            { name: 'Premium', price: '149,90', description: 'Para conversar sobre seus objetivos específicos.', features: ['Planejamento de estudos', 'Foco nas suas necessidades'] },
          ].map((plan) => (
            <article className={`landing-card pricing-card${plan.name === 'Premium' ? ' premium' : ''}`} key={plan.name}>
              <h3>{plan.name}</h3><p>{plan.description}</p>
              <p className="plan-price">R$ {plan.price}<span> / mês</span></p>
              <ul>{plan.features.map((feature) => <li key={feature}><span aria-hidden="true">✓ </span>{feature}</li>)}</ul>
              <a className="btn-primary" href="#contact">Consultar plano</a>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
