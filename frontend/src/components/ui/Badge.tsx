import type { ReactNode } from 'react'

type Tone = 'gray' | 'green' | 'amber' | 'red' | 'blue' | 'brand'

const toneClasses: Record<Tone, string> = {
  gray: 'bg-ink-100 text-ink-600',
  green: 'bg-emerald-100 text-emerald-700',
  amber: 'bg-amber-100 text-amber-800',
  red: 'bg-red-100 text-red-700',
  blue: 'bg-sky-100 text-sky-700',
  brand: 'bg-brand-100 text-brand-700',
}

export function Badge({ tone = 'gray', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${toneClasses[tone]}`}
    >
      {children}
    </span>
  )
}
