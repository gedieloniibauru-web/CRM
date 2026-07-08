import type { HTMLAttributes } from 'react'

export const cardClasses = (className = '') =>
  `rounded-xl border border-ink-200/70 bg-white shadow-xs ${className}`

export function Card({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cardClasses(className)} {...props} />
}
