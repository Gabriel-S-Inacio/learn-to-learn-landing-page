import net from 'node:net'
import tls from 'node:tls'
import http from 'node:http'
import https from 'node:https'
const deny = () => { throw new Error('Network disabled in automated tests') }
net.connect = net.createConnection = deny
tls.connect = deny
http.request = http.get = https.request = https.get = deny
globalThis.fetch = async () => { throw new Error('Unmocked fetch is forbidden') }
for (const key of ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'CONTACT_EMAIL', 'RECAPTCHA_SECRET_KEY', 'ALLOWED_ORIGIN']) delete process.env[key]
