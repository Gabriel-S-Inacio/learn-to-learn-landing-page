import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import Button from './Button'
import { sendContactEmail } from '../services/contact'

export default function ContactForm() {
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState('')
  const submitting = useRef(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    const form = event.currentTarget
    const data = new FormData(form)
    const email = String(data.get('email') ?? '').trim()
    const message = String(data.get('message') ?? '').trim()
    if (!email || !message) {
      setStatus('Preencha seu e-mail e sua mensagem.')
      return
    }
    submitting.current = true
    setSending(true)
    setStatus('Enviando mensagem…')
    try {
      setStatus(await sendContactEmail({ email, message }))
      form.reset()
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Não foi possível enviar. Tente novamente.')
    } finally {
      submitting.current = false
      setSending(false)
    }
  }

  return (
    <section id="contact" className="container landing-section" aria-labelledby="contact-title">
      <div className="section-heading">
        <h2 id="contact-title">Vamos conversar?</h2>
        <p>Conte como podemos ajudar você a aprender inglês.</p>
      </div>
      <form className="contact-form" onSubmit={handleSubmit} aria-busy={sending}>
        <label htmlFor="contact-email">Seu e-mail</label>
        <input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} disabled={sending} />
        <label htmlFor="contact-message">Mensagem</label>
        <textarea id="contact-message" name="message" required maxLength={5000} rows={6} disabled={sending} />
        <Button type="submit" text={sending ? 'Enviando…' : 'Enviar mensagem'} disabled={sending} />
        <p role="status" aria-live="polite">{status}</p>
      </form>
    </section>
  )
}
