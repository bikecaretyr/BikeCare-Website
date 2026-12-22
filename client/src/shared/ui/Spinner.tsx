export function Spinner({ size = 'md', className = '' }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const s = { sm: 'w-4 h-4', md: 'w-5 h-5', lg: 'w-9 h-9' }[size]
  return (
    <div
      className={`${s} shrink-0 animate-spin rounded-full border-2 border-border-strong border-t-brand ${className}`}
    />
  )
}
