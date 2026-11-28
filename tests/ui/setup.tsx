import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { toast } from 'react-toastify'

vi.mock('react-google-recaptcha', async () => {
  const React = await import('react')
  return {
    default: React.forwardRef(function CaptchaMock(props: {
      onChange: (value: string | null) => void
      onExpired: () => void
      onErrored: () => void
    }, ref) {
      React.useImperativeHandle(ref, () => ({ reset: () => props.onChange(null) }))
      return <div data-testid="captcha-mock">
        <button type="button" onClick={() => props.onChange('unit-token')}>Validar reCAPTCHA</button>
        <button type="button" onClick={props.onExpired}>Expirar reCAPTCHA</button>
        <button type="button" onClick={props.onErrored}>Falhar reCAPTCHA</button>
      </div>
    }),
  }
})

vi.mock('lottie-react', () => ({ LottieLight: () => <svg data-testid="lottie-mock" /> }))

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('Unmocked network is forbidden') }))
  vi.stubEnv('VITE_RECAPTCHA_SITE_KEY', 'unit-site-key')
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: vi.fn((query: string) => ({ matches: false, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
  })
})

afterEach(() => {
  toast.dismiss()
  toast.clearWaitingQueue()
  cleanup()
  vi.useRealTimers()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})
