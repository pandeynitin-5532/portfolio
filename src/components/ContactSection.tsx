import { type FormEvent, useState } from 'react'
import { ArrowUpRight, Check, Copy, Mail, RotateCcw, Send } from 'lucide-react'
import { portfolioData } from '../constants'

interface FormValues {
  name: string
  email: string
  subject: string
  message: string
}

interface FormErrors {
  name?: string
  email?: string
  message?: string
}

const INITIAL_VALUES: FormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}
  if (values.name.trim().length < 2) {
    errors.name = 'Please enter your name.'
  }
  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.'
  }
  if (values.message.trim().length < 10) {
    errors.message = 'Please write at least 10 characters.'
  }
  return errors
}

function buildMailtoUrl(values: FormValues, to: string) {
  const subject = values.subject.trim() || `Portfolio message from ${values.name.trim()}`
  const body = `${values.message.trim()}\n\n— ${values.name.trim()} (${values.email.trim()})`
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export default function ContactSection() {
  const copy = portfolioData.contact
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES)
  const [errors, setErrors] = useState<FormErrors>({})
  const [status, setStatus] = useState<'idle' | 'submitting' | 'sent' | 'fallback' | 'error'>('idle')
  const [copied, setCopied] = useState(false)
  const [mailtoHref, setMailtoHref] = useState('')

  const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(copy.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  const updateField = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }))
    if (key in errors) {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validate(values)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    const fallbackHref = buildMailtoUrl(values, copy.email)
    setMailtoHref(fallbackHref)

    if (!endpoint) {
      setStatus('fallback')
      return
    }

    setStatus('submitting')
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          subject: values.subject.trim() || 'Portfolio inquiry',
          message: values.message.trim(),
        }),
      })
      if (!response.ok) throw new Error('Request failed')
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  const handleReset = () => {
    setValues(INITIAL_VALUES)
    setErrors({})
    setStatus('idle')
  }

  return (
    <div className="contact-grid">
      <div className="contact-grid__info" data-scroll-reveal>
        <p className="section-eyebrow">{copy.eyebrow}</p>
        <h2 id="contact-title">{copy.title}</h2>
        <p className="contact-grid__subtitle">{copy.subtitle}</p>

        <div className="contact-email-card">
          <a className="contact-email-card__link" href={`mailto:${copy.email}`}>
            <span className="contact-email-card__icon" aria-hidden="true">
              <Mail size={16} />
            </span>
            <span className="contact-email-card__text">{copy.email}</span>
            <ArrowUpRight size={16} className="contact-email-card__arrow" aria-hidden="true" />
          </a>
          <button
            type="button"
            className="copy-email-btn"
            onClick={handleCopyEmail}
            aria-label={copied ? copy.copiedEmailLabel : copy.copyEmailLabel}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? copy.copiedEmailLabel : copy.copyEmailLabel}</span>
          </button>
        </div>
      </div>

      <div className="contact-form-wrap" data-scroll-reveal>
        {status === 'sent' || status === 'fallback' ? (
          <div className="contact-result" role="status" aria-live="polite">
            <div className="contact-result__badge">
              <Check size={18} aria-hidden="true" />
            </div>
            <h3>{copy.form.successTitle}</h3>
            <p>{status === 'sent' ? copy.form.successSent : copy.form.successFallback}</p>
            <div className="contact-result__actions">
              {status === 'fallback' && mailtoHref && (
                <a className="button button--accent" href={mailtoHref}>
                  {copy.form.openMailLabel}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              )}
              <button type="button" className="button button--ghost" onClick={handleReset}>
                <RotateCcw size={14} aria-hidden="true" />
                {copy.form.resetLabel}
              </button>
            </div>
          </div>
        ) : (
          <form className="contact-form" onSubmit={handleSubmit} noValidate>
            <div className="contact-form__row">
              <label className="field">
                <span className="field__label">{copy.form.nameLabel}</span>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder={copy.form.namePlaceholder}
                  value={values.name}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'contact-name-error' : undefined}
                  onChange={(e) => updateField('name', e.currentTarget.value)}
                />
                {errors.name && (
                  <span className="field__error" id="contact-name-error" role="alert">
                    {errors.name}
                  </span>
                )}
              </label>

              <label className="field">
                <span className="field__label">{copy.form.emailLabel}</span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder={copy.form.emailPlaceholder}
                  value={values.email}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'contact-email-error' : undefined}
                  onChange={(e) => updateField('email', e.currentTarget.value)}
                />
                {errors.email && (
                  <span className="field__error" id="contact-email-error" role="alert">
                    {errors.email}
                  </span>
                )}
              </label>
            </div>

            <label className="field">
              <span className="field__label">{copy.form.subjectLabel}</span>
              <input
                type="text"
                name="subject"
                placeholder={copy.form.subjectPlaceholder}
                value={values.subject}
                onChange={(e) => updateField('subject', e.currentTarget.value)}
              />
            </label>

            <label className="field">
              <span className="field__label-row">
                <span className="field__label">{copy.form.messageLabel}</span>
                <span className="field__count">{values.message.length}/1000</span>
              </span>
              <textarea
                name="message"
                rows={4}
                maxLength={1000}
                placeholder={copy.form.messagePlaceholder}
                value={values.message}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'contact-message-error' : undefined}
                onChange={(e) => updateField('message', e.currentTarget.value)}
              />
              {errors.message && (
                <span className="field__error" id="contact-message-error" role="alert">
                  {errors.message}
                </span>
              )}
            </label>

            {status === 'error' && (
              <div className="contact-error-banner" role="alert">
                <span>{copy.form.errorGeneric}</span>
                {mailtoHref && (
                  <a href={mailtoHref}>
                    {copy.form.openMailLabel} <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                )}
              </div>
            )}

            <button
              type="submit"
              className="button button--accent contact-submit"
              disabled={status === 'submitting'}
            >
              <span>{status === 'submitting' ? copy.form.sendingLabel : copy.form.submitLabel}</span>
              <Send size={15} aria-hidden="true" />
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
