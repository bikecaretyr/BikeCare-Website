import { Spinner } from './Spinner'

export function PageLoader() {
  return (
    <div role="status" className="flex h-full min-h-screen items-center justify-center bg-bg">
      <Spinner size="lg" />
      <span className="sr-only">Loading</span>
    </div>
  )
}
