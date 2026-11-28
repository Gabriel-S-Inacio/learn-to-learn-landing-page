export interface ContactPayload {
  email: string
  message: string
  recaptchaToken: string
}

export async function sendContactEmail(data: ContactPayload) {
  const response = await fetch('/api/send-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  const body = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(typeof body?.error === 'string' ? body.error : 'Erro ao enviar mensagem. Tente novamente.')
  }
  if (typeof body?.message !== 'string') {
    throw new Error('Não foi possível confirmar o envio. Tente novamente mais tarde.')
  }
  return body.message as string
}
