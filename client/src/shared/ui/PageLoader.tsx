import { Spinner } from './Spinner'

export function PageLoader() {
  return (
    <div className="h-full min-h-screen flex items-center justify-center bg-[#090b10]">
      <Spinner size="lg" />
    </div>
  )
}
