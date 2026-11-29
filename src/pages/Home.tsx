import { useEffect, useState } from 'react'
import Logo from '../assets/icons/logo-learn-to-learn.png'
import Button from '../components/Button'
import LandingSections from '../components/LandingSections'
import ContactForm from '../components/ContactForm'
import '../styles/header.css'
import '../styles/hero.css'
import '../styles/utility.css'

export default function Home() {
  const [showMobileMenu, setShowMobileMenu] = useState(false)

  useEffect(() => {
    if (!showMobileMenu) return
    const html = document.documentElement
    const previousOverflow = html.style.overflow
    const desktop = window.matchMedia('(min-width: 1280px)')
    const close = () => setShowMobileMenu(false)
    const handleKey = (event: KeyboardEvent) => { if (event.key === 'Escape') close() }
    html.style.overflow = 'hidden'
    desktop.addEventListener('change', close)
    window.addEventListener('keydown', handleKey)
    return () => {
      html.style.overflow = previousOverflow
      desktop.removeEventListener('change', close)
      window.removeEventListener('keydown', handleKey)
    }
  }, [showMobileMenu])

  const goToSection = (id: string) => {
    const section = document.getElementById(id)
    if (!section) return
    if (window.location.hash !== `#${id}`) window.history.pushState(null, '', `#${id}`)
    section.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start',
    })
  }
  const goToContact = () => goToSection('contact')
  const goToMethod = () => goToSection('solution')

  return (
    <>
      <header>
        <div className="container py-sm">
          <nav className="flex items-center justify-between" aria-label="Navegação principal">
            <a className="brand-link" href="#hero" aria-label="Learn to Learn English — início">
              <img
                className="brand-logo"
                src={Logo}
                alt="Learn to Learn English"
                width={2172}
                height={724}
              />
            </a>
            <div className="desktop-only">
              <ul className="flex gap-1">
                <li>
                  <a href="#hero">Início</a>
                </li>
                <li>
                  <a href="#solution">Nosso Método</a>
                </li>
                <li>
                  <a href="#testimonials">Depoimentos</a>
                </li>
                <li>
                  <a href="#pricing">Planos</a>
                </li>
                <li>
                  <a href="#contact">Contato</a>
                </li>
              </ul>
            </div>

            <div className="desktop-only">
              <div className="flex items-center">
                <a className="reverse-color ml-lg" aria-disabled="true">
                  Entrar
                </a>
                <Button text="Comece agora" onClick={goToContact} />
              </div>
            </div>

            <div className="mobile-menu">
              {showMobileMenu ? (
                <div className="mobile-menu-content" id="mobile-navigation">
                  <div className="container flex">
                    <ul onClick={(event) => {
                      if ((event.target as HTMLElement).closest('a[href]')) setShowMobileMenu(false)
                    }}>
                      <li>
                        <a href="#hero">Início</a>
                      </li>
                      <li>
                        <a href="#solution">Nosso Método</a>
                      </li>
                      <li>
                        <a href="#testimonials">Depoimentos</a>
                      </li>
                      <li>
                        <a href="#pricing">Planos</a>
                      </li>
                      <li>
                        <a href="#contact">Contato</a>
                      </li>
                      <li>
                        <a className="reverse-color" aria-disabled="true">
                          Entrar
                        </a>
                      </li>
                    </ul>
                    <button
                      type="button"
                      onClick={() => setShowMobileMenu(false)}
                      className="btn-wrapper"
                      aria-label="Fechar menu"
                      aria-controls="mobile-navigation"
                      aria-expanded="true"
                    >
                      Fechar menu
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowMobileMenu(true)}
                  className="btn-wrapper"
                  aria-label="Abrir menu"
                  aria-controls="mobile-navigation"
                  aria-expanded="false"
                >
                  Menu
                </button>
              )}
            </div>
          </nav>
        </div>
      </header>

      <main>
        <section id="hero">
          {/*
            Pendentes: rectangleTwo.png (somente desktop) e rectangleOne.png.
            Os elementos de imagem serão adicionados quando os exports do Figma estiverem disponíveis.
          */}
          <div className="container content">
            <p className="desktop-only">Aprenda inglês de verdade</p>
            <h1>Seu inglês evolui quando aprender faz sentido.</h1>
            <p>
              Descubra uma maneira mais clara, prática e eficiente de aprender inglês. Com o método
              Learn to Learn, você desenvolve suas habilidades passo a passo, conecta o aprendizado
              ao seu dia a dia e ganha confiança para se comunicar.
            </p>
            <div className="flex gap-1">
              <span>
                <Button text="Comece agora" onClick={goToContact} />
              </span>
              <span className="desktop-only">
                <Button text="Conheça o método" secondary onClick={goToMethod} />
              </span>
            </div>
          </div>
        </section>
        <LandingSections />
        <ContactForm />
      </main>
    </>
  )
}
