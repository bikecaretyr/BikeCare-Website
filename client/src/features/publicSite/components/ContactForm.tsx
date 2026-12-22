import { useState, type FormEvent } from 'react'
import { Field, toast } from '@/shared/ui'

const EMPTY = { name: '', contact: '', message: '' }

export function ContactForm() {
  const [form, setForm] = useState(EMPTY)
  const set = (field: keyof typeof EMPTY, value: string) => setForm(f => ({ ...f, [field]: value }))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    toast('Message sent! We will get back to you shortly.')
    setForm(EMPTY)
  }

  return (
    <form className="card p-6 space-y-3" onSubmit={submit}>
      <h3 className="font-heading text-lg font-semibold">Send us a Message</h3>
      <Field label="Name">
        <input
          className="input"
          autoComplete="name"
          placeholder="Your name"
          value={form.name}
          onChange={e => set('name', e.target.value)}
        />
      </Field>
      <Field label="Phone / Email">
        <input
          className="input"
          placeholder="Phone or email"
          value={form.contact}
          onChange={e => set('contact', e.target.value)}
        />
      </Field>
      <Field label="Message">
        <textarea
          className="input resize-none"
          rows={4}
          placeholder="How can we help?"
          value={form.message}
          onChange={e => set('message', e.target.value)}
        />
      </Field>
      <button type="submit" className="btn-primary w-full">
        Send Message
      </button>
    </form>
  )
}
