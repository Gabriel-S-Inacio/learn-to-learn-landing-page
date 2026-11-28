import assert from 'node:assert/strict'
import { afterEach, mock, test } from 'node:test'
import nodemailer from 'nodemailer'
import { handler } from '../netlify/functions/send-email.ts'
import type { HandlerEvent } from '@netlify/functions'

afterEach(() => mock.restoreAll())

test('SMTP e reCAPTCHA utilizam exclusivamente mocks, sem servidor de teste', async () => {
  const original = { ...process.env }
  try {
    Object.assign(process.env, { NODE_ENV: 'test', CONTEXT: '', ALLOWED_ORIGIN: '', RECAPTCHA_SECRET_KEY: 'unit-secret', SMTP_HOST: 'smtp.example.invalid', SMTP_PORT: '587', SMTP_SECURE: 'false', SMTP_USER: 'sender@example.invalid', SMTP_PASS: 'unit-password', CONTACT_EMAIL: 'recipient@example.invalid' })
    mock.method(globalThis, 'fetch', async () => Response.json({ success: true, hostname: 'localhost' }))
    const sendMail = mock.fn(async () => ({ messageId: 'mock-only' }))
    mock.method(nodemailer, 'createTransport', () => ({ sendMail }))
    const response = await handler({ httpMethod: 'POST', headers: {}, body: JSON.stringify({ email: 'visitor@example.invalid', message: 'Mock-only check', recaptchaToken: 'unit-token' }), isBase64Encoded: false } as HandlerEvent, {} as never)
    assert.equal(response?.statusCode, 200)
    assert.equal(sendMail.mock.callCount(), 1)
  } finally {
    for (const key of Object.keys(process.env)) if (!(key in original)) delete process.env[key]
    Object.assign(process.env, original)
  }
})
