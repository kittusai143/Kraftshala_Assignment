import React, { useState } from 'react'
import InputField from '../components/InputField'
import axios from 'axios'

type FormState = { name: string; email: string; phone: string; message: string }

export default function Contact() {
  const [form, setForm] = useState<FormState>({
    name: 'Test Lead', // prefilled as assignment requires
    email: '',
    phone: '',
    message: ''
  })
  const [errors, setErrors] = useState<Partial<FormState>>({})
  const [serverMsg, setServerMsg] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  function validate(): boolean {
    const e: Partial<FormState> = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Valid email required'
    if (form.phone && !form.phone.match(/^[0-9+\-()\s]{7,20}$/)) e.phone = 'Valid phone required'
    if (!form.message.trim()) e.message = 'Message is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setServerMsg(null)
    if (!validate()) return
    setLoading(true)
    try {
      const resp = await axios.post('http://localhost:4000/api/contact', form, { timeout: 8000 })
      setServerMsg('Submitted successfully — id ' + resp.data.data.id)
      setForm({ ...form, message: '' })
    } catch (err: any) {
      if (err.response?.data?.errors) {
        setServerMsg('Server validation failed: ' + JSON.stringify(err.response.data.errors))
      } else {
        setServerMsg('Submission failed: ' + (err.message || 'unknown error'))
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow max-w-2xl mx-auto">
      <h2 className="text-xl font-bold mb-4">Get in touch</h2>
      <form onSubmit={handleSubmit} noValidate>
        <InputField label="Name" name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
        <InputField label="Email" name="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} type="email" />
        <InputField label="Phone (optional)" name="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={errors.phone} placeholder="+91 9876543210" />
        <InputField label="Message" name="message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} error={errors.message} textarea />
        <div className="flex items-center space-x-3">
          <button className="px-4 py-2 bg-indigo-600 text-white rounded disabled:opacity-60" disabled={loading} type="submit">
            {loading ? 'Sending...' : 'Submit'}
          </button>
          <button type="button" className="px-3 py-2 border rounded" onClick={() => {
            // Quick test action: fill long inputs to test edge cases
            setForm({
              name: 'Test Lead',
              email: `longtest+${Math.random().toString(36).slice(2)}@example.com`,
              phone: '+1-234-567-8900',
              message: 'x'.repeat(4000) // long message
            });
            setErrors({});
            setServerMsg('Filled long test data — press Submit to send');
          }}>Fill long test data</button>
        </div>
        {serverMsg ? <div className="mt-4 text-sm">{serverMsg}</div> : null}
      </form>
    </div>
  )
}
