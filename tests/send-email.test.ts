import assert from 'node:assert/strict'
import { afterEach, beforeEach, mock, test } from 'node:test'
import nodemailer from 'nodemailer'
import { handler } from '../netlify/functions/send-email.ts'
import type { HandlerEvent, HandlerResponse } from '@netlify/functions'

const envKeys = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_SECURE', 'SMTP_USER', 'SMTP_PASS', 'CONTACT_EMAIL', 'ALLOWED_ORIGIN']
let previousEnv: Record<string, string | undefined>
beforeEach(() => {
  previousEnv = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]))
  for (const key of envKeys) delete process.env[key]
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
    body: JSON.stringify(body), isBase64Encoded: false, ...overrides,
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
  assert.ok(!result.body.includes('test-only'))
})

test('POST envia remetente autenticado, replyTo, texto e HTML escapado; suporta base64', async () => {
  configureSmtp()
  const sendMail = mock.fn(async () => ({ messageId: 'mock' }))
  const transport = mock.method(nodemailer, 'createTransport', () => ({ sendMail }))
  const body = Buffer.from(JSON.stringify({ email: ' visitor@example.com ', message: '<script>alert("x")</script>\nOlá & tchau' })).toString('base64')
  const result = await invoke({}, 'POST', { body, isBase64Encoded: true })
  assert.equal(result.statusCode, 200)
  const config = transport.mock.calls[0].arguments[0] as { auth: { user: string }; port: number }
  assert.equal(config.auth.user, 'sender@example.invalid')
  assert.equal(config.port, 587)
  const mail = sendMail.mock.calls[0].arguments[0] as unknown as nodemailer.SendMailOptions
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
  assert.ok(!result.body.includes('private SMTP details'))
})
