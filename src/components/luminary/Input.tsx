import type { ChangeEvent } from 'react'

import { cn } from '@/lib/utils'

interface LuminaryInputProps {
  label: string
  className?: string
  type?: 'text' | 'email' | 'tel' | 'number' | 'password'
  value: string
  onChange: (e: ChangeEvent<HTMLInputElement>) => void
  placeholder?: string
  required?: boolean
  id?: string
}

export function LuminaryInput({
  label,
  className,
  type = 'text',
  value,
  onChange,
  placeholder,
  required,
  id,
}: LuminaryInputProps) {
  const inputId = id || label.toLowerCase().replace(/\s+/g, '-')

  return (
    <div className={cn('luminary-form-field', className)}>
      <label htmlFor={inputId} className="luminary-label">
        {label}
      </label>
      <input
        id={inputId}
        type={type}
        className="luminary-input"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
      />
    </div>
  )
}

interface LuminaryTextareaProps {
  label: string
  className?: string
  value: string
  onChange: (e: ChangeEvent<HTMLTextAreaElement>) => void
  placeholder?: string
  rows?: number
  required?: boolean
  id?: string
}

export function LuminaryTextarea({
  label,
  className,
  value,
  onChange,
  placeholder,
  rows = 3,
  required,
  id,
}: LuminaryTextareaProps) {
  const inputId = id || label.toLowerCase().replace(/\s+/g, '-')

  return (
    <div className={cn('luminary-form-field', className)}>
      <label htmlFor={inputId} className="luminary-label">
        {label}
      </label>
      <textarea
        id={inputId}
        className="luminary-textarea luminary-input"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        required={required}
      />
    </div>
  )
}

interface LuminarySelectProps {
  label: string
  className?: string
  value: string
  onChange: (e: ChangeEvent<HTMLSelectElement>) => void
  options: { value: string; label: string }[]
  required?: boolean
  id?: string
}

export function LuminarySelect({
  label,
  className,
  value,
  onChange,
  options,
  required,
  id,
}: LuminarySelectProps) {
  const selectId = id || label.toLowerCase().replace(/\s+/g, '-')

  return (
    <div className={cn('luminary-form-field', className)}>
      <label htmlFor={selectId} className="luminary-label">
        {label}
      </label>
      <select
        id={selectId}
        className="luminary-select"
        value={value}
        onChange={onChange}
        required={required}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  )
}
