import React, { useState } from 'react'
import InputField from '../components/InputField'
import axios from 'axios'

type FormState = { name: string; email: string; phone: string; position: string; resumeText: string }

export default function Apply() {
  const [form, setForm] = useState<FormState>({
    name: 'Test Lead',
    email: '',
    phone: '',
    position: '',
    resumeText: ''
  })
  const [errors, setErrors] = useState<Partial<FormState>>({})
  const [serverMsg, setServerMsg] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  function validate(): boolean {
    const e: Partial<FormState> = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Valid email required'
    if (!form.phone.match(/^[0-9+\-()\s]{7,20}$/)) e.phone = 'Valid phone required'
    if (!form.position.trim()) e.position = 'Position is required'
    if (form.resumeText.length > 20000) e.resumeText = 'Resume text too long'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setServerMsg(null)
    if (!validate()) return
    setLoading(true)
    try {
      const resp = await axios.post('http://localhost:4000/api/apply', form, { timeout: 10000 })
      setServerMsg('Applied successfully — id ' + resp.data.data.id)
      setForm({ ...form, resumeText: '' })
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
    <div className="bg-white p-6 rounded-lg shadow max-w-3xl mx-auto">
      <h2 className="text-xl font-bold mb-4">Apply Now</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField label="Name" name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
          <InputField label="Email" name="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} type="email" />
          <InputField label="Phone" name="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={errors.phone} placeholder="+91 9876543210" />
          <InputField label="Position you're applying for" name="position" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} error={errors.position} />
        </div>

        <InputField label="Paste resume / additional details (optional)" name="resumeText" value={form.resumeText} onChange={(e) => setForm({ ...form, resumeText: e.target.value })} error={errors.resumeText} textarea />

        <div className="flex items-center space-x-3">
          <button className="px-4 py-2 bg-orange-500 text-white rounded disabled:opacity-60" disabled={loading} type="submit">
            {loading ? 'Submitting...' : 'Submit Application'}
          </button>

          <button type="button" className="px-3 py-2 border rounded" onClick={() => {
            // Quick invalid test: force invalid phone
            setForm({ ...form, phone: 'invalid-phone', email: 'bademail' })
            setServerMsg('Pre-filled invalid email & phone for negative test; press Submit to see validation.')
          }}>Fill invalid</button>
        </div>

        {serverMsg ? <div className="mt-4 text-sm">{serverMsg}</div> : null}
      </form>
    </div>
  )
}
