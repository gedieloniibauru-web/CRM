import type { ReactNode, SelectHTMLAttributes } from 'react'
import type { FieldError } from 'react-hook-form'

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  error?: FieldError
  children: ReactNode
}

export function SelectField({ label, error, id, name, className, children, ...props }: SelectFieldProps) {
  const fieldId = id ?? name
  return (
    <div className="mb-4">
      <label htmlFor={fieldId} className="mb-1.5 block text-sm font-medium text-ink-700">
        {label}
      </label>
      <select
        id={fieldId}
        name={name}
        className={`w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 transition-shadow focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 ${className ?? ''}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="mt-1.5 text-sm text-red-600">{error.message}</p>}
    </div>
  )
}
