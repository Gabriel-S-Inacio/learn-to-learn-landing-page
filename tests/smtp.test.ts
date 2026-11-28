import assert from 'node:assert/strict'
import { createServer } from 'node:net'
import type { Socket } from 'node:net'
import { test } from 'node:test'
import { handler } from '../netlify/functions/send-email.ts'
import type { HandlerEvent } from '@netlify/functions'

test('envio SMTP completo usa somente um servidor local de teste', { timeout: 20000 }, async () => {
  const sockets = new Set<Socket>()
  let received = ''
  const server = createServer((socket) => {
    sockets.add(socket)
    socket.on('close', () => sockets.delete(socket))
    socket.setEncoding('utf8')
    socket.write('220 localhost ESMTP test\r\n')
    let buffer = ''
    let inData = false
    socket.on('data', (chunk) => {
      buffer += chunk
      let index: number
      while ((index = buffer.indexOf('\r\n')) !== -1) {
        const line = buffer.slice(0, index)
        buffer = buffer.slice(index + 2)
        if (inData) {
          if (line === '.') { inData = false; socket.write('250 Message accepted\r\n') }
          else received += `${line}\r\n`
        } else if (/^EHLO|^HELO/.test(line)) socket.write('250-localhost\r\n250 AUTH PLAIN\r\n')
        else if (line.startsWith('AUTH')) socket.write('235 Authentication successful\r\n')
        else if (line === 'DATA') { inData = true; socket.write('354 End with dot\r\n') }
        else if (line === 'QUIT') socket.end('221 Bye\r\n')
        else socket.write('250 OK\r\n')
      }
    })
  })
  const keys = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_SECURE', 'SMTP_USER', 'SMTP_PASS', 'CONTACT_EMAIL', 'ALLOWED_ORIGIN']
  const original = Object.fromEntries(keys.map((key) => [key, process.env[key]]))
  try {
    await new Promise<void>((resolve, reject) => {
      server.once('error', reject)
      server.listen(0, '127.0.0.1', resolve)
    })
    Object.assign(process.env, {
      SMTP_HOST: '127.0.0.1', SMTP_PORT: String((server.address() as { port: number }).port),
      SMTP_SECURE: 'false', SMTP_USER: 'sender@example.invalid', SMTP_PASS: 'local-test-only',
      CONTACT_EMAIL: 'contact@example.invalid', ALLOWED_ORIGIN: '',
    })
    const result = await handler({ httpMethod: 'POST', headers: {}, isBase64Encoded: false,
      body: JSON.stringify({ email: 'visitor@example.invalid', message: 'SMTP integration test' }),
    } as HandlerEvent, {} as never)
    assert.equal(result?.statusCode, 200)
    assert.match(received, /Reply-To: visitor@example.invalid/i)
    assert.match(received, /To: contact@example.invalid/i)
    assert.match(received, /SMTP integration test/)
    assert.match(received, /Content-Type: multipart\/alternative/i)
  } finally {
    for (const socket of sockets) socket.destroy()
    if (server.listening) await new Promise<void>((resolve) => server.close(() => resolve()))
    for (const key of keys) {
      if (original[key] === undefined) delete process.env[key]
      else process.env[key] = original[key]
    }
  }
})
