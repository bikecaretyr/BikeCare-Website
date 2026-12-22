import logo from '@/assets/logo.png'
import { BUSINESS } from '@/shared/constants'

/** The whole logo with its lettering, on the white it was drawn for */
export function LogoFull({ className = '' }: { className?: string }) {
  return (
    <span className={`block rounded-xl bg-white p-3 ${className}`}>
      <img src={logo} alt={BUSINESS.name} width={640} height={642} className="h-auto w-full" />
    </span>
  )
}
