import type { InputHTMLAttributes } from 'react'
import type { FieldError } from 'react-hook-form'

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: FieldError
}

export function TextField({ label, error, id, name, ...props }: TextFieldProps) {
  const fieldId = id ?? name
  return (
    <div className="mb-4">
      <label htmlFor={fieldId} className="block text-sm font-medium text-slate-700 mb-1">
        {label}
      </label>
      <input
        id={fieldId}
        name={name}
        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
        {...props}
      />
      {error && <p className="mt-1 text-sm text-red-600">{error.message}</p>}
    </div>
  )
}
