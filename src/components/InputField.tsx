import React from 'react'

type Props = {
  label: string
  name: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
  error?: string | null
  type?: string
  placeholder?: string
  textarea?: boolean
}

export default function InputField({ label, name, value, onChange, error, type = 'text', placeholder = '', textarea = false }: Props) {
  const baseClass = 'w-full rounded-md border p-2 focus:outline-none focus:ring-2 focus:ring-indigo-400'
  return (
    <div className="mb-4">
      <label className="block mb-1 font-medium">{label}</label>
      {textarea ? (
        <textarea name={name} value={value} onChange={onChange} placeholder={placeholder} className={`${baseClass} h-28`} />
      ) : (
        <input name={name} type={type} value={value} onChange={onChange} placeholder={placeholder} className={baseClass} />
      )}
      {error ? <div className="text-sm text-red-600 mt-1">{error}</div> : null}
    </div>
  )
}
