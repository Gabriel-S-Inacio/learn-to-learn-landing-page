import { useEffect, useState } from 'react'
import Card from './Card'
import TestimonialCard from './TestimonialCard'
import '../styles/sections.css'

const testimonials = [
  { name: 'Aluno A', text: 'Conectar o inglês ao meu dia a dia tornou a prática mais natural.', stars: 5 },
  { name: 'Aluno B', text: 'Aprender passo a passo me ajudou a organizar meus estudos.', stars: 4 },
  { name: 'Aluno C', text: 'Praticar a comunicação me deu mais confiança para continuar.', stars: 5 },
]

export default function LandingSections() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  useEffect(() => {
    if (paused || hovered || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => setActive((index) => (index + 1) % testimonials.length), 6000)
    return () => window.clearInterval(timer)
  }, [paused, hovered])

  return (
    <>
      <section id="solution" className="container landing-section" aria-labelledby="solution-title">
        <div className="section-heading">
          <h2 id="solution-title">Nosso método</h2>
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
          onFocusCapture={() => setPaused(true)}>
          <div className="testimonial-window">
            <div className="testimonial-track" style={{ transform: `translateX(-${active * 100}%)` }}>
              {testimonials.map((item, index) => (
                <div key={item.name} className="testimonial-slide" aria-hidden={active !== index}>
                  <TestimonialCard {...item} image="/avatar-example.svg" />
                </div>
              ))}
            </div>
          </div>
          <div className="carousel-controls">
            <button className="btn-wrapper" type="button" onClick={() => setActive((active + testimonials.length - 1) % testimonials.length)}>Anterior</button>
            <span>{active + 1} / {testimonials.length}</span>
            <button className="btn-wrapper" type="button" onClick={() => setActive((active + 1) % testimonials.length)}>Próximo</button>
            <button className="btn-wrapper" type="button" onClick={() => setPaused(!paused)} aria-pressed={paused}>{paused ? 'Reproduzir' : 'Pausar'}</button>
          </div>
        </div>
      </section>
      <section id="pricing" className="container landing-section" aria-labelledby="pricing-title">
        <div className="section-heading">
          <h2 id="pricing-title">Planos</h2>
          <p>Modalidades ilustrativas. Consulte a equipe para conhecer a oferta e os valores disponíveis.</p>
        </div>
        <div className="even-columns gap-1.5">
          {[
            { name: 'Básico', description: 'Para começar a organizar seus estudos.', features: ['Objetivos de aprendizagem', 'Prática de inglês no dia a dia'] },
            { name: 'Essencial', description: 'Para dar continuidade ao aprendizado.', features: ['Desenvolvimento de habilidades', 'Prática de comunicação'] },
            { name: 'Premium', description: 'Para conversar sobre seus objetivos específicos.', features: ['Planejamento de estudos', 'Foco nas suas necessidades'] },
          ].map((plan) => (
            <article className={`landing-card pricing-card${plan.name === 'Premium' ? ' premium' : ''}`} key={plan.name}>
              <h3>{plan.name}</h3><p>{plan.description}</p>
              <p className="plan-price">Sob consulta</p>
              <ul>{plan.features.map((feature) => <li key={feature}><span aria-hidden="true">✓ </span>{feature}</li>)}</ul>
              <a className="btn-primary" href="#contact">Consultar plano</a>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
