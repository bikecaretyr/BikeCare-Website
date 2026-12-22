import mark from '@/assets/logo-mark.png'

/** The motorcycle from the logo. Its dark lines need the white tile on either theme */
export function LogoMark({ className = '' }: { className?: string }) {
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-md bg-white p-1 ${className}`}>
      <img src={mark} alt="" width={240} height={159} className="h-auto w-full" />
    </span>
  )
}
