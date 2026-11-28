import assert from 'node:assert/strict'
import { afterEach, mock, test } from 'node:test'
import { sendContactEmail } from '../src/services/contact.ts'

afterEach(() => mock.restoreAll())
const payload = { email: 'visitor@example.com', message: 'Olá!', recaptchaToken: 'unit-token' }

test('frontend envia POST JSON para o alias e retorna confirmação', async () => {
  const request = mock.method(globalThis, 'fetch', async () => Response.json({ message: 'E-mail enviado com sucesso.' }))
  assert.equal(await sendContactEmail(payload), 'E-mail enviado com sucesso.')
  const [url, options] = request.mock.calls[0].arguments as unknown as [string, RequestInit]
  assert.equal(url, '/api/send-email')
  assert.equal(options.method, 'POST')
  assert.equal(options.body, JSON.stringify(payload))
  assert.deepEqual(options.headers, { 'Content-Type': 'application/json' })
})

test('frontend apresenta erro retornado pelo servidor', async () => {
  mock.method(globalThis, 'fetch', async () => Response.json({ error: 'E-mail inválido.' }, { status: 422 }))
  await assert.rejects(sendContactEmail(payload), /E-mail inválido/)
})

test('frontend não confirma envio ao receber HTML, JSON inesperado ou erro de rede', async () => {
  for (const response of [new Response('<html>Vite fallback</html>'), Response.json({}), new Response('Unavailable', { status: 500 })]) {
    mock.method(globalThis, 'fetch', async () => response)
    await assert.rejects(sendContactEmail(payload))
    mock.restoreAll()
  }
  mock.method(globalThis, 'fetch', async () => { throw new TypeError('Failed to fetch') })
  await assert.rejects(sendContactEmail(payload), /Failed to fetch/)
})
