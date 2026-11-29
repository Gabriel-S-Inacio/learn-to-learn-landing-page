import { useCallback, useEffect, useRef, useState } from 'react'
import Card from './Card'
import TestimonialCard from './TestimonialCard'
import EducationalAnimation from './EducationalAnimation'
import useReducedMotion from '../hooks/useReducedMotion'
import marinaPhoto from '../assets/testimonials/marina.jpg'
import lucasPhoto from '../assets/testimonials/lucas.jpg'
import claraPhoto from '../assets/testimonials/clara.jpg'
import '../styles/sections.css'

const testimonials = [
  { name: 'Marina Alves', image: marinaPhoto, text: 'Conectar o inglês ao meu dia a dia tornou a prática mais natural.', stars: 5 },
  { name: 'Lucas Martins', image: lucasPhoto, text: 'Aprender passo a passo me ajudou a organizar meus estudos.', stars: 4 },
  { name: 'Clara Santos', image: claraPhoto, text: 'Praticar a comunicação me deu mais confiança para continuar.', stars: 5 },
]

export default function LandingSections() {
  const [position, setPosition] = useState(1)
  const [transition, setTransition] = useState(true)
  const locked = useRef(false)
  const frame = useRef(0)
  const reducedMotion = useReducedMotion()
  const count = testimonials.length
  const active = (position - 1 + count) % count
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

  function goTo(index: number) {
    const distance = index - active
    if (!distance) return
    move(Math.abs(distance) === count - 1 ? -Math.sign(distance) : distance)
  }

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
    if (hovered || focused || reducedMotion) return
    const timer = window.setInterval(() => move(1), 6000)
    return () => window.clearInterval(timer)
  }, [hovered, focused, reducedMotion, move])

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
          <p>Nomes e depoimentos fictícios para demonstração acadêmica. Fotografias ilustrativas de pessoas sem vínculo com a plataforma.</p>
        </div>
        <div className="container testimonial-carousel" role="region" aria-roledescription="carrossel" aria-label="Depoimentos ilustrativos"
          onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
          onFocusCapture={() => setFocused(true)}
          onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) }}
          onKeyDown={(event) => {
            if (event.altKey || event.ctrlKey || event.metaKey) return
            if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1) }
            if (event.key === 'ArrowRight') { event.preventDefault(); move(1) }
            if (event.key === 'Home') { event.preventDefault(); goTo(0) }
            if (event.key === 'End') { event.preventDefault(); goTo(count - 1) }
          }}>
          <div className="testimonial-stage">
            <button className="carousel-icon-button" type="button" onClick={() => move(-1)} aria-label="Depoimento anterior" aria-controls="testimonial-slides">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d="m14 6-6 6 6 6" /></svg>
            </button>
          <div className="testimonial-window" id="testimonial-slides">
            <div className="testimonial-track" data-transition={transition ? 'on' : 'off'}
              style={{ transform: `translateX(-${position * 100}%)`, transition: transition ? undefined : 'none' }}
              onTransitionEnd={(event) => { if (event.target === event.currentTarget && event.propertyName === 'transform') finishTransition() }}>
              {[testimonials[count - 1], ...testimonials, testimonials[0]].map((item, index) => (
                <div key={`${item.name}-${index}`} className="testimonial-slide" aria-hidden={index === 0 || index === count + 1 || active !== index - 1}>
                  <TestimonialCard {...item} />
                </div>
              ))}
            </div>
          </div>
            <button className="carousel-icon-button" type="button" onClick={() => move(1)} aria-label="Próximo depoimento" aria-controls="testimonial-slides">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d="m10 6 6 6-6 6" /></svg>
            </button>
          </div>
          <div className="carousel-controls">
            <div className="carousel-dots" role="group" aria-label="Escolher depoimento">
              {testimonials.map((item, index) => (
                <button key={item.name} className="carousel-dot" type="button" onClick={() => goTo(index)}
                  aria-label={`Ir para depoimento ${index + 1} de ${count}`}
                  aria-current={active === index ? 'true' : undefined} aria-controls="testimonial-slides" />
              ))}
            </div>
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
