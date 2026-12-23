import type { ReactNode } from 'react'

export function Box({ label, value }: { label: string; value?: string }) {
  return (
    <div className="border border-black p-1 min-h-10">
      <div className="text-[9px] font-bold uppercase">{label}</div>
      <div className="text-sm font-semibold">{value || ''}</div>
    </div>
  )
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-3">
      <div className="bg-gray-200 border border-black text-center font-bold py-1">{title}</div>
      <div className="border-x border-b border-black p-2">{children}</div>
    </div>
  )
}

export function Check({ label }: { label: string }) {
  return (
    <label className="flex items-center gap-2">
      <span className="inline-block h-3 w-3 border border-black" />
      <span>{label}</span>
    </label>
  )
}

export function LineBox({ title }: { title: string }) {
  return (
    <div>
      <div className="font-bold mb-1">{title}</div>
      <div className="border border-black h-20" />
    </div>
  )
}

export function BigBlank({ title }: { title: string }) {
  return (
    <div>
      <div className="font-bold mb-1">{title}</div>
      <div className="border border-black h-24" />
    </div>
  )
}

export function Signature({ label }: { label: string }) {
  return (
    <div className="pt-6">
      <div className="border-t border-black text-center pt-1">{label}</div>
    </div>
  )
}
