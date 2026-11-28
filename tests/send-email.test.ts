import assert from 'node:assert/strict'
import { afterEach, beforeEach, mock, test } from 'node:test'
import nodemailer from 'nodemailer'
import type { SendMailOptions } from 'nodemailer'
import { handler } from '../netlify/functions/send-email.ts'
import type { HandlerEvent, HandlerResponse } from '@netlify/functions'

const envKeys = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_SECURE', 'SMTP_USER', 'SMTP_PASS', 'CONTACT_EMAIL', 'ALLOWED_ORIGIN', 'RECAPTCHA_SECRET_KEY', 'NODE_ENV', 'CONTEXT']
let previousEnv: Record<string, string | undefined>
beforeEach(() => {
  previousEnv = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]))
  for (const key of envKeys) delete process.env[key]
  process.env.NODE_ENV = 'test'
  process.env.RECAPTCHA_SECRET_KEY = 'unit-test-secret'
  mock.method(globalThis, 'fetch', async () => Response.json({ success: true, hostname: 'localhost' }))
  mock.method(nodemailer, 'createTransport', () => { throw new Error('Unmocked SMTP is forbidden') })
})
afterEach(() => {
  mock.restoreAll()
  for (const key of envKeys) {
    if (previousEnv[key] === undefined) delete process.env[key]
    else process.env[key] = previousEnv[key]
  }
})

async function invoke(body: unknown = {}, method = 'POST', overrides: Partial<HandlerEvent> = {}) {
  return await handler({
    httpMethod: method, headers: { origin: 'http://localhost:8888' },
    body: JSON.stringify(body && typeof body === 'object' && !Array.isArray(body) ? { recaptchaToken: 'unit-token', ...body } : body), isBase64Encoded: false, ...overrides,
  } as HandlerEvent, {} as never, () => {}) as HandlerResponse
}

function configureSmtp() {
  Object.assign(process.env, {
    SMTP_HOST: 'smtp.example.invalid', SMTP_PORT: '587', SMTP_SECURE: 'false',
    SMTP_USER: 'sender@example.invalid', SMTP_PASS: 'test-only', CONTACT_EMAIL: 'contact@example.invalid',
  })
}

test('OPTIONS retorna 204 e CORS; GET retorna 405 com Allow', async () => {
  const preflight = await invoke({}, 'OPTIONS')
  assert.equal(preflight.statusCode, 204)
  assert.equal(preflight.body, '')
  assert.equal(preflight.headers?.['Access-Control-Allow-Origin'], 'http://localhost:8888')
  const get = await invoke({}, 'GET')
  assert.equal(get.statusCode, 405)
  assert.equal(get.headers?.Allow, 'POST, OPTIONS')
})

test('origem configurada rejeita outras origens e permite a origem correta', async () => {
  process.env.ALLOWED_ORIGIN = 'https://example.invalid'
  assert.equal((await invoke()).statusCode, 403)
  assert.equal((await invoke({}, 'OPTIONS', { headers: { origin: 'https://example.invalid' } })).statusCode, 204)
})

test('JSON malformado retorna 400', async () => {
  assert.equal((await invoke({}, 'POST', { body: '{' })).statusCode, 400)
})

test('campos ausentes, tipos incorretos, JSON primitivo e e-mail inválido retornam 422', async () => {
  for (const payload of [null, [], 3, 'text', {}, { email: 123, message: 'x' }, { email: 'a@b.com', message: {} }, { email: ' ', message: 'x' }, { email: 'invalid', message: 'x' }, { email: 'a@b.com\r\nBcc: x@y.com', message: 'x' }, { email: 'a@b.com', message: ' '.repeat(10) }, { email: 'a@b.com', message: 'x'.repeat(5001) }]) {
    assert.equal((await invoke(payload)).statusCode, 422)
  }
})

test('SMTP ausente ou porta inválida retorna 500 sem expor configuração', async () => {
  const payload = { email: 'a@b.com', message: 'Olá' }
  assert.equal((await invoke(payload)).statusCode, 500)
  configureSmtp()
  process.env.SMTP_PORT = 'not-a-port'
  const result = await invoke(payload)
  assert.equal(result.statusCode, 500)
  assert.ok(result.body && !result.body.includes('test-only'))
})

test('POST envia remetente autenticado, replyTo, texto e HTML escapado; suporta base64', async () => {
  configureSmtp()
  const sendMail = mock.fn(async (mail: unknown) => { assert.ok(mail); return { messageId: 'mock' } })
  const transport = mock.method(nodemailer, 'createTransport', () => ({ sendMail }))
  const body = Buffer.from(JSON.stringify({ recaptchaToken: 'unit-token', email: ' visitor@example.com ', message: '<script>alert("x")</script>\nOlá & tchau' })).toString('base64')
  const result = await invoke({}, 'POST', { body, isBase64Encoded: true })
  assert.equal(result.statusCode, 200)
  const config = transport.mock.calls[0].arguments[0] as { auth: { user: string }; port: number }
  assert.equal(config.auth.user, 'sender@example.invalid')
  assert.equal(config.port, 587)
  const mail = sendMail.mock.calls[0].arguments[0] as SendMailOptions
  assert.equal(mail.replyTo, 'visitor@example.com')
  assert.equal(mail.to, 'contact@example.invalid')
  assert.equal((mail.from as { address: string }).address, 'sender@example.invalid')
  assert.ok(String(mail.text).includes('<script>'))
  assert.ok(!String(mail.html).includes('<script>'))
  assert.ok(String(mail.html).includes('&lt;script&gt;'))
  assert.ok(String(mail.html).includes('<br>'))
})

test('falha SMTP retorna 500 e não revela o erro interno', async () => {
  configureSmtp()
  mock.method(nodemailer, 'createTransport', () => ({ sendMail: async () => { throw new Error('private SMTP details') } }))
  const result = await invoke({ email: 'a@b.com', message: 'Olá' })
  assert.equal(result.statusCode, 500)
  assert.ok(result.body && !result.body.includes('private SMTP details'))
})


test('token ausente, vazio ou excessivo bloqueia antes de Google e SMTP', async () => {
  const fetch = mock.method(globalThis, 'fetch', async () => { throw new Error('Must not contact Google') })
  const transport = mock.method(nodemailer, 'createTransport', () => { throw new Error('Must not contact SMTP') })
  for (const recaptchaToken of [undefined, '', ' ', 5, 'x'.repeat(4097)]) {
    assert.equal((await invoke({ email: 'a@b.com', message: 'Ol?', recaptchaToken })).statusCode, 422)
  }
  assert.equal(fetch.mock.callCount(), 0)
  assert.equal(transport.mock.callCount(), 0)
})

test('segredo ausente bloqueia sem acessar Google ou SMTP', async () => {
  delete process.env.RECAPTCHA_SECRET_KEY
  const fetch = mock.method(globalThis, 'fetch', async () => { throw new Error('No network') })
  assert.equal((await invoke({ email: 'a@b.com', message: 'Ol?' })).statusCode, 503)
  assert.equal(fetch.mock.callCount(), 0)
})

test('reCAPTCHA inválido, expirado ou hostname divergente impede criar transporte SMTP', async () => {
  configureSmtp()
  const transport = mock.method(nodemailer, 'createTransport', () => { throw new Error('No SMTP') })
  for (const response of [{ success: false, 'error-codes': ['timeout-or-duplicate'] }, { success: true, hostname: 'attacker.invalid' }, { success: true }, { success: 'true' }, null]) {
    mock.method(globalThis, 'fetch', async () => Response.json(response))
    assert.equal((await invoke({ email: 'a@b.com', message: 'Ol?' })).statusCode, 403)
  }
  assert.equal(transport.mock.callCount(), 0)
})

test('falha HTTP, rede, timeout ou JSON do Google resulta em 503 sem SMTP', async () => {
  configureSmtp()
  const transport = mock.method(nodemailer, 'createTransport', () => { throw new Error('No SMTP') })
  for (const response of [new Response('Unavailable', { status: 503 }), new Response('not json')]) {
    mock.method(globalThis, 'fetch', async () => response)
    assert.equal((await invoke({ email: 'a@b.com', message: 'Ol?' })).statusCode, 503)
  }
  for (const error of [new Error('network'), new DOMException('timeout', 'TimeoutError')]) {
    mock.method(globalThis, 'fetch', async () => { throw error })
    assert.equal((await invoke({ email: 'a@b.com', message: 'Ol?' })).statusCode, 503)
  }
  assert.equal(transport.mock.callCount(), 0)
})

test('produção exige origem e segredo real; não há bypass de reCAPTCHA', async () => {
  process.env.NODE_ENV = 'production'
  assert.equal((await invoke()).statusCode, 503)
  process.env.ALLOWED_ORIGIN = 'not-a-url'
  assert.equal((await invoke()).statusCode, 503)
  process.env.ALLOWED_ORIGIN = 'https://example.invalid'
  process.env.RECAPTCHA_SECRET_KEY = '6LeIxAcT-official-test-key'
  assert.equal((await invoke({ email: 'a@b.com', message: 'Ol?' }, 'POST', { headers: { origin: 'https://example.invalid' } })).statusCode, 503)
})

test('sem origem configurada rejeita sites externos e permite somente CORS local', async () => {
  assert.equal((await invoke({}, 'OPTIONS', { headers: { origin: 'https://attacker.invalid' } })).statusCode, 403)
})

test('verificação envia segredo somente no corpo HTTPS e antes do transporte', async () => {
  configureSmtp()
  const order: string[] = []
  const fetch = mock.method(globalThis, 'fetch', async () => { order.push('captcha'); return Response.json({ success: true, hostname: 'localhost' }) })
  mock.method(nodemailer, 'createTransport', () => { order.push('transport'); return { sendMail: async () => ({}) } })
  assert.equal((await invoke({ email: 'a@b.com', message: 'Ol?' })).statusCode, 200)
  assert.deepEqual(order, ['captcha', 'transport'])
  const [url, options] = fetch.mock.calls[0].arguments as unknown as [string, RequestInit]
  assert.equal(url, 'https://www.google.com/recaptcha/api/siteverify')
  assert.equal(options.method, 'POST')
  const body = options.body as URLSearchParams
  assert.equal(body.get('secret'), 'unit-test-secret')
  assert.equal(body.get('response'), 'unit-token')
})
