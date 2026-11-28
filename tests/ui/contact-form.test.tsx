import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { ToastContainer } from 'react-toastify'
import ContactForm from '../../src/components/ContactForm'
import { sendContactEmail } from '../../src/services/contact'

vi.mock('../../src/services/contact', () => ({ sendContactEmail: vi.fn() }))

function mount() {
  const view = render(<><ContactForm /><ToastContainer limit={1} /></>)
  fireEvent.change(screen.getByLabelText('Seu e-mail'), { target: { value: 'visitor@example.invalid' } })
  fireEvent.change(screen.getByLabelText('Mensagem'), { target: { value: 'Quero aprender inglês.' } })
  return { ...view, form: view.container.querySelector('form')! }
}

describe('formulário com reCAPTCHA e notificações', () => {
  test('sem chave não carrega widget e bloqueia até mesmo submit programático', () => {
    vi.stubEnv('VITE_RECAPTCHA_SITE_KEY', '')
    const { form } = mount()
    expect(screen.queryByTestId('captcha-mock')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Enviar mensagem' })).toBeDisabled()
    fireEvent.submit(form)
    expect(sendContactEmail).not.toHaveBeenCalled()
  })

  test('sem token bloqueia; expiração e erro invalidam um token anterior', () => {
    const { form } = mount()
    fireEvent.submit(form)
    expect(sendContactEmail).not.toHaveBeenCalled()
    fireEvent.click(screen.getByText('Validar reCAPTCHA'))
    expect(screen.getByRole('button', { name: 'Enviar mensagem' })).toBeEnabled()
    fireEvent.click(screen.getByText('Expirar reCAPTCHA'))
    expect(screen.getByRole('button', { name: 'Enviar mensagem' })).toBeDisabled()
    fireEvent.click(screen.getByText('Validar reCAPTCHA'))
    fireEvent.click(screen.getByText('Falhar reCAPTCHA'))
    fireEvent.submit(form)
    expect(sendContactEmail).not.toHaveBeenCalled()
  })

  test('sucesso usa payload com token, limpa campos e apresenta somente um toast', async () => {
    vi.mocked(sendContactEmail).mockResolvedValue('Confirmação de teste')
    const { form } = mount()
    fireEvent.click(screen.getByText('Validar reCAPTCHA'))
    fireEvent.submit(form)
    fireEvent.submit(form)
    await waitFor(() => expect(form).toHaveAttribute('aria-busy', 'false'))
    expect(sendContactEmail).toHaveBeenCalledTimes(1)
    expect(sendContactEmail).toHaveBeenCalledWith({ email: 'visitor@example.invalid', message: 'Quero aprender inglês.', recaptchaToken: 'unit-token' })
    expect(screen.getByLabelText('Mensagem')).toHaveValue('')
    expect(document.querySelectorAll('.Toastify__toast--success')).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'Enviar mensagem' })).toBeDisabled()
  })

  test('erro preserva campos, apresenta toast de erro e exige novo token', async () => {
    vi.mocked(sendContactEmail).mockRejectedValue(new Error('Falha simulada'))
    const { form } = mount()
    fireEvent.click(screen.getByText('Validar reCAPTCHA'))
    fireEvent.submit(form)
    await waitFor(() => expect(form).toHaveAttribute('aria-busy', 'false'))
    expect(screen.getByLabelText('Mensagem')).toHaveValue('Quero aprender inglês.')
    expect(document.querySelectorAll('.Toastify__toast--error')).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'Enviar mensagem' })).toBeDisabled()
  })

  test('erros repetidos mantêm uma única notificação', async () => {
    const { form } = mount()
    fireEvent.submit(form)
    fireEvent.submit(form)
    await waitFor(() => expect(document.querySelectorAll('.Toastify__toast--error')).toHaveLength(1))
    expect(sendContactEmail).not.toHaveBeenCalled()
  })
})
