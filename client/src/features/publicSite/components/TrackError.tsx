interface TrackErrorProps {
  message: string
  /** Left out when searching again cannot help */
  onRetry?: () => void
}

export function TrackError({ message, onRetry }: TrackErrorProps) {
  return (
    <p role="alert" className="text-red-400 text-xs mt-3 text-center">
      {message}
      {onRetry && (
        <button type="button" className="ml-2 underline font-semibold" onClick={onRetry}>
          Retry
        </button>
      )}
    </p>
  )
}
