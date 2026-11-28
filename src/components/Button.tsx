import '../styles/buttons.css'
import type { ButtonHTMLAttributes } from 'react'

interface IButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  text: string
  secondary?: boolean
}

export default function Button({ text, secondary, type = 'button', ...props }: IButtonProps) {
  return (
    <button {...props} type={type} className={secondary ? 'btn-secondary' : 'btn-primary'}>
      {text}
    </button>
  )
}
