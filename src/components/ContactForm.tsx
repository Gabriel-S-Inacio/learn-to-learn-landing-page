import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import Button from './Button'
import ReCAPTCHA from 'react-google-recaptcha'
import { toast } from 'react-toastify'
import { sendContactEmail } from '../services/contact'

export default function ContactForm() {
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState('')
  const submitting = useRef(false)
  const captcha = useRef<ReCAPTCHA>(null)
  const [token, setToken] = useState<string | null>(null)
  const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY?.trim() ?? ''
  const configured = !!siteKey && !(import.meta.env.PROD && siteKey.startsWith('6LeIxAcT'))

  function notify(message: string, type: 'success' | 'error') {
    setStatus(message)
    const toastId = 'contact-feedback'
    if (toast.isActive(toastId)) toast.update(toastId, { render: message, type, autoClose: 5000 })
    else toast[type](message, { toastId })
  }

  function invalidateCaptcha(message: string) {
    setToken(null)
    notify(message, 'error')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    const form = event.currentTarget
    const data = new FormData(form)
    const email = String(data.get('email') ?? '').trim()
    const message = String(data.get('message') ?? '').trim()
    if (!email || !message) {
      notify('Preencha seu e-mail e sua mensagem.', 'error')
      return
    }
    if (!configured || !token) {
      notify(configured ? 'Confirme que você não é um robô.' : 'Contato indisponível: reCAPTCHA não configurado.', 'error')
      return
    }
    submitting.current = true
    setSending(true)
    setStatus('Enviando mensagem…')
    try {
      notify(await sendContactEmail({ email, message, recaptchaToken: token }), 'success')
      form.reset()
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Não foi possível enviar. Tente novamente.', 'error')
    } finally {
      setToken(null)
      captcha.current?.reset()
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
        {configured ? (
          <div className="captcha-widget" aria-disabled={sending}>
            <ReCAPTCHA ref={captcha} sitekey={siteKey} size="compact" hl="pt-BR"
              onChange={setToken}
              onExpired={() => invalidateCaptcha('A verificação expirou. Confirme o reCAPTCHA novamente.')}
              onErrored={() => invalidateCaptcha('Não foi possível carregar o reCAPTCHA. Tente novamente.')} />
          </div>
        ) : <p role="alert">Contato indisponível: reCAPTCHA não configurado.</p>}
        <Button type="submit" text={sending ? 'Enviando…' : 'Enviar mensagem'} disabled={sending || !configured || !token} />
        <p role="status" aria-live="polite">{status}</p>
      </form>
    </section>
  )
}
