import type { InputHTMLAttributes } from 'react'
import type { FieldError } from 'react-hook-form'

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: FieldError
}

export function TextField({ label, error, id, name, className, ...props }: TextFieldProps) {
  const fieldId = id ?? name
  return (
    <div className="mb-4">
      <label htmlFor={fieldId} className="mb-1.5 block text-sm font-medium text-ink-700">
        {label}
      </label>
      <input
        id={fieldId}
        name={name}
        className={`w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 placeholder:text-ink-400 transition-shadow focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 ${className ?? ''}`}
        {...props}
      />
      {error && <p className="mt-1.5 text-sm text-red-600">{error.message}</p>}
    </div>
  )
}
