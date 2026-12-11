import { useState } from 'react'
import {
  ArrowLeft,
  Check,
  Database,
  Download,
  Moon,
  Plus,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react'
import { BackgroundAudioToggle } from './BackgroundAudioToggle'
import { usePortfolio } from '../context/portfolioStore'

const ADMIN_TABS = [
  ['projects', 'Projects'],
  ['blogs', 'Blog Posts'],
  ['media', 'Media Gallery'],
  ['credentials', 'Certifications & Feedback'],
  ['settings', 'Profile & Social'],
  ['architecture', 'Backend Schema'],
]

const getNextSequenceNumber = items => String(
  items.reduce((highest, item) => Math.max(highest, Number.parseInt(item.number, 10) || 0), 0) + 1,
).padStart(2, '0')

export function AdminPage({ onNavigate, backgroundAudioStatus, onToggleBackgroundAudio }) {
  const {
    data,
    theme,
    toggleTheme,
    updateSiteConfig,
    updateCollection,
    resetAllData,
    exportJson,
    importJson,
  } = usePortfolio()

  const [tab, setTab] = useState('projects')
  const [statusMessage, setStatusMessage] = useState('')
  const [newProject, setNewProject] = useState({ title: '', category: 'WEB', summary: '', stack: '', liveUrl: '', githubUrl: '' })
  const [newPost, setNewPost] = useState({ title: '', topic: 'SHOPIFY', category: 'SHOPIFY / NOTES', excerpt: '', body: '' })
  const [newMedia, setNewMedia] = useState({ title: '', type: 'image', src: '', poster: '', alt: '' })
  const [newCert, setNewCert] = useState({ title: '', issuer: '', year: '', credentialUrl: '' })
  const [newTestimonial, setNewTestimonial] = useState({ author: '', role: '', quote: '' })

  const notify = msg => {
    setStatusMessage(msg)
    window.setTimeout(() => setStatusMessage(current => (current === msg ? '' : current)), 3200)
  }

  const go = (event, path) => {
    event.preventDefault()
    onNavigate(path)
  }

  const addProject = event => {
    event.preventDefault()
    if (!newProject.title.trim()) return
    const nextNumber = getNextSequenceNumber(data.featuredProjects)
    updateCollection('featuredProjects', prev => [
      ...prev,
      {
        id: `project-${Date.now()}`,
        number: nextNumber,
        category: newProject.category.trim().toUpperCase() || 'WEB',
        title: newProject.title.trim(),
        summary: newProject.summary.trim() || 'Project summary added via Admin dashboard.',
        role: 'Developer',
        team: 'Independent',
        duration: '2026',
        stack: newProject.stack.split(',').map(s => s.trim()).filter(Boolean),
        highlights: [],
        liveUrl: newProject.liveUrl.trim(),
        githubUrl: newProject.githubUrl.trim(),
        hasPhoneStage: false,
      },
    ])
    setNewProject({ title: '', category: 'WEB', summary: '', stack: '', liveUrl: '', githubUrl: '' })
    notify('Project added to portfolio store.')
  }

  const addBlogPost = event => {
    event.preventDefault()
    if (!newPost.title.trim() || !newPost.body.trim()) return
    const nextNumber = getNextSequenceNumber(data.journalPosts)
    updateCollection('journalPosts', prev => [
      ...prev,
      {
        id: `post-${Date.now()}`,
        number: nextNumber,
        topic: newPost.topic.trim().toUpperCase() || 'SHOPIFY',
        readTime: '2 MIN READ',
        category: newPost.category.trim().toUpperCase() || 'FIELD NOTES',
        title: newPost.title.trim(),
        excerpt: newPost.excerpt.trim() || newPost.body.trim().slice(0, 110),
        paragraphs: newPost.body.split('\n').map(p => p.trim()).filter(Boolean),
      },
    ])
    setNewPost({ title: '', topic: 'SHOPIFY', category: 'SHOPIFY / NOTES', excerpt: '', body: '' })
    notify('Blog post published locally.')
  }

  const addMediaItem = event => {
    event.preventDefault()
    if (!newMedia.title.trim() || !newMedia.src.trim()) return
    updateCollection('personalMedia', prev => [
      ...prev,
      {
        id: `media-${Date.now()}`,
        type: newMedia.type,
        title: newMedia.title.trim(),
        src: newMedia.src.trim(),
        poster: newMedia.poster.trim() || undefined,
        alt: newMedia.alt.trim() || newMedia.title.trim(),
      },
    ])
    setNewMedia({ title: '', type: 'image', src: '', poster: '', alt: '' })
    notify('Media item added to gallery.')
  }

  const addCertification = event => {
    event.preventDefault()
    if (!newCert.title.trim()) return
    updateCollection('certifications', prev => [
      ...prev,
      {
        id: `cert-${Date.now()}`,
        title: newCert.title.trim(),
        issuer: newCert.issuer.trim() || 'Issuing Organization',
        year: newCert.year.trim() || '2026',
        credentialUrl: newCert.credentialUrl.trim(),
        placeholder: false,
      },
    ])
    setNewCert({ title: '', issuer: '', year: '', credentialUrl: '' })
    notify('Certification added.')
  }

  const addTestimonial = event => {
    event.preventDefault()
    if (!newTestimonial.quote.trim() || !newTestimonial.author.trim()) return
    updateCollection('testimonials', prev => [
      ...prev,
      {
        id: `test-${Date.now()}`,
        author: newTestimonial.author.trim(),
        role: newTestimonial.role.trim() || 'Collaborator',
        quote: newTestimonial.quote.trim(),
        placeholder: false,
      },
    ])
    setNewTestimonial({ author: '', role: '', quote: '' })
    notify('Testimonial added.')
  }

  const handleExport = () => {
    const blob = new Blob([exportJson()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'prk-portfolio-data.json'
    link.click()
    URL.revokeObjectURL(url)
    notify('Exported portfolio JSON backup.')
  }

  const handleImport = event => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        importJson(String(reader.result || ''))
        notify('Imported portfolio JSON successfully.')
      } catch {
        notify('Invalid JSON file. Please check the format.')
      }
    }
    reader.readAsText(file)
    event.target.value = ''
  }

  return (
    <>
      <header className="journal-header">
        <nav className="journal-nav" aria-label="Admin dashboard navigation">
          <div className="journal-brand-group">
            <a className="brand" href="/" onClick={event => go(event, '/')}>PRK<span>.</span></a>
            <BackgroundAudioToggle status={backgroundAudioStatus} onToggle={onToggleBackgroundAudio} />
          </div>
          <span className="nav-edition">ADMIN <i> / </i> CONTENT STUDIO</span>
          <div className="journal-nav-links">
            <button
              type="button"
              className="theme-toggle-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun size={12} /> : <Moon size={12} />}
            </button>
            <a className="journal-back-link" href="/" onClick={event => go(event, '/')}><ArrowLeft size={14} /> VIEW PORTFOLIO</a>
          </div>
        </nav>
      </header>

      <main id="main-content" className="journal-page admin-page">
        <section className="admin-hero">
          <div>
            <p className="kicker">CMS ARCHITECTURE <span>/</span> LOCAL-FIRST ADAPTER</p>
            <h1>Content <em>Studio.</em></h1>
            <p>
              Manage projects, blog entries, media archive items, testimonials, certifications, and social URLs. Changes save to your browser store immediately and can be exported as JSON or wired to Supabase / Firebase.
            </p>
          </div>
          <div className="admin-global-actions">
            <button type="button" className="button button-outline" onClick={handleExport}>
              Export JSON <Download size={14} />
            </button>
            <label className="button button-outline admin-upload-btn">
              Import JSON <Upload size={14} />
              <input type="file" accept="application/json" onChange={handleImport} hidden />
            </label>
            <button
              type="button"
              className="button button-outline"
              onClick={() => {
                resetAllData()
                notify('Reset all portfolio data to defaults.')
              }}
            >
              Reset Defaults <RotateCcw size={14} />
            </button>
          </div>
        </section>

        {statusMessage && (
          <div className="admin-toast" role="status" aria-live="polite">
            <Check size={14} /> <span>{statusMessage}</span>
          </div>
        )}

        <div className="admin-tabs" role="tablist" aria-label="Admin content sections">
          {ADMIN_TABS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={`blog-filter ${tab === id ? 'active' : ''}`}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'projects' && (
          <section className="admin-section">
            <div className="admin-list">
              {data.featuredProjects.map(project => (
                <div className="admin-row" key={project.id}>
                  <div className="admin-row-main">
                    <span className="kicker">{project.number} / {project.category}</span>
                    <strong>{project.title}</strong>
                    <p>{project.summary}</p>
                    <div className="admin-inline-inputs">
                      <input
                        type="url"
                        value={project.liveUrl || ''}
                        placeholder="Live Demo URL (https://...)"
                        aria-label={`Live Demo URL for ${project.title}`}
                        onChange={e => updateCollection('featuredProjects', prev => prev.map(item => item.id === project.id ? { ...item, liveUrl: e.target.value } : item))}
                      />
                      <input
                        type="url"
                        value={project.githubUrl || ''}
                        placeholder="GitHub Repo URL (https://github.com/...)"
                        aria-label={`GitHub URL for ${project.title}`}
                        onChange={e => updateCollection('featuredProjects', prev => prev.map(item => item.id === project.id ? { ...item, githubUrl: e.target.value } : item))}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    className="admin-delete-btn"
                    aria-label={`Delete ${project.title}`}
                    onClick={() => {
                      updateCollection('featuredProjects', prev => prev.filter(item => item.id !== project.id))
                      notify('Project removed.')
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
            <form className="admin-form" onSubmit={addProject}>
              <h3>Add Project</h3>
              <div className="contact-form-grid">
                <label className="form-field"><span>TITLE *</span><input type="text" value={newProject.title} onChange={e => setNewProject(p => ({ ...p, title: e.target.value }))} placeholder="Project title" required /></label>
                <label className="form-field"><span>CATEGORY</span><input type="text" value={newProject.category} onChange={e => setNewProject(p => ({ ...p, category: e.target.value }))} placeholder="SHOPIFY / WEB / MOBILE" /></label>
              </div>
              <label className="form-field"><span>TECH STACK (COMMA SEPARATED)</span><input type="text" value={newProject.stack} onChange={e => setNewProject(p => ({ ...p, stack: e.target.value }))} placeholder="Shopify, Liquid, React, Firebase" /></label>
              <div className="contact-form-grid">
                <label className="form-field"><span>LIVE DEMO URL</span><input type="url" value={newProject.liveUrl} onChange={e => setNewProject(p => ({ ...p, liveUrl: e.target.value }))} placeholder="https://..." /></label>
                <label className="form-field"><span>GITHUB URL</span><input type="url" value={newProject.githubUrl} onChange={e => setNewProject(p => ({ ...p, githubUrl: e.target.value }))} placeholder="https://github.com/..." /></label>
              </div>
              <label className="form-field"><span>SUMMARY</span><textarea rows={3} value={newProject.summary} onChange={e => setNewProject(p => ({ ...p, summary: e.target.value }))} placeholder="Concise overview of the project..." /></label>
              <button type="submit" className="button button-primary">Add Project <Plus size={15} /></button>
            </form>
          </section>
        )}

        {tab === 'blogs' && (
          <section className="admin-section">
            <div className="admin-list">
              {data.journalPosts.map(post => (
                <div className="admin-row" key={post.id || post.number}>
                  <div className="admin-row-main">
                    <span className="kicker">{post.number} / {post.category}</span>
                    <strong>{post.title}</strong>
                    <p>{post.excerpt}</p>
                  </div>
                  <button
                    type="button"
                    className="admin-delete-btn"
                    aria-label={`Delete ${post.title}`}
                    onClick={() => {
                      updateCollection('journalPosts', prev => prev.filter(item => item.number !== post.number))
                      notify('Blog post removed.')
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
            <form className="admin-form" onSubmit={addBlogPost}>
              <h3>Publish Blog Post</h3>
              <div className="contact-form-grid">
                <label className="form-field"><span>TITLE *</span><input type="text" value={newPost.title} onChange={e => setNewPost(p => ({ ...p, title: e.target.value }))} placeholder="Article headline" required /></label>
                <label className="form-field"><span>TOPIC</span><input type="text" value={newPost.topic} onChange={e => setNewPost(p => ({ ...p, topic: e.target.value }))} placeholder="SHOPIFY or AI" /></label>
              </div>
              <label className="form-field"><span>CATEGORY LABEL</span><input type="text" value={newPost.category} onChange={e => setNewPost(p => ({ ...p, category: e.target.value }))} placeholder="SHOPIFY / ARCHITECTURE" /></label>
              <label className="form-field"><span>EXCERPT</span><input type="text" value={newPost.excerpt} onChange={e => setNewPost(p => ({ ...p, excerpt: e.target.value }))} placeholder="One-sentence summary" /></label>
              <label className="form-field"><span>CONTENT (NEWLINE FOR PARAGRAPHS) *</span><textarea rows={4} value={newPost.body} onChange={e => setNewPost(p => ({ ...p, body: e.target.value }))} placeholder="Write your article paragraphs..." required /></label>
              <button type="submit" className="button button-primary">Publish Article <Plus size={15} /></button>
            </form>
          </section>
        )}

        {tab === 'media' && (
          <section className="admin-section">
            <div className="admin-list">
              {data.personalMedia.map(item => (
                <div className="admin-row" key={item.id || item.src}>
                  <div className="admin-row-main">
                    <span className="kicker">{item.type.toUpperCase()}</span>
                    <strong>{item.title}</strong>
                    <p className="admin-mono-path">{item.src}</p>
                  </div>
                  <button
                    type="button"
                    className="admin-delete-btn"
                    aria-label={`Remove ${item.title}`}
                    onClick={() => {
                      updateCollection('personalMedia', prev => prev.filter(m => m.src !== item.src))
                      notify('Media item removed.')
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
            <form className="admin-form" onSubmit={addMediaItem}>
              <h3>Add Image or Video</h3>
              <div className="contact-form-grid">
                <label className="form-field"><span>TITLE *</span><input type="text" value={newMedia.title} onChange={e => setNewMedia(m => ({ ...m, title: e.target.value }))} placeholder="Media title" required /></label>
                <label className="form-field"><span>TYPE</span><select value={newMedia.type} onChange={e => setNewMedia(m => ({ ...m, type: e.target.value }))}><option value="image">Image</option><option value="video">Video (MP4/WebM)</option></select></label>
              </div>
              <label className="form-field"><span>MEDIA URL OR /media/... PATH *</span><input type="text" value={newMedia.src} onChange={e => setNewMedia(m => ({ ...m, src: e.target.value }))} placeholder="/media/example.jpg or https://..." required /></label>
              <div className="contact-form-grid">
                <label className="form-field"><span>POSTER IMAGE (OPTIONAL FOR VIDEO)</span><input type="text" value={newMedia.poster} onChange={e => setNewMedia(m => ({ ...m, poster: e.target.value }))} placeholder="/media/poster.jpg" /></label>
                <label className="form-field"><span>ALT DESCRIPTION</span><input type="text" value={newMedia.alt} onChange={e => setNewMedia(m => ({ ...m, alt: e.target.value }))} placeholder="Accessible description" /></label>
              </div>
              <button type="submit" className="button button-primary">Add Media <Plus size={15} /></button>
            </form>
          </section>
        )}

        {tab === 'credentials' && (
          <section className="admin-section">
            <div className="admin-split">
              <div>
                <h3 className="admin-subhead">Certifications</h3>
                <div className="admin-list">
                  {data.certifications.map(cert => (
                    <div className="admin-row" key={cert.id}>
                      <div className="admin-row-main">
                        <span className="kicker">{cert.year} {cert.placeholder ? '· PLACEHOLDER' : ''}</span>
                        <strong>{cert.title}</strong>
                        <p>{cert.issuer}</p>
                      </div>
                      <button
                        type="button"
                        className="admin-delete-btn"
                        aria-label={`Delete ${cert.title}`}
                        onClick={() => {
                          updateCollection('certifications', prev => prev.filter(c => c.id !== cert.id))
                          notify('Certification removed.')
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
                <form className="admin-form" onSubmit={addCertification}>
                  <h3>Add Certification</h3>
                  <label className="form-field"><span>CREDENTIAL TITLE *</span><input type="text" value={newCert.title} onChange={e => setNewCert(c => ({ ...c, title: e.target.value }))} placeholder="Certificate name" required /></label>
                  <div className="contact-form-grid">
                    <label className="form-field"><span>ISSUER</span><input type="text" value={newCert.issuer} onChange={e => setNewCert(c => ({ ...c, issuer: e.target.value }))} placeholder="Shopify Academy, Meta, etc." /></label>
                    <label className="form-field"><span>YEAR</span><input type="text" value={newCert.year} onChange={e => setNewCert(c => ({ ...c, year: e.target.value }))} placeholder="2026" /></label>
                  </div>
                  <label className="form-field"><span>CREDENTIAL URL</span><input type="url" value={newCert.credentialUrl} onChange={e => setNewCert(c => ({ ...c, credentialUrl: e.target.value }))} placeholder="https://..." /></label>
                  <button type="submit" className="button button-primary">Add Certification <Plus size={15} /></button>
                </form>
              </div>

              <div>
                <h3 className="admin-subhead">Testimonials</h3>
                <div className="admin-list">
                  {data.testimonials.map(item => (
                    <div className="admin-row" key={item.id}>
                      <div className="admin-row-main">
                        <span className="kicker">{item.author} {item.placeholder ? '· PLACEHOLDER' : ''}</span>
                        <strong>{item.role}</strong>
                        <p>“{item.quote}”</p>
                      </div>
                      <button
                        type="button"
                        className="admin-delete-btn"
                        aria-label={`Delete testimonial from ${item.author}`}
                        onClick={() => {
                          updateCollection('testimonials', prev => prev.filter(t => t.id !== item.id))
                          notify('Testimonial removed.')
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
                <form className="admin-form" onSubmit={addTestimonial}>
                  <h3>Add Verified Testimonial</h3>
                  <div className="contact-form-grid">
                    <label className="form-field"><span>AUTHOR *</span><input type="text" value={newTestimonial.author} onChange={e => setNewTestimonial(t => ({ ...t, author: e.target.value }))} placeholder="Client or colleague name" required /></label>
                    <label className="form-field"><span>ROLE &amp; COMPANY</span><input type="text" value={newTestimonial.role} onChange={e => setNewTestimonial(t => ({ ...t, role: e.target.value }))} placeholder="Founder, Brand Name" /></label>
                  </div>
                  <label className="form-field"><span>QUOTE *</span><textarea rows={3} value={newTestimonial.quote} onChange={e => setNewTestimonial(t => ({ ...t, quote: e.target.value }))} placeholder="Verified feedback quote..." required /></label>
                  <button type="submit" className="button button-primary">Add Testimonial <Plus size={15} /></button>
                </form>
              </div>
            </div>
          </section>
        )}

        {tab === 'settings' && (
          <section className="admin-section">
            <div className="admin-form">
              <h3>Profile &amp; Availability</h3>
              <div className="contact-form-grid">
                <label className="form-field">
                  <span>ROLE SUBTITLE</span>
                  <input type="text" value={data.siteConfig.role} onChange={e => updateSiteConfig({ role: e.target.value })} />
                </label>
                <label className="form-field">
                  <span>AVAILABILITY STATUS</span>
                  <input type="text" value={data.siteConfig.availability} onChange={e => updateSiteConfig({ availability: e.target.value })} />
                </label>
              </div>
              <div className="contact-form-grid">
                <label className="form-field">
                  <span>EMAIL</span>
                  <input type="email" value={data.siteConfig.email} onChange={e => updateSiteConfig({ email: e.target.value })} />
                </label>
                <label className="form-field">
                  <span>EXTERNAL RESUME PDF URL (OPTIONAL)</span>
                  <input type="url" value={data.siteConfig.resumeUrl} placeholder="Leave blank to use built-in Print/PDF CV" onChange={e => updateSiteConfig({ resumeUrl: e.target.value })} />
                </label>
              </div>
              <h3 className="admin-subhead-gap">Social Links</h3>
              <div className="admin-list">
                {data.socialLinks.map(link => (
                  <div className="admin-row" key={link.id}>
                    <div className="admin-row-main">
                      <span className="kicker">{link.label}</span>
                      <input
                        type="text"
                        value={link.url}
                        placeholder={`Enter ${link.label} URL (https://...)`}
                        aria-label={`${link.label} URL`}
                        onChange={e => updateCollection('socialLinks', prev => prev.map(item => item.id === link.id ? { ...item, url: e.target.value } : item))}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {tab === 'architecture' && (
          <section className="admin-section">
            <div className="admin-arch-card">
              <div className="admin-arch-head">
                <Database size={18} />
                <div>
                  <span className="kicker">BACKEND-READY CMS ARCHITECTURE</span>
                  <h3>Pluggable StorageAdapter Design</h3>
                </div>
              </div>
              <p>
                All portfolio views read from <code>PortfolioContext</code> (currently persisted via <code>LocalStorage</code>). To move to a multi-device cloud CMS, swap the storage hooks in <code>src/context/PortfolioContext.jsx</code> with a Supabase, Firebase, or MongoDB REST adapter:
              </p>
              <div className="admin-schema-grid">
                <div><strong>01 / Auth Gate</strong><p>Protect <code>/admin</code> and write endpoints with Supabase Auth or Firebase Auth + Row-Level Security (public read for published records only).</p></div>
                <div><strong>02 / Collections</strong><p>Normalized tables for <code>projects</code>, <code>journal_posts</code>, <code>personal_media</code>, <code>certifications</code>, <code>testimonials</code>, and <code>site_config</code>.</p></div>
                <div><strong>03 / Media Storage</strong><p>Upload images (<code>.webp</code>/<code>.jpeg</code>) and videos (<code>.mp4</code>/<code>.webm</code>) to Object Storage with signed URLs and poster frames.</p></div>
                <div><strong>04 / Portability</strong><p>Use <strong>Export JSON</strong> above to seed a database or commit snapshots directly into <code>src/data/portfolioData.js</code>.</p></div>
              </div>
            </div>
          </section>
        )}
      </main>
    </>
  )
}
