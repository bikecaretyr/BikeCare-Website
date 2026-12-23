import { MessageCircle } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Field, toast } from '@/shared/ui'
import { whatsappLink } from '../whatsapp'

const EMPTY = { name: '', contact: '', message: '' }

const messageText = ({ name, contact, message }: typeof EMPTY) =>
  [message.trim(), name.trim() && `Name: ${name.trim()}`, contact.trim() && `Contact: ${contact.trim()}`]
    .filter(Boolean)
    .join('\n')

export function ContactForm() {
  const [form, setForm] = useState(EMPTY)
  const set = (field: keyof typeof EMPTY, value: string) => setForm(f => ({ ...f, [field]: value }))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!form.message.trim()) return toast('Please type a message', 'error')
    // The form keeps its text: the visitor still has to press send in WhatsApp
    window.open(whatsappLink(messageText(form)), '_blank', 'noopener')
  }

  return (
    <form className="card space-y-3 p-5 shadow-pop sm:p-8" onSubmit={submit}>
      <h3 className="display text-3xl">Send us a Message</h3>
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
      <Field label="Message" required>
        <textarea
          className="input resize-none"
          rows={4}
          placeholder="How can we help?"
          value={form.message}
          onChange={e => set('message', e.target.value)}
        />
      </Field>
      <button type="submit" className="btn-primary w-full">
        <MessageCircle size={18} aria-hidden />
        Send on WhatsApp
      </button>
    </form>
  )
}
