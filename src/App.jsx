import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  Box,
  Check,
  Code2,
  ExternalLink,
  FileText,
  Heart,
  Mail,
  Menu,
  Moon,
  Network,
  Phone,
  Play,
  Plus,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react'
import { AdminPage } from './components/AdminPage'
import { BackgroundAudioToggle } from './components/BackgroundAudioToggle'
import { ContactForm, GitHubIcon, ResumeModal, SocialLinks, Testimonials } from './components/Extras'
import GlobalParticleBackground from './components/GlobalParticleBackground'
import { usePortfolio } from './context/portfolioStore'
import './App.css'

const portrait = '/media/WhatsApp%20Image%202026-09-07%20at%203.25.31%20PM.jpeg'
const introPoster = '/media/WhatsApp%20Image%202026-09-07%20at%2010.37.11%20AM.jpeg'
const introVideo = '/media/WhatsApp%20Video%202026-09-07%20at%2010.47.57%20AM.mp4'

const videoMimeType = src => {
  const extension = src.split('.').pop()?.toLowerCase()
  if (extension === 'webm') return 'video/webm'
  if (extension === 'ogg') return 'video/ogg'
  return 'video/mp4'
}

const baseNavItems = [
  ['home', 'Home'],
  ['about', 'About'],
  ['experience', 'Experience'],
  ['work', 'Selected work'],
  ['project', 'Projects'],
  ['skills', 'Expertise'],
  ['education', 'Education'],
  ['media', 'Media'],
  ['contact', 'Contact'],
]

const getNavItems = data => {
  const items = [...baseNavItems]
  if (data.testimonials.some(item => !item.placeholder)) {
    items.splice(items.findIndex(([id]) => id === 'contact'), 0, ['testimonials', 'Feedback'])
  }
  return items
}

const icons = { box: Box, nodes: Network, code: Code2, heart: Heart, search: Search, sparkles: Sparkles }

function Reveal({ children, delay = 0, className = '' }) {
  const reduceMotion = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-64px' }}
      transition={{ duration: reduceMotion ? 0 : 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

function Loader({ done, reduceMotion }) {
  const [percent, setPercent] = useState(0)
  useEffect(() => {
    if (done) return undefined
    const timer = window.setInterval(
      () => setPercent(value => Math.min(value + (reduceMotion ? 100 : 2), 100)),
      reduceMotion ? 100 : 40,
    )
    return () => window.clearInterval(timer)
  }, [done, reduceMotion])

  return (
    <AnimatePresence>
      {!done && (
        <motion.div className="loader" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.55 }}>
          <div className="loader-content">
            <motion.div
              className="loader-mark"
              initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0)' }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            >
              PRK<span>.</span>
            </motion.div>
            <div className="loader-caption"><span>PRABHAT KUMAR RANA</span><span>{String(percent).padStart(3, '0')}%</span></div>
            <div className="loader-track"><motion.i animate={{ scaleX: percent / 100 }} /></div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function CustomCursor() {
  const [position, setPosition] = useState({ x: -100, y: -100 })
  const [label, setLabel] = useState('')

  useEffect(() => {
    const move = event => setPosition({ x: event.clientX, y: event.clientY })
    const over = event => setLabel(event.target.closest('[data-cursor]')?.dataset.cursor || '')
    const clear = () => setLabel('')
    window.addEventListener('pointermove', move)
    window.addEventListener('scroll', clear, { passive: true })
    document.addEventListener('pointerover', over)
    document.addEventListener('pointerleave', clear)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', clear)
      document.removeEventListener('pointerover', over)
      document.removeEventListener('pointerleave', clear)
    }
  }, [])

  return (
    <motion.div
      className={`cursor ${label ? 'cursor-active' : ''}`}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: 'spring', damping: 34, stiffness: 440 }}
      aria-hidden="true"
    >
      <span>{label}</span>
    </motion.div>
  )
}

function useArchiveMedia() {
  const { data } = usePortfolio()
  const [unavailableSources, setUnavailableSources] = useState([])
  const media = useMemo(() => data.personalMedia.filter((item, index, items) => (
    items.findIndex(candidate => candidate.src === item.src) === index
    && !unavailableSources.includes(item.src)
    && ((item.type === 'image' && /\.(avif|gif|jpe?g|png|webp)$/i.test(item.src))
      || (item.type === 'video' && /\.(mp4|webm|ogg)$/i.test(item.src)))
  )), [data.personalMedia, unavailableSources])
  const markUnavailable = useCallback(src => {
    setUnavailableSources(sources => sources.includes(src) ? sources : [...sources, src])
  }, [])
  return { media, markUnavailable }
}

function MenuGallery({ className = '', showHeading = true, showFilter = true, archiveMedia }) {
  const localArchiveMedia = useArchiveMedia()
  const { media: allMedia, markUnavailable } = archiveMedia || localArchiveMedia
  const [mediaFilter, setMediaFilter] = useState('ALL')
  const media = useMemo(() => (
    mediaFilter === 'ALL' ? allMedia : allMedia.filter(item => item.type === mediaFilter)
  ), [allMedia, mediaFilter])

  const sectionRef = useRef(null)
  const galleryWindowRef = useRef(null)
  const trackRef = useRef(null)
  const [activeSource, setActiveSource] = useState(allMedia[0]?.src)
  const [endSource, setEndSource] = useState(null)
  const [viewerSource, setViewerSource] = useState(null)

  const activeIndex = Math.max(0, media.findIndex(item => item.src === activeSource))
  const endIndex = endSource === null ? media.length - 1 : Math.max(0, media.findIndex(item => item.src === endSource))
  const viewerIndex = viewerSource === null ? null : media.findIndex(item => item.src === viewerSource)
  const closeViewer = useCallback(() => setViewerSource(null), [])
  const changeViewerTo = useCallback(nextIndex => {
    setViewerSource(media[nextIndex]?.src ?? null)
  }, [media])

  const findClosestIndex = useCallback(scrollLeft => {
    const galleryWindow = galleryWindowRef.current
    const cards = trackRef.current?.children
    if (!galleryWindow || !cards?.length) return 0
    const windowLeft = galleryWindow.getBoundingClientRect().left
    let nearestIndex = 0
    let nearestDistance = Infinity
    Array.from(cards).forEach((card, index) => {
      const cardLeft = card.getBoundingClientRect().left - windowLeft + galleryWindow.scrollLeft
      const distance = Math.abs(cardLeft - scrollLeft)
      if (distance < nearestDistance) {
        nearestDistance = distance
        nearestIndex = index
      }
    })
    return nearestIndex
  }, [])

  const moveTo = useCallback((index, behavior = 'smooth') => {
    const galleryWindow = galleryWindowRef.current
    const card = trackRef.current?.children[index]
    if (!galleryWindow || !card) return
    const requestedLeft = card.getBoundingClientRect().left - galleryWindow.getBoundingClientRect().left + galleryWindow.scrollLeft
    const maxScroll = galleryWindow.scrollWidth - galleryWindow.clientWidth
    const left = Math.max(0, Math.min(maxScroll, requestedLeft))
    const resolvedIndex = findClosestIndex(left)
    const lastIndex = findClosestIndex(maxScroll)
    const scrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : behavior
    galleryWindow.scrollTo({ left, behavior: scrollBehavior })
    setActiveSource(media[resolvedIndex]?.src)
    setEndSource(media[lastIndex]?.src)
  }, [findClosestIndex, media])

  const syncActiveSlide = useCallback(() => {
    const galleryWindow = galleryWindowRef.current
    if (!galleryWindow || !trackRef.current?.children.length) return
    const nearestSource = media[findClosestIndex(galleryWindow.scrollLeft)]?.src
    const lastSource = media[findClosestIndex(galleryWindow.scrollWidth - galleryWindow.clientWidth)]?.src
    if (nearestSource) setActiveSource(current => current === nearestSource ? current : nearestSource)
    if (lastSource) setEndSource(current => current === lastSource ? current : lastSource)
  }, [findClosestIndex, media])

  useEffect(() => {
    if (galleryWindowRef.current) {
      galleryWindowRef.current.scrollTo({ left: 0, behavior: 'instant' })
    }
    const frameId = window.requestAnimationFrame(syncActiveSlide)
    return () => window.cancelAnimationFrame(frameId)
  }, [mediaFilter, media, syncActiveSlide])

  useEffect(() => {
    if (
      media.length < 2
      || endIndex < 1
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches
      || window.matchMedia('(pointer: coarse)').matches
    ) return undefined

    const intervalId = window.setInterval(() => {
      const section = sectionRef.current
      if (!section || document.hidden || section.matches(':hover, :focus-within')) return
      const bounds = section.getBoundingClientRect()
      if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return
      const nextIndex = activeIndex >= endIndex ? 0 : activeIndex + 1
      moveTo(nextIndex)
    }, 3600)

    return () => window.clearInterval(intervalId)
  }, [activeIndex, endIndex, media.length, moveTo])

  useEffect(() => {
    const frameId = window.requestAnimationFrame(syncActiveSlide)
    window.addEventListener('resize', syncActiveSlide)
    return () => {
      window.cancelAnimationFrame(frameId)
      window.removeEventListener('resize', syncActiveSlide)
    }
  }, [syncActiveSlide])

  const handleKeyDown = event => {
    if (event.target instanceof HTMLElement && event.target.closest('video')) return
    if (event.key === 'ArrowRight' && activeIndex < endIndex) {
      event.preventDefault()
      moveTo(activeIndex + 1)
    }
    if (event.key === 'ArrowLeft' && activeIndex > 0) {
      event.preventDefault()
      moveTo(activeIndex - 1)
    }
  }

  const handleVideoError = src => event => {
    if (event.currentTarget.error?.code !== 1) markUnavailable(src)
  }

  if (!allMedia.length) return null

  return (
    <section ref={sectionRef} className={`menu-gallery ${className}`} aria-label="Personal archive media carousel">
      {(showHeading || showFilter) && (
        <div className="menu-gallery-heading">
          {showHeading && <span>PHOTOGRAPHS <i>+</i> VIDEO</span>}
          {showFilter && (
            <div className="media-filter-tabs" role="group" aria-label="Filter archive by media type">
              {[['ALL', 'ALL'], ['image', 'PHOTOS'], ['video', 'VIDEOS']].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={mediaFilter === value ? 'active' : ''}
                  aria-pressed={mediaFilter === value}
                  onClick={() => {
                    setMediaFilter(value)
                    setActiveSource(null)
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      <div
        className="menu-gallery-window"
        ref={galleryWindowRef}
        tabIndex={0}
        role="region"
        aria-label="Swipe or use arrow keys to browse archive media"
        onKeyDown={handleKeyDown}
        onScroll={syncActiveSlide}
      >
        <div className="menu-gallery-track" ref={trackRef}>
          {media.map((item, index) => (
            <figure className="menu-gallery-card" key={item.src}>
              <button
                className="menu-gallery-trigger"
                type="button"
                aria-label={`Open ${item.type}: ${item.title}`}
                onClick={() => setViewerSource(item.src)}
              >
                {item.type === 'video' ? (
                  <>
                    <video
                      muted
                      playsInline
                      preload="metadata"
                      poster={item.poster}
                      aria-hidden="true"
                      onError={handleVideoError(item.src)}
                    >
                      <source src={item.src} type={videoMimeType(item.src)} />
                    </video>
                    <span className="menu-gallery-play" aria-hidden="true"><Play size={17} fill="currentColor" /></span>
                  </>
                ) : (
                  <img src={item.src} alt={item.alt} loading={index === activeIndex ? 'eager' : 'lazy'} fetchPriority={index === activeIndex ? 'high' : 'auto'} decoding="async" onError={() => markUnavailable(item.src)} />
                )}
                <span className="menu-gallery-caption" aria-hidden="true">
                  <strong>{item.title}</strong>
                  <span>{item.type === 'video' ? 'VIDEO' : 'PHOTO'}</span>
                </span>
              </button>
            </figure>
          ))}
        </div>
      </div>
      <div className="menu-gallery-controls">
        <span aria-live="polite">{String(activeIndex + 1).padStart(2, '0')} <i>/</i> {String(media.length).padStart(2, '0')}</span>
        <div>
          <button type="button" aria-label="Previous gallery item" onClick={() => moveTo(Math.max(0, activeIndex - 1))} disabled={activeIndex === 0}><ArrowLeft size={15} /></button>
          <button type="button" aria-label="Next gallery item" onClick={() => moveTo(Math.min(endIndex, activeIndex + 1))} disabled={activeIndex >= endIndex}><ArrowRight size={15} /></button>
        </div>
      </div>
      <AnimatePresence>
        {viewerIndex !== null && media[viewerIndex] && (
          <MediaViewer
            items={media}
            index={viewerIndex}
            onChange={changeViewerTo}
            onClose={closeViewer}
            onMediaError={markUnavailable}
          />
        )}
      </AnimatePresence>
    </section>
  )
}

function ThemeToggleButton() {
  const { theme, toggleTheme } = usePortfolio()
  return (
    <button
      type="button"
      className="theme-toggle-btn"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
      title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
    >
      {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
      <span>{theme === 'dark' ? 'LIGHT' : 'DARK'}</span>
    </button>
  )
}

function Navigation({ menuOpen, setMenuOpen, activeSection, onNavigate, backgroundAudioStatus, onToggleBackgroundAudio }) {
  const { data } = usePortfolio()
  const navItems = getNavItems(data)
  const menuDrawerRef = useRef(null)
  const jump = id => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMenuOpen(false)
  }

  useEffect(() => {
    if (!menuOpen) return undefined
    menuDrawerRef.current.scrollTop = 0
    const previousOverflow = document.body.style.overflow
    const closeOnEscape = event => {
      if (event.key === 'Escape' && !document.querySelector('[aria-modal="true"]')) {
        setMenuOpen(false)
      }
    }
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [menuOpen, setMenuOpen])

  const openRoute = (event, path) => {
    event.preventDefault()
    setMenuOpen(false)
    onNavigate(path)
  }

  const routeMenuItems = [
    ['/blog', 'Blog'],
    ['/gallery-blog', 'Media archive'],
  ]

  return (
    <header className="nav-wrap">
      <nav className="nav" aria-label="Main navigation">
        <div className="nav-brand-group">
          <a className="brand" href="#home" onClick={event => { event.preventDefault(); jump('home') }} aria-label={`${data.siteConfig.name} home`}>
            {data.siteConfig.brandMark}<span>.</span>
          </a>
          <BackgroundAudioToggle status={backgroundAudioStatus} onToggle={onToggleBackgroundAudio} />
        </div>
        <div className="nav-shortcuts" aria-label="Quick links">
          {[['work', 'Work'], ['project', 'Projects'], ['media', 'Media'], ['contact', 'Contact']].map(([id, label]) => (
            <a key={id} href={`#${id}`} aria-current={activeSection === id ? 'location' : undefined} onClick={event => { event.preventDefault(); jump(id) }}>
              {label}
            </a>
          ))}
        </div>
        <div className="nav-controls">
          <ThemeToggleButton />
          <button
            className={`menu-toggle ${menuOpen ? 'menu-toggle-open' : ''}`}
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            onClick={() => setMenuOpen(value => !value)}
          >
            <span>{menuOpen ? 'CLOSE' : 'MENU'}</span>
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="site-menu"
            className="menu-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setMenuOpen(false)}
          >
            <motion.aside
              ref={menuDrawerRef}
              className="menu-drawer"
              aria-label="Site menu"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.42, ease: [0.76, 0, 0.24, 1] }}
              onClick={event => event.stopPropagation()}
            >
              <div className="menu-inner">
                <div className="menu-links">
                  {navItems.map(([id, label], index) => (
                    <motion.button
                      type="button"
                      key={id}
                      className={activeSection === id ? 'active' : ''}
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.08 + index * 0.04, duration: 0.32 }}
                      onClick={() => jump(id)}
                    >
                      <span className="menu-label">{label}</span>
                    </motion.button>
                  ))}
                  {routeMenuItems.map(([path, label], offset) => (
                    <motion.a
                      key={path}
                      href={path}
                      onClick={event => openRoute(event, path)}
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.08 + (navItems.length + offset) * 0.04, duration: 0.32 }}
                    >
                      <span className="menu-label">{label}</span>
                    </motion.a>
                  ))}
                </div>
                <div className="menu-footer">
                  <a href={`mailto:${data.siteConfig.email}`}>{data.siteConfig.email.toUpperCase()}</a>
                  <span>{data.siteConfig.location} <i> / </i> {data.siteConfig.availability}</span>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

function SectionHeading({ kicker, title, body }) {
  return (
    <div className="section-head">
      <div>
        <p className="kicker">{kicker}</p>
        <h2>{title}</h2>
      </div>
      {body && <p className="section-body">{body}</p>}
    </div>
  )
}

function Hero({ onOpenResume }) {
  const reduceMotion = useReducedMotion()
  const { data } = usePortfolio()
  const { siteConfig } = data

  return (
    <section id="home" className="hero section">
      <div className="hero-content">
        <Reveal><p className="eyebrow"><span /> {siteConfig.eyebrow}</p></Reveal>
        <Reveal delay={0.06}>
          <h1>{siteConfig.heroHeadlineTop}<br /><em>{siteConfig.heroHeadlineBottom}</em><span className="hero-period">.</span></h1>
        </Reveal>
        <Reveal delay={0.12}>
          <p className="hero-role">{siteConfig.role}</p>
        </Reveal>
        <Reveal delay={0.18}>
          <p className="hero-text">{siteConfig.heroSummary}</p>
        </Reveal>
        <Reveal delay={0.24}>
          <div className="hero-actions">
            <a className="button button-primary" data-cursor="EXPLORE" href="#work">Explore selected work <ArrowDownRight size={16} /></a>
            <button type="button" className="button button-outline" onClick={onOpenResume}>Resume / CV <FileText size={15} /></button>
            <a className="button button-quiet" href="#contact">Start a conversation <ArrowUpRight size={16} /></a>
          </div>
        </Reveal>
        <Reveal delay={0.3}>
          <div className="availability"><i /><span>{siteConfig.availability}</span><span className="availability-location">{siteConfig.location}</span></div>
        </Reveal>
      </div>
      <div className="hero-visual" aria-label={`Portrait of ${siteConfig.name}`}>
        <motion.div
          className="character-card"
          animate={reduceMotion ? undefined : { y: [0, -7, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        >
          <img src={portrait} alt={siteConfig.name} fetchPriority="high" />
        </motion.div>
      </div>
      <div className="hero-bottom">
        <a className="scroll-cue" href="#reel" aria-label="Scroll to introduction video"><span>SCROLL TO EXPLORE</span><ArrowDownRight size={15} /></a>
        <SocialLinks className="hero-social-strip" showPending={false} />
        <span className="hero-side-note">INDEPENDENT PRACTICE <i> / </i> 2026</span>
      </div>
    </section>
  )
}

function Reel() {
  return (
    <section id="reel" className="reel section">
      <div className="reel-copy">
        <Reveal>
          <p className="kicker">INTRODUCTION</p>
          <h2>Behind<br /><em>the work.</em></h2>
          <p>A short introduction to my work and approach.</p>
        </Reveal>
      </div>
      <Reveal className="reel-visual">
        <div className="reel-frame">
          <video autoPlay muted loop playsInline controls preload="metadata" poster={introPoster} aria-label="Introduction video">
            <source src={introVideo} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>
      </Reveal>
    </section>
  )
}

function About() {
  const { data } = usePortfolio()
  return (
    <section id="about" className="section about">
      <SectionHeading
        kicker="ABOUT"
        title={<>Commerce,<br /><em>made clearer.</em></>}
        body={data.siteConfig.aboutSummary}
      />
    </section>
  )
}

function Experience() {
  const { data } = usePortfolio()
  return (
    <section id="experience" className="section experience">
      <SectionHeading
        kicker="EXPERIENCE"
        title={<>Where the work<br /><em>gets real.</em></>}
        body="A role built around care for the detail, from storefront operations to the creative layer around them."
      />
      <div className="timeline">
        <div className="timeline-line"><motion.div initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ duration: 1.3, ease: 'easeOut' }} /></div>
        {data.experience.map(entry => (
          <Reveal className="timeline-entry" key={entry.id}>
            <div className="timeline-date">{entry.dateLabel}<br /><span>{entry.year}</span></div>
            <div className="timeline-marker" />
            <div className="timeline-content">
              <p className="kicker">{entry.role}</p>
              <h3>{entry.company}</h3>
              <p className="location">{entry.location}</p>
              <p className="timeline-copy">{entry.summary}</p>
              <div className="tag-row">{entry.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
              {entry.offerLetterUrl && (
                <a className="text-link experience-document-link" href={entry.offerLetterUrl} target="_blank" rel="noopener noreferrer">
                  View offer letter <ExternalLink size={14} />
                </a>
              )}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function WorkCard({ item, onOpen }) {
  const Icon = icons[item.icon] || Code2
  return (
    <motion.button
      type="button"
      className="work-card"
      data-cursor="VIEW"
      onClick={() => onOpen(item)}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.99 }}
      aria-label={`Read case study: ${item.title}`}
    >
      <div className="work-card-top"><Icon size={21} strokeWidth={1.5} /></div>
      <div><p className="kicker">{item.category}</p><h3>{item.title}</h3><p className="work-description">{item.description}</p></div>
      <div className="work-card-bottom"><span>OPEN CASE STUDY</span><ArrowUpRight size={17} /></div>
    </motion.button>
  )
}

function Work({ onOpen }) {
  const { data } = usePortfolio()
  const [activeGroup, setActiveGroup] = useState('ALL')
  const [query, setQuery] = useState('')
  const groups = useMemo(() => ['ALL', ...new Set(data.workItems.map(item => item.group || 'OTHER'))], [data.workItems])

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return data.workItems.filter(item => {
      const matchesGroup = activeGroup === 'ALL' || item.group === activeGroup
      if (!matchesGroup) return false
      if (!normalizedQuery) return true
      return [item.title, item.category, item.description, item.detail, ...(item.tools || [])]
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery)
    })
  }, [activeGroup, data.workItems, query])

  return (
    <section id="work" className="section work">
      <SectionHeading
        kicker="SELECTED WORK"
        title={<>A store is a system.<br /><em>I work across it.</em></>}
        body="Hands-on Shopify, content and creative case studies. Filter by focus area or search tools to explore."
      />
      <div className="filter-bar" role="region" aria-label="Filter and search case studies">
        <div className="blog-filters" role="group" aria-label="Filter case studies by category">
          {groups.map(group => (
            <button
              key={group}
              type="button"
              className={`blog-filter ${activeGroup === group ? 'active' : ''}`}
              aria-pressed={activeGroup === group}
              onClick={() => setActiveGroup(group)}
            >
              {group}
            </button>
          ))}
        </div>
        <label className="search-field">
          <Search size={14} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search case studies, Liquid, SEO..."
            aria-label="Search case studies"
          />
          {query && (
            <button type="button" className="search-clear" aria-label="Clear search" onClick={() => setQuery('')}>
              <X size={13} />
            </button>
          )}
        </label>
      </div>
      {filteredItems.length > 0 ? (
        <div className="work-grid">
          {filteredItems.map((item, index) => (
            <Reveal key={item.number} delay={(index % 2) * 0.05}>
              <WorkCard item={item} onOpen={onOpen} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="empty-filter-state" role="status">
          <p>No case studies matched “{query}”.</p>
          <button type="button" className="button button-outline" onClick={() => { setActiveGroup('ALL'); setQuery('') }}>
            Reset filters
          </button>
        </div>
      )}
    </section>
  )
}

function FeaturedProject({ onOpenProject }) {
  const reduceMotion = useReducedMotion()
  const { data } = usePortfolio()
  const projects = data.featuredProjects
  const [activeCategory, setActiveCategory] = useState('ALL')
  const [selectedId, setSelectedId] = useState(() => (
    projects.find(item => item.id === 'secure-image-message-encoder')?.id
    || projects.find(item => item.liveUrl)?.id
    || projects[0]?.id
  ))

  const categories = useMemo(() => ['ALL', ...new Set(projects.map(item => item.category))], [projects])
  const visibleProjects = useMemo(() => (
    activeCategory === 'ALL' ? projects : projects.filter(item => item.category === activeCategory)
  ), [activeCategory, projects])

  const current = useMemo(() => (
    visibleProjects.find(item => item.id === selectedId) || visibleProjects[0] || projects[0]
  ), [projects, selectedId, visibleProjects])

  if (!current) return null

  return (
    <section id="project" className="section featured-wrap">
      <div className="featured-toolbar">
        <div className="blog-filters" role="group" aria-label="Filter featured projects by category">
          {categories.map(category => (
            <button
              key={category}
              type="button"
              className={`blog-filter ${activeCategory === category ? 'active' : ''}`}
              aria-pressed={activeCategory === category}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
        <div className="project-selector" role="tablist" aria-label="Select featured project">
          {visibleProjects.map(item => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={current.id === item.id}
              className={`project-tab ${current.id === item.id ? 'active' : ''}`}
              onClick={() => setSelectedId(item.id)}
            >
              <strong>{item.title.replace(/\.$/, '')}</strong>
            </button>
          ))}
        </div>
      </div>

      <div className="featured">
        <div className="project-copy">
          <Reveal key={current.id}>
            <p className="kicker">FEATURED PROJECT</p>
            <h2>{current.title}</h2>
            <p>{current.summary}</p>
            {current.stack.length > 0 && (
              <div className="project-stack-row">
                {current.stack.map(tech => <span key={tech}>{tech}</span>)}
              </div>
            )}
            <div className="project-links-row">
              <button type="button" className="button button-primary" data-cursor="VIEW" onClick={() => onOpenProject(current)}>
                View case study <ArrowUpRight size={15} />
              </button>
              {current.liveUrl && (
                <a className="button button-outline" href={current.liveUrl} target="_blank" rel="noopener noreferrer">
                  Live Demo <ExternalLink size={14} />
                </a>
              )}
              {current.githubUrl && (
                <a className="button button-outline" href={current.githubUrl} target="_blank" rel="noopener noreferrer">
                  GitHub <GitHubIcon size={14} />
                </a>
              )}
            </div>
          </Reveal>
        </div>

        {current.hasPhoneStage ? (
          <div className="phone-stage" aria-label="Parking booking app concept preview">
            <div className="phone-grid" />
            <motion.div
              className="phone"
              animate={reduceMotion ? undefined : { y: [0, -7, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <div className="phone-notch" />
              <div className="phone-screen">
                <div className="phone-header"><span>GOOD EVENING</span><strong>PRK.</strong></div>
                <div className="phone-title">Find your<br /><em>space.</em></div>
                <div className="map" aria-hidden="true">
                  <span className="map-road road-one" /><span className="map-road road-two" />
                  <span className="map-pin">+</span><span className="map-point point-one" />
                  <span className="map-point point-two" /><span className="map-point point-three" />
                </div>
                <div className="slot-row"><span><b>12</b> OPEN SLOTS</span><span className="slot-live"><i /> LIVE</span></div>
                <div className="book-button">BOOK A SPACE <ArrowUpRight size={13} /></div>
              </div>
            </motion.div>
            <div className="project-facts">
              <span className="project-fact fact-one">ARDUINO <i>/</i><br />NODEMCU</span>
              <span className="project-fact fact-two">TEAM OF 4 <i>/</i><br />2 MONTHS</span>
            </div>
          </div>
        ) : (
          <div className={`project-spec-stage ${current.highlights.length ? '' : 'project-spec-stage-compact'}`}>
            <div className="project-spec-head">
              <span className="kicker">{current.category}</span>
              <strong>{current.duration}</strong>
            </div>
            {(current.previewImage || current.id === 'secure-image-message-encoder') && (
              <img
                className="project-spec-preview"
                src={current.previewImage || '/media/pixel-secret-project.png'}
                alt={current.previewAlt || 'Pixel Secret 2.0 project homepage screenshot'}
                loading="lazy"
                decoding="async"
              />
            )}
            <div className="project-spec-meta">
              <div><span className="modal-label">ROLE</span><p>{current.role}</p></div>
              <div><span className="modal-label">CONTEXT</span><p>{current.team}</p></div>
            </div>
            {current.highlights.length > 0 && (
              <div className="project-spec-highlights">
                <span className="modal-label">KEY HIGHLIGHTS</span>
                <ul>
                  {current.highlights.map(point => (
                    <li key={point}><Check size={14} /><span>{point}</span></li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

function Skills() {
  const { data } = usePortfolio()
  return (
    <section id="skills" className="section skills">
      <SectionHeading
        kicker="EXPERTISE"
        title={<>Tools serve<br /><em>the idea.</em></>}
        body="From Shopify storefront systems and frontend interfaces to backend integrations, developer tooling, and AI-assisted creative work."
      />
      <div className="skills-layout">
        {data.skills.map((group, index) => (
          <Reveal
            key={group.number}
            delay={(index % 2) * 0.05}
            className={group.badge ? 'skill-group-slot skill-group-featured-slot' : 'skill-group-slot'}
          >
            <article className={`skill-group ${group.badge ? 'skill-group-featured' : ''}`}>
              <div className="skill-group-head">
                {group.badge && <span className="skill-badge">{group.badge}</span>}
                <h3>{group.category}</h3>
                <p className="skill-group-summary">{group.summary}</p>
              </div>
              <div className="skill-tags">
                {group.items.map(skill => (
                  <span key={skill}>{skill}<Check size={13} strokeWidth={1.5} /></span>
                ))}
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function MediaArchive() {
  return (
    <section id="media" className="section media-archive">
      <SectionHeading
        kicker="MEDIA ARCHIVE"
        title={<>Work, people<br /><em>&amp; places.</em></>}
        body="Browse the photographs and videos. Select a frame to open it, then use the arrows to move through the archive."
      />
      <MenuGallery className="main-media-gallery" />
    </section>
  )
}

function Education() {
  const { data } = usePortfolio()
  const certifications = data.certifications.filter(cert => !cert.placeholder)
  return (
    <section id="education" className="section education">
      <SectionHeading kicker="EDUCATION" title={<>The foundation<br /><em>behind the practice.</em></>} />
      <div className="education-list">
        {data.education.map((record, index) => (
          <Reveal key={record.id || record.year} delay={index * 0.06}>
            <div className="education-row">
              <strong>{record.year}</strong><div><p className="kicker">{record.degree}</p><h3>{record.school}</h3></div><span>{record.score}</span>
            </div>
          </Reveal>
        ))}
      </div>

      {certifications.length > 0 && (
        <div className="certifications-wrap">
          <div className="certifications-head">
            <span className="kicker">CERTIFICATIONS</span>
          </div>
          <div className="certifications-grid">
            {certifications.map(cert => (
              <article key={cert.id} className={`cert-card ${cert.placeholder ? 'cert-card-placeholder' : ''}`}>
                <div className="cert-card-top">
                  <Award size={18} strokeWidth={1.5} />
                  <span>{cert.year}</span>
                </div>
                <h3>{cert.title}</h3>
                <p>{cert.issuer}</p>
                {cert.credentialUrl && (
                  <a className="text-link cert-link" href={cert.credentialUrl} target="_blank" rel="noopener noreferrer">
                    Verify credential <ArrowUpRight size={13} />
                  </a>
                )}
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

function Contact() {
  const { data } = usePortfolio()
  const email = data.siteConfig.email

  return (
    <section id="contact" className="contact">
      <div className="contact-inner">
        <div className="contact-layout">
          <Reveal className="contact-copy-col">
            <p className="kicker">CONTACT</p>
            <h2>Let’s build<br /><em>something useful.</em></h2>
            <p className="contact-lead">Have an opportunity, Shopify project, or creative idea? Reach out directly or send a structured inquiry.</p>
            <div className="contact-actions">
              <a className="button button-primary" href={`mailto:${email}`}>Email me <Mail size={16} /></a>
              <a className="button button-outline" href={`tel:${data.siteConfig.phoneHref}`}>Call me <Phone size={16} /></a>
            </div>
            <div className="contact-social-block">
              <span className="kicker">SOCIAL &amp; CHANNELS</span>
              <SocialLinks />
            </div>
            <figure className="instagram-qr-card">
              <a href="https://www.instagram.com/prabhat_rana_19_/" target="_blank" rel="noopener noreferrer" aria-label="Open Instagram profile @prabhat_rana_19_">
                <img src="/media/instagram-qr.png" alt="Instagram QR code for @prabhat_rana_19_" loading="lazy" />
              </a>
              <figcaption>
                <span className="kicker">FIND ME ON INSTAGRAM</span>
                <a href="https://www.instagram.com/prabhat_rana_19_/" target="_blank" rel="noopener noreferrer">
                  @prabhat_rana_19_ <ArrowUpRight size={13} />
                </a>
                <span>Scan the QR code or open my profile directly.</span>
              </figcaption>
            </figure>
          </Reveal>
          <Reveal delay={0.08} className="contact-form-col">
            <ContactForm />
          </Reveal>
        </div>
      </div>
      <div className="contact-orbit" aria-hidden="true" />
    </section>
  )
}

function MediaViewer({ items, index, onChange, onClose, onMediaError }) {
  const media = items[index]
  const videoRef = useRef(null)
  const closeViewer = useCallback(() => {
    videoRef.current?.pause()
    onClose()
  }, [onClose])
  const changeMedia = useCallback(nextIndex => {
    videoRef.current?.pause()
    onChange(nextIndex)
  }, [onChange])
  const markInvalid = useCallback(event => {
    if (media.type === 'video' && event.currentTarget.error?.code === 1) return
    onMediaError(media.src)
    closeViewer()
  }, [closeViewer, media.src, media.type, onMediaError])

  useDialog(closeViewer)

  useEffect(() => {
    const changeWithArrow = event => {
      if (event.target instanceof HTMLVideoElement) return
      if (event.key === 'ArrowRight' && items.length > 1) {
        event.preventDefault()
        changeMedia((index + 1) % items.length)
      }
      if (event.key === 'ArrowLeft' && items.length > 1) {
        event.preventDefault()
        changeMedia((index - 1 + items.length) % items.length)
      }
    }
    document.addEventListener('keydown', changeWithArrow)
    return () => document.removeEventListener('keydown', changeWithArrow)
  }, [changeMedia, index, items.length])

  return (
    <motion.div
      className="archive-viewer"
      role="dialog"
      aria-modal="true"
      aria-label={`${media.type === 'video' ? 'Video' : 'Photograph'}: ${media.title}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: .24, ease: [0.22, 1, 0.36, 1] }}
      onMouseDown={event => { if (event.target === event.currentTarget) closeViewer() }}
    >
      <motion.section
        className="archive-viewer-panel"
        tabIndex={-1}
        initial={{ opacity: 0, scale: .98, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: .98, y: 8 }}
        transition={{ duration: .24, ease: [0.22, 1, 0.36, 1] }}
      >
        <header className="archive-viewer-header">
          <div>
            <span>PERSONAL ARCHIVE <i>/</i> {media.type === 'video' ? 'VIDEO' : 'PHOTOGRAPH'}</span>
            <strong>{media.title}</strong>
          </div>
          <span className="archive-viewer-count">{String(index + 1).padStart(2, '0')} <i>/</i> {String(items.length).padStart(2, '0')}</span>
          <button className="archive-viewer-close" type="button" aria-label="Close viewer" onClick={closeViewer}><X size={18} /></button>
        </header>
        <div className="archive-viewer-media">
          {media.type === 'video' ? (
            <video
              key={media.src}
              ref={videoRef}
              controls
              playsInline
              preload="metadata"
              poster={media.poster}
              aria-label={media.alt}
              onError={markInvalid}
            >
              <source src={media.src} type={videoMimeType(media.src)} />
            </video>
          ) : (
            <img src={media.src} alt={media.alt} onError={markInvalid} />
          )}
        </div>
        <button className="archive-viewer-arrow archive-viewer-prev" type="button" aria-label="Previous media" onClick={() => changeMedia((index - 1 + items.length) % items.length)} disabled={items.length < 2}><ArrowLeft size={18} /></button>
        <button className="archive-viewer-arrow archive-viewer-next" type="button" aria-label="Next media" onClick={() => changeMedia((index + 1) % items.length)} disabled={items.length < 2}><ArrowRight size={18} /></button>
      </motion.section>
    </motion.div>
  )
}

function BlogPage({ onNavigate, backgroundAudioStatus, onToggleBackgroundAudio }) {
  const { data } = usePortfolio()
  const posts = data.journalPosts
  const topics = ['ALL', ...new Set(posts.map(post => post.topic))]
  const [activeTopic, setActiveTopic] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [openNumbers, setOpenNumbers] = useState(() => [posts[0]?.number].filter(Boolean))

  const visiblePosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return posts.filter(post => {
      if (activeTopic !== 'ALL' && post.topic !== activeTopic) return false
      if (!q) return true
      return [post.title, post.category, post.excerpt, ...(post.paragraphs || [])].join(' ').toLowerCase().includes(q)
    })
  }, [activeTopic, posts, searchQuery])

  const togglePost = number => {
    setOpenNumbers(current => (
      current.includes(number) ? current.filter(item => item !== number) : [...current, number]
    ))
  }

  const allVisibleOpen = visiblePosts.length > 0 && visiblePosts.every(post => openNumbers.includes(post.number))
  const toggleAllVisible = () => {
    const visibleIds = visiblePosts.map(post => post.number)
    if (allVisibleOpen) {
      setOpenNumbers(current => current.filter(id => !visibleIds.includes(id)))
    } else {
      setOpenNumbers(current => [...new Set([...current, ...visibleIds])])
    }
  }

  const go = (event, path) => {
    event.preventDefault()
    onNavigate(path)
  }

  return (
    <>
      <header className="journal-header">
        <nav className="journal-nav" aria-label="Blog navigation">
          <div className="journal-brand-group">
            <a className="brand" href="/" onClick={event => go(event, '/')}>PRK<span>.</span></a>
            <BackgroundAudioToggle status={backgroundAudioStatus} onToggle={onToggleBackgroundAudio} />
          </div>
          <span className="nav-edition">BLOG <i> / </i> FIELD NOTES</span>
          <div className="journal-nav-links">
            <ThemeToggleButton />
            <a className="journal-back-link" href="/gallery-blog" onClick={event => go(event, '/gallery-blog')}>MEDIA ARCHIVE <ArrowUpRight size={13} /></a>
            <a className="journal-back-link" href="/" onClick={event => go(event, '/')}><ArrowLeft size={14} /> BACK TO PORTFOLIO</a>
          </div>
        </nav>
      </header>
      <main id="main-content" className="journal-page">
        <section className="journal-hero">
          <p className="kicker">BLOG <span>/</span> THOUGHTFUL PRACTICE</p>
          <h1>Field <em>Notes.</em></h1>
          <p>Practical writing on Shopify storefronts, product systems, custom Liquid decisions, and AI-assisted creative workflows.</p>
          <div className="journal-meta">
            <span>{String(posts.length).padStart(2, '0')} ARTICLES</span>
            <i />
            <span>SHOPIFY &amp; AI</span>
            <i />
            <span>2026 EDITION</span>
          </div>
        </section>
        <section className="journal-blog-section blog-main-section" aria-labelledby="blog-articles-heading">
          <div className="journal-section-heading">
            <div><p className="kicker">ARTICLES</p><h2 id="blog-articles-heading">All entries</h2></div>
            <div className="blog-toolbar">
              <div className="blog-filters" role="group" aria-label="Filter articles by topic">
                {topics.map(topic => (
                  <button
                    key={topic}
                    type="button"
                    className={`blog-filter ${activeTopic === topic ? 'active' : ''}`}
                    aria-pressed={activeTopic === topic}
                    onClick={() => setActiveTopic(topic)}
                  >
                    {topic}
                  </button>
                ))}
              </div>
              <label className="search-field search-field-compact">
                <Search size={13} aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search articles..."
                  aria-label="Search blog articles"
                />
              </label>
              <button type="button" className="blog-expand-all" onClick={toggleAllVisible}>
                {allVisibleOpen ? 'COLLAPSE ALL' : 'EXPAND ALL'}
              </button>
            </div>
          </div>
          <div className="journal-posts">
            {visiblePosts.map(post => {
              const isOpen = openNumbers.includes(post.number)
              return (
                <article className={`journal-post ${isOpen ? 'journal-post-open' : ''}`} key={post.id || post.number}>
                  <button
                    type="button"
                    className="journal-post-trigger"
                    aria-expanded={isOpen}
                    aria-controls={`blog-post-${post.number}`}
                    onClick={() => togglePost(post.number)}
                  >
                    <span className="journal-post-copy">
                      <span className="kicker">{post.category} <i>·</i> {post.readTime}</span>
                      <strong>{post.title}</strong>
                      <span className="journal-post-excerpt">{post.excerpt}</span>
                    </span>
                    <span className="journal-post-action"><span>{isOpen ? 'CLOSE' : 'READ'}</span><Plus size={18} /></span>
                  </button>
                  {isOpen && (
                    <div id={`blog-post-${post.number}`} className="journal-post-body">
                      {post.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                      <a className="blog-discuss-link" href={`mailto:${data.siteConfig.email}?subject=${encodeURIComponent(post.title)}`}>
                        Discuss this note <ArrowUpRight size={14} />
                      </a>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        </section>
      </main>
      <footer className="journal-footer">
        <a className="brand" href="/" onClick={event => go(event, '/')}>PRK<span>.</span></a>
        <span>BLOG <i>—</i> {data.siteConfig.name.toUpperCase()}</span>
        <div className="journal-footer-links">
          <a href="/gallery-blog" onClick={event => go(event, '/gallery-blog')}>MEDIA ARCHIVE <ArrowUpRight size={14} /></a>
          <a href={`mailto:${data.siteConfig.email}`}>GET IN TOUCH <ArrowUpRight size={14} /></a>
        </div>
      </footer>
    </>
  )
}

function GalleryBlogPage({ onNavigate, backgroundAudioStatus, onToggleBackgroundAudio }) {
  const { data } = usePortfolio()
  const archiveMedia = useArchiveMedia()
  const { media } = archiveMedia
  const go = (event, path) => {
    event.preventDefault()
    onNavigate(path)
  }

  return (
    <>
      <header className="journal-header">
        <nav className="journal-nav" aria-label="Gallery and blog navigation">
          <div className="journal-brand-group">
            <a className="brand" href="/" onClick={event => go(event, '/')}>PRK<span>.</span></a>
            <BackgroundAudioToggle status={backgroundAudioStatus} onToggle={onToggleBackgroundAudio} />
          </div>
          <span className="nav-edition">MEDIA ARCHIVE</span>
          <div className="journal-nav-links">
            <ThemeToggleButton />
            <a className="journal-back-link" href="/blog" onClick={event => go(event, '/blog')}>BLOG <ArrowUpRight size={13} /></a>
            <a className="journal-back-link" href="/" onClick={event => go(event, '/')}><ArrowLeft size={14} /> BACK TO PORTFOLIO</a>
          </div>
        </nav>
      </header>
      <main id="main-content" className="journal-page">
        <section className="journal-hero">
          <p className="kicker">PHOTOGRAPHS &amp; VIDEO</p>
          <h1>Personal <em>archive.</em></h1>
          <p>Photographs and moving images from my work, studies, and everyday life.</p>
          <div className="journal-meta">
            <span>{String(media.filter(item => item.type === 'image').length).padStart(2, '0')} PHOTOS</span>
            <i />
            <span>{String(media.filter(item => item.type === 'video').length).padStart(2, '0')} VIDEOS</span>
          </div>
        </section>
        {media.length > 0 && (
          <section className="journal-media-section" aria-labelledby="journal-media-heading">
            <div className="journal-section-heading">
              <div><p className="kicker">BROWSE THE ARCHIVE</p><h2 id="journal-media-heading">Frames &amp; moments</h2></div>
            </div>
            <MenuGallery className="journal-archive-carousel" showHeading={false} archiveMedia={archiveMedia} />
          </section>
        )}
      </main>
      <footer className="journal-footer">
        <a className="brand" href="/" onClick={event => go(event, '/')}>PRK<span>.</span></a>
        <span>MEDIA ARCHIVE <i>—</i> {data.siteConfig.name.toUpperCase()}</span>
        <div className="journal-footer-links">
          <a href="/blog" onClick={event => go(event, '/blog')}>FIELD NOTES <ArrowUpRight size={14} /></a>
          <a href={`mailto:${data.siteConfig.email}`}>GET IN TOUCH <ArrowUpRight size={14} /></a>
        </div>
      </footer>
    </>
  )
}

function Footer({ onBackToTop, onNavigate, onOpenResume }) {
  const { data } = usePortfolio()
  const go = (event, path) => {
    event.preventDefault()
    onNavigate(path)
  }

  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-lead">
          <a className="brand footer-brand" href="#home" onClick={event => { event.preventDefault(); onBackToTop() }}>
            {data.siteConfig.brandMark}<span>.</span>
          </a>
          <p className="kicker">{data.siteConfig.name.toUpperCase()} · {data.siteConfig.location}</p>
          <h2>Have a good<br /><em>project in mind?</em></h2>
          <a className="button button-primary footer-cta" href={`mailto:${data.siteConfig.email}`}>
            Start a conversation <ArrowUpRight size={16} />
          </a>
        </div>
        <div className="footer-side">
          <div className="footer-links">
            <span className="kicker">EXPLORE</span>
            <a href="#work">Selected work <ArrowUpRight size={13} /></a>
            <a href="#project">Projects <ArrowUpRight size={13} /></a>
            <a href="#media">Media archive <ArrowUpRight size={13} /></a>
            <a href="/blog" onClick={event => go(event, '/blog')}>Field notes <ArrowUpRight size={13} /></a>
            <button type="button" onClick={onOpenResume}>Resume / CV <ArrowUpRight size={13} /></button>
          </div>
          <div className="footer-connect">
            <span className="kicker">CONNECT</span>
            <SocialLinks className="footer-social-row" showPending={false} />
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} {data.siteConfig.name}</span>
        <button type="button" onClick={onBackToTop}>Back to top <ArrowUpRight size={13} /></button>
        <span>{data.siteConfig.location}</span>
      </div>
    </footer>
  )
}

function useDialog(onClose) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    const previousFocus = document.activeElement
    const dialog = document.querySelector('[aria-modal="true"]')
    const getFocusable = () => [...(dialog?.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])') || [])]
    getFocusable()[0]?.focus()
    const handleKeys = event => {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key !== 'Tab' || !dialog) return
      const focusable = getFocusable()
      if (!focusable.length) {
        event.preventDefault()
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault()
        first.focus()
      }
    }
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', handleKeys)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeys)
      if (previousFocus instanceof HTMLElement) previousFocus.focus()
    }
  }, [onClose])
}

function DialogFrame({ children, onClose, className = '', label }) {
  useDialog(onClose)
  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}
    >
      <motion.section
        className={`modal ${className}`}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 24 }}
        transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
      >
        <button className="modal-close" type="button" aria-label="Close dialog" onClick={onClose}><X size={19} /></button>
        {children}
      </motion.section>
    </motion.div>
  )
}

function CaseStudyPanel({ item, onClose }) {
  const { data } = usePortfolio()
  return (
    <DialogFrame onClose={onClose} className="modal-panel" label={`${item.title} case study`}>
      <p className="kicker">{item.category}</p>
      <h2>{item.title}</h2>
      <p className="modal-overview">{item.detail}</p>
      <div className="modal-columns">
        <div><span className="modal-label">ROLE</span><p>Shopify Developer &amp; AI Prompter</p></div>
        <div><span className="modal-label">TOOLS</span><p>{item.tools.join(' · ')}</p></div>
      </div>
      <a className="modal-contact-link" href={`mailto:${data.siteConfig.email}`}>Discuss a similar project <ArrowUpRight size={16} /></a>
    </DialogFrame>
  )
}

function ProjectPanel({ project, onClose }) {
  const details = [
    ['ROLE', project.role],
    ['TEAM / CONTEXT', project.team],
    ['DURATION', project.duration],
    ['TECHNOLOGY', project.stack.join(' · ')],
  ].filter(([, value]) => value)
  if (project.highlights.length) details.push(['KEY HIGHLIGHTS', project.highlights.join(' · ')])
  return (
    <DialogFrame onClose={onClose} className="modal-panel" label={`${project.title} case study`}>
      <p className="kicker">FEATURED PROJECT</p>
      <h2>{project.title}</h2>
      <p className="modal-overview">{project.summary}</p>
      <div className="project-details">{details.map(([label, value]) => <div key={label}><span className="modal-label">{label}</span><p>{value}</p></div>)}</div>
      <div className="project-panel-links">
        {project.liveUrl && (
          <a className="modal-contact-link" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
            Open Live Demo <ExternalLink size={15} />
          </a>
        )}
        {project.githubUrl && (
          <a className="modal-contact-link" href={project.githubUrl} target="_blank" rel="noopener noreferrer">
            View GitHub Repository <GitHubIcon size={15} />
          </a>
        )}
      </div>
    </DialogFrame>
  )
}

function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname.replace(/\/+$/, '') || '/')
  const isBlogPage = pathname === '/blog'
  const isGalleryBlogPage = pathname === '/gallery-blog'
  const isAdminPage = pathname === '/admin'
  const [loaded, setLoaded] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [caseStudy, setCaseStudy] = useState(null)
  const [activeProject, setActiveProject] = useState(null)
  const [resumeOpen, setResumeOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('home')
  const [backgroundAudioStatus, setBackgroundAudioStatus] = useState('starting')
  const backgroundAudioRef = useRef(null)
  const backgroundAudioRequestRef = useRef(0)
  const { data } = usePortfolio()
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 })

  const closeCaseStudy = useCallback(() => setCaseStudy(null), [])
  const closeProject = useCallback(() => setActiveProject(null), [])
  const closeResume = useCallback(() => setResumeOpen(false), [])
  const jumpTop = useCallback(() => document.getElementById('home')?.scrollIntoView({ behavior: 'smooth' }), [])

  const playBackgroundAudio = useCallback(async () => {
    const audio = backgroundAudioRef.current
    if (!audio) return

    const requestId = ++backgroundAudioRequestRef.current
    setBackgroundAudioStatus('starting')
    try {
      await audio.play()
      if (requestId === backgroundAudioRequestRef.current && !audio.paused) {
        setBackgroundAudioStatus('playing')
      }
    } catch (error) {
      if (requestId !== backgroundAudioRequestRef.current) return
      if (error?.name === 'NotAllowedError') {
        setBackgroundAudioStatus('blocked')
        return
      }
      if (error?.name === 'AbortError' && audio.paused) {
        setBackgroundAudioStatus('off')
        return
      }
      setBackgroundAudioStatus('error')
      console.error('Background audio could not be played.', error)
    }
  }, [])

  const toggleBackgroundAudio = useCallback(() => {
    const audio = backgroundAudioRef.current
    if (!audio) return
    if (!audio.paused) {
      backgroundAudioRequestRef.current += 1
      audio.pause()
      setBackgroundAudioStatus('off')
      return
    }
    void playBackgroundAudio()
  }, [playBackgroundAudio])

  useEffect(() => {
    const audio = backgroundAudioRef.current
    if (!audio) return undefined
    audio.volume = 0.32
    void playBackgroundAudio()
    return () => {
      backgroundAudioRequestRef.current += 1
      audio.pause()
    }
  }, [playBackgroundAudio])

  useEffect(() => {
    if (backgroundAudioStatus !== 'blocked') return undefined

    const resumeOnInteraction = event => {
      if (event.target instanceof Element && event.target.closest('.background-audio-toggle')) return
      document.removeEventListener('pointerdown', resumeOnInteraction)
      document.removeEventListener('keydown', resumeOnInteraction)
      void playBackgroundAudio()
    }

    document.addEventListener('pointerdown', resumeOnInteraction)
    document.addEventListener('keydown', resumeOnInteraction)
    return () => {
      document.removeEventListener('pointerdown', resumeOnInteraction)
      document.removeEventListener('keydown', resumeOnInteraction)
    }
  }, [backgroundAudioStatus, playBackgroundAudio])

  const navigate = useCallback(targetPath => {
    const normalized = targetPath.replace(/\/+$/, '') || '/'
    setMenuOpen(false)
    setCaseStudy(null)
    setActiveProject(null)
    setResumeOpen(false)
    if (window.location.pathname !== normalized) {
      window.history.pushState({}, '', normalized)
    }
    setPathname(normalized)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  useEffect(() => {
    const syncPath = () => setPathname(window.location.pathname.replace(/\/+$/, '') || '/')
    window.addEventListener('popstate', syncPath)
    return () => window.removeEventListener('popstate', syncPath)
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => setLoaded(true), reduceMotion ? 300 : 2100)
    return () => window.clearTimeout(timer)
  }, [reduceMotion])

  useEffect(() => {
    const desc = document.querySelector('meta[name="description"]')
    if (isBlogPage) {
      document.title = 'Blog — Prabhat Kumar Rana'
      desc?.setAttribute('content', 'Practical field notes on Shopify storefronts, product systems, custom Liquid, and AI prompting.')
    } else if (isGalleryBlogPage) {
      document.title = 'Media Archive — Prabhat Kumar Rana'
      desc?.setAttribute('content', 'Photographs and videos from Prabhat Kumar Rana’s work, studies, and everyday life.')
    } else if (isAdminPage) {
      document.title = 'Content Studio — Prabhat Kumar Rana'
      desc?.setAttribute('content', 'Portfolio content management studio for projects, blog posts, media, and settings.')
    } else {
      document.title = 'Prabhat Kumar Rana — Shopify Developer & AI Prompter'
      desc?.setAttribute('content', 'Prabhat Kumar Rana is a Shopify Developer, E-commerce Specialist and AI Prompter with hands-on experience in Shopify store management, product optimization, app integrations, custom Liquid, SEO and creative digital content.')
    }
  }, [isAdminPage, isBlogPage, isGalleryBlogPage])

  useEffect(() => {
    if (isBlogPage || isGalleryBlogPage || isAdminPage) return undefined
    const targets = getNavItems(data).map(([id]) => document.getElementById(id)).filter(Boolean)
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (visible) setActiveSection(visible.target.id)
    }, { rootMargin: '-20% 0px -55% 0px', threshold: [0, 0.1, 0.25, 0.5] })
    targets.forEach(target => observer.observe(target))
    return () => observer.disconnect()
  }, [data, isAdminPage, isBlogPage, isGalleryBlogPage])

  return (
    <MotionConfig reducedMotion="user">
      <>
        <audio
          ref={backgroundAudioRef}
          className="background-audio"
          src="/media/background-audio.mp3"
          autoPlay
          loop
          preload="auto"
          aria-hidden="true"
        />
        <a className="skip-link" href="#main-content">Skip to main content</a>
        <motion.div className="progress" style={{ scaleX }} aria-hidden="true" />
        <Loader done={loaded} reduceMotion={reduceMotion} />
        <CustomCursor />
        <GlobalParticleBackground introActive={!loaded} />
        <AnimatePresence mode="wait">
          {isAdminPage ? (
            <motion.div className="app-page" key="admin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
              <AdminPage
                onNavigate={navigate}
                backgroundAudioStatus={backgroundAudioStatus}
                onToggleBackgroundAudio={toggleBackgroundAudio}
              />
            </motion.div>
          ) : isBlogPage ? (
            <motion.div className="app-page" key="blog" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
              <BlogPage
                onNavigate={navigate}
                backgroundAudioStatus={backgroundAudioStatus}
                onToggleBackgroundAudio={toggleBackgroundAudio}
              />
            </motion.div>
          ) : isGalleryBlogPage ? (
            <motion.div className="app-page" key="gallery-blog" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
              <GalleryBlogPage
                onNavigate={navigate}
                backgroundAudioStatus={backgroundAudioStatus}
                onToggleBackgroundAudio={toggleBackgroundAudio}
              />
            </motion.div>
          ) : (
            <motion.div className="app-page" key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
              <Navigation
                menuOpen={menuOpen}
                setMenuOpen={setMenuOpen}
                activeSection={activeSection}
                onNavigate={navigate}
                backgroundAudioStatus={backgroundAudioStatus}
                onToggleBackgroundAudio={toggleBackgroundAudio}
              />
              <main id="main-content">
                <FeaturedProject onOpenProject={setActiveProject} />
                <Hero onOpenResume={() => setResumeOpen(true)} />
                <Reel />
                <About />
                <Experience />
                <Work onOpen={setCaseStudy} />
                <Skills />
                <MediaArchive />
                <Education />
                <Testimonials Reveal={Reveal} />
                <Contact />
              </main>
              <Footer onBackToTop={jumpTop} onNavigate={navigate} onOpenResume={() => setResumeOpen(true)} />
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {caseStudy && <CaseStudyPanel item={caseStudy} onClose={closeCaseStudy} />}
          {activeProject && <ProjectPanel project={activeProject} onClose={closeProject} />}
          {resumeOpen && <ResumeModal onClose={closeResume} />}
        </AnimatePresence>
      </>
    </MotionConfig>
  )
}

export default App
