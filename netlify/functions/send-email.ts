import type { Handler } from '@netlify/functions'
import nodemailer from 'nodemailer'

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]!)

export const handler: Handler = async (event) => {
  const origin = event.headers.origin ?? event.headers.Origin ?? ''
  const allowedOrigin = process.env.ALLOWED_ORIGIN ?? ''
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': allowedOrigin || origin,
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
    'Cache-Control': 'no-store',
  }
  const respond = (statusCode: number, body: object) => ({
    statusCode, headers, body: JSON.stringify(body),
  })

  if (allowedOrigin && origin && origin !== allowedOrigin) {
    return respond(403, { error: 'Origem não permitida.' })
  }
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers, body: '' }
  if (event.httpMethod !== 'POST') {
    return { ...respond(405, { error: 'Método não permitido.' }), headers: { ...headers, Allow: 'POST, OPTIONS' } }
  }

  let payload: unknown
  try {
    const body = event.isBase64Encoded
      ? Buffer.from(event.body ?? '', 'base64').toString('utf8')
      : event.body ?? '{}'
    payload = JSON.parse(body)
  } catch {
    return respond(400, { error: 'Body inválido.' })
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return respond(422, { error: 'Campos obrigatórios: email, message.' })
  }
  const data = payload as Record<string, unknown>
  if (typeof data.email !== 'string' || typeof data.message !== 'string' || !data.email.trim() || !data.message.trim()) {
    return respond(422, { error: 'Campos obrigatórios: email, message.' })
  }
  const email = data.email.trim()
  const message = data.message.trim()
  if (email.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) {
    return respond(422, { error: 'E-mail inválido.' })
  }
  if (message.length > 5000) return respond(422, { error: 'A mensagem deve ter até 5000 caracteres.' })

  const { SMTP_HOST, SMTP_USER, SMTP_PASS, CONTACT_EMAIL } = process.env
  const port = Number(process.env.SMTP_PORT ?? 587)
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !CONTACT_EMAIL || !Number.isInteger(port) || port < 1 || port > 65535) {
    return respond(500, { error: 'Serviço de e-mail indisponível. Tente novamente mais tarde.' })
  }
  try {
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: process.env.SMTP_SECURE === 'true',
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    })
    await transporter.sendMail({
      from: { name: 'Learn to Learn English', address: SMTP_USER },
      replyTo: email,
      to: CONTACT_EMAIL,
      subject: '[Learn to Learn] Nova mensagem Landing Page',
      text: `E-mail: ${email}\n\n${message}`,
      html: `<h2>Nova mensagem de contato</h2><p><strong>E-mail:</strong> ${escapeHtml(email)}</p><p>${escapeHtml(message).replace(/\r?\n/g, '<br>')}</p>`,
    })
    return respond(200, { message: 'E-mail enviado com sucesso.' })
  } catch {
    return respond(500, { error: 'Falha ao enviar o e-mail. Tente novamente mais tarde.' })
  }
}
