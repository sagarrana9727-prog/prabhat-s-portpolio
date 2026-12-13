import { useEffect, useState } from 'react'
import {
  ArrowUpRight,
  Check,
  Download,
  ExternalLink,
  Mail,
  Phone,
  Printer,
  Send,
  X,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { usePortfolio } from '../context/portfolioStore'

export function GitHubIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  )
}

function LinkedInIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  )
}

function InstagramIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  )
}

const socialIconMap = {
  email: Mail,
  phone: Phone,
  github: GitHubIcon,
  linkedin: LinkedInIcon,
  instagram: InstagramIcon,
}

export function SocialLinks({ className = '', showPending = true }) {
  const { data } = usePortfolio()
  const items = showPending
    ? data.socialLinks
    : data.socialLinks.filter(item => Boolean(item.url))

  return (
    <div className={`social-links ${className}`} aria-label="Social and direct links">
      {items.map(item => {
        const Icon = socialIconMap[item.id] || ExternalLink
        if (!item.url) {
          return (
            <span
              key={item.id}
              className="social-pill social-pill-placeholder"
              title={`${item.label}: add URL via portfolioData.js or /admin`}
            >
              <Icon size={14} strokeWidth={1.6} />
              <span>{item.label}</span>
              <small>{item.id === 'phone' ? 'PRIVATE' : 'ADD URL'}</small>
            </span>
          )
        }
        const isExternal = item.url.startsWith('http')
        return (
          <a
            key={item.id}
            className="social-pill"
            href={item.url}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
          >
            <Icon size={14} strokeWidth={1.6} />
            <span>{item.label}</span>
            <ArrowUpRight size={12} />
          </a>
        )
      })}
    </div>
  )
}

export function Testimonials({ Reveal }) {
  const { data } = usePortfolio()
  const testimonials = data.testimonials.filter(item => !item.placeholder)

  if (!testimonials.length) return null

  return (
    <section id="testimonials" className="section testimonials">
      <div className="section-head">
        <div>
          <p className="kicker">TESTIMONIALS</p>
          <h2>Notes from<br /><em>collaborators.</em></h2>
        </div>
      </div>
      <div className="testimonials-grid">
        {testimonials.map((item, index) => (
          <Reveal key={item.id || index} delay={index * 0.06}>
            <article className="testimonial-card">
              <div className="testimonial-top">
                <span className="kicker">COLLABORATOR NOTE</span>
              </div>
              <blockquote>“{item.quote}”</blockquote>
              <div className="testimonial-author">
                <strong>{item.author}</strong>
                <span>{item.role}</span>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

export function ContactForm() {
  const { data } = usePortfolio()
  const [form, setForm] = useState({ name: '', email: '', subject: 'Shopify Storefront Inquiry', message: '' })
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleChange = event => {
    const { name, value } = event.target
    setForm(prev => ({ ...prev, [name]: value }))
    if (error) setError('')
    if (submitted) setSubmitted(false)
  }

  const handleSubmit = event => {
    event.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError('Please fill in your name, email address, and project message.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.')
      return
    }

    const body = `Name: ${form.name.trim()}\nEmail: ${form.email.trim()}\n\n${form.message.trim()}`
    const mailtoUrl = `mailto:${data.siteConfig.email}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(body)}`
    setSubmitted(true)
    window.location.href = mailtoUrl
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate aria-label="Send a direct message">
      <div className="contact-form-head">
        <span className="kicker">DIRECT INQUIRY FORM</span>
        <span>OPENS YOUR MAIL CLIENT WITH STRUCTURED DETAILS</span>
      </div>
      <div className="contact-form-grid">
        <label className="form-field">
          <span>NAME *</span>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Your full name"
            autoComplete="name"
            required
          />
        </label>
        <label className="form-field">
          <span>EMAIL *</span>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </label>
      </div>
      <label className="form-field">
        <span>PROJECT TOPIC</span>
        <select name="subject" value={form.subject} onChange={handleChange}>
          <option value="Shopify Storefront Inquiry">Shopify Storefront Inquiry</option>
          <option value="Custom Liquid / App Integration">Custom Liquid / App Integration</option>
          <option value="AI Prompting & Creative Content">AI Prompting & Creative Content</option>
          <option value="Frontend / Web Project">Frontend / Web Project</option>
          <option value="Full-Time / Freelance Opportunity">Full-Time / Freelance Opportunity</option>
        </select>
      </label>
      <label className="form-field">
        <span>MESSAGE *</span>
        <textarea
          name="message"
          rows={4}
          value={form.message}
          onChange={handleChange}
          placeholder="Share a brief overview of your store, project goals, or opportunity..."
          required
        />
      </label>
      {error && <p className="form-status form-error" role="alert">{error}</p>}
      {submitted && (
        <p className="form-status form-success" role="status">
          <Check size={14} /> Message prepared for {data.siteConfig.email}. If your mail client did not open, use the email link in the contact section.
        </p>
      )}
      <button type="submit" className="button button-primary contact-submit">
        Send message <Send size={15} />
      </button>
    </form>
  )
}

export function ResumeModal({ onClose }) {
  const { data } = usePortfolio()
  const { siteConfig, experience, education, skills, featuredProjects } = data

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    const closeOnEscape = event => {
      if (event.key === 'Escape') onClose()
    }
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [onClose])

  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}
    >
      <motion.section
        className="modal resume-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Resume preview and print"
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 24 }}
        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      >
        <button className="modal-close" type="button" aria-label="Close resume preview" onClick={onClose}>
          <X size={19} />
        </button>

        <div className="resume-toolbar">
          <p className="kicker">CURRICULUM VITAE / PRINTABLE VIEW</p>
          <div className="resume-actions">
            <button type="button" className="button button-primary" onClick={() => window.print()}>
              Save / Print PDF <Printer size={15} />
            </button>
            {siteConfig.resumeUrl && (
              <a
                className="button button-outline"
                href={siteConfig.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                download
              >
                External PDF <Download size={15} />
              </a>
            )}
          </div>
        </div>

        <article className="resume-sheet">
          <header className="resume-head">
            <div>
              <h2>{siteConfig.name}</h2>
              <p className="resume-role">{siteConfig.role}</p>
            </div>
            <div className="resume-contact-meta">
              <span>{siteConfig.fullLocation}</span>
              <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
              <span>Phone number shared on request</span>
            </div>
          </header>

          <section className="resume-block">
            <h3>Summary</h3>
            <p>{siteConfig.aboutSummary}</p>
          </section>

          <section className="resume-block">
            <h3>Experience</h3>
            {experience.map(item => (
              <div key={item.id} className="resume-entry">
                <div className="resume-entry-top">
                  <strong>{item.company} — {item.role}</strong>
                  <span>{item.dateLabel} {item.year} · {item.location}</span>
                </div>
                <p>{item.summary}</p>
              </div>
            ))}
          </section>

          <section className="resume-block">
            <h3>Projects</h3>
            {featuredProjects.map(project => (
              <div key={project.id} className="resume-entry">
                <div className="resume-entry-top">
                  <strong>{project.title}</strong>
                  <span>{project.duration}</span>
                </div>
                <p>{project.summary}</p>
              </div>
            ))}
          </section>

          <section className="resume-block">
            <h3>Expertise</h3>
            <div className="resume-skills-list">
              {skills.map(group => (
                <p key={group.number}>
                  <strong>{group.category}:</strong> {group.items.join(', ')}
                </p>
              ))}
            </div>
          </section>

          <section className="resume-block">
            <h3>Education</h3>
            {education.map(edu => (
              <div key={edu.id} className="resume-entry-top">
                <span><strong>{edu.degree}</strong> — {edu.school}</span>
                <span>{edu.year} ({edu.score})</span>
              </div>
            ))}
          </section>
        </article>
      </motion.section>
    </motion.div>
  )
}
