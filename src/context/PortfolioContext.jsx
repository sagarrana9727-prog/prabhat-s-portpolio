import { useCallback, useEffect, useMemo, useState } from 'react'
import { PortfolioContext } from './portfolioStore'
import {
  defaultCertifications,
  defaultEducation,
  defaultExperience,
  defaultFeaturedProjects,
  defaultJournalPosts,
  defaultPersonalMedia,
  defaultSiteConfig,
  defaultSocialLinks,
  defaultTestimonials,
  skills as defaultSkills,
  workItems as defaultWorkItems,
} from '../data/portfolioData'

const DATA_STORAGE_KEY = 'prk_portfolio_cms_v3'
const LEGACY_DATA_STORAGE_KEYS = ['prk_portfolio_cms_v2', 'prk_portfolio_cms_v1']
const THEME_STORAGE_KEY = 'prk_theme_v1'

const initialDataset = {
  siteConfig: defaultSiteConfig,
  socialLinks: defaultSocialLinks,
  experience: defaultExperience,
  education: defaultEducation,
  certifications: defaultCertifications,
  testimonials: defaultTestimonials,
  workItems: defaultWorkItems,
  featuredProjects: defaultFeaturedProjects,
  skills: defaultSkills,
  journalPosts: defaultJournalPosts,
  personalMedia: defaultPersonalMedia,
}

function keepPhonePrivate(data) {
  return {
    ...data,
    siteConfig: Object.fromEntries(Object.entries(data.siteConfig || {}).filter(([key]) => key !== 'phone' && key !== 'phoneHref')),
    socialLinks: (data.socialLinks || defaultSocialLinks).map(item => item.id === 'phone'
      ? { ...item, handle: 'Shared on request', url: '' }
      : item),
  }
}

const previousDefaultWork = {
  'work-01': ['Shopify product management', 'Clean catalogues are the quiet engine of a useful store.', 'Product creation and management across names, descriptions, tags, image ALT text, collections and catalogue organization.'],
  'work-02': ['Shopify app integration', 'Connecting the right app to the right customer moment.', 'Worked with bulk order and offer apps, product rating and review apps, wishlist apps and other app-based functionality.'],
  'work-03': ['Custom Liquid', 'Small pieces of code that make a store feel considered.', 'Worked with Shopify Liquid to add and customize store functionality, including wishlist functionality.'],
  'work-04': ['One feature. Two approaches.', 'Comparing custom Liquid-based and app-based wishlist integration.', 'Worked with both custom Liquid-based wishlist functionality and app-based wishlist integration.'],
  'work-05': ['SEO & content optimization', 'Making every product detail easier to understand and find.', 'Product titles, descriptions, tags, image ALT text, collection and content organization, website content and banner-related content.'],
  'work-06': ['Creative content', 'Visual assets that give the store a point of view.', 'Canva, website banners, promotional creatives, visual content preparation, AI image generation and creative asset generation.'],
}

function migrateLegacyDataset(parsed) {
  const instagram = defaultSocialLinks.find(item => item.id === 'instagram')
  const project = defaultFeaturedProjects.find(item => item.id === 'secure-image-message-encoder')
  const inkhubExperience = defaultExperience.find(item => item.id === 'inkhub-tattoos')
  const siteConfig = { ...(parsed.siteConfig || {}) }
  const previousHeroSummary = 'I shape thoughtful storefronts through product systems, useful integrations, custom Liquid and considered creative content.'
  const previousAboutSummary = 'I have hands-on experience with Shopify stores across product management, catalogue organization, app integrations, custom Liquid functionality, SEO optimization and creative website content.'
  const previousExperienceSummary = 'Store management, product organization, app integrations, Liquid customization, SEO content and creative digital output.'
  if (siteConfig.heroSummary === previousHeroSummary) siteConfig.heroSummary = defaultSiteConfig.heroSummary
  if (siteConfig.aboutSummary === previousAboutSummary) siteConfig.aboutSummary = defaultSiteConfig.aboutSummary

  const workItems = Array.isArray(parsed.workItems)
    ? parsed.workItems.flatMap(item => {
      const previous = previousDefaultWork[item.id]
      if (!previous || item.title !== previous[0] || item.description !== previous[1] || item.detail !== previous[2]) return [item]
      return defaultWorkItems.some(current => current.id === item.id)
        ? [defaultWorkItems.find(current => current.id === item.id)]
        : []
    })
    : defaultWorkItems

  return {
    ...parsed,
    siteConfig,
    socialLinks: Array.isArray(parsed.socialLinks)
      ? parsed.socialLinks.some(item => item.id === 'instagram')
        ? parsed.socialLinks.map(item => item.id === 'instagram' && !item.url ? { ...item, ...instagram } : item)
        : [...parsed.socialLinks, instagram]
      : defaultSocialLinks,
    featuredProjects: Array.isArray(parsed.featuredProjects)
      ? parsed.featuredProjects.some(item => item.id === project.id)
        ? parsed.featuredProjects
        : [...parsed.featuredProjects, project]
      : defaultFeaturedProjects,
    experience: Array.isArray(parsed.experience)
      ? parsed.experience.map(item => {
        if (item.id !== 'inkhub-tattoos') return item
        return {
          ...item,
          summary: item.summary === previousExperienceSummary ? inkhubExperience.summary : item.summary,
          offerLetterUrl: item.offerLetterUrl || inkhubExperience.offerLetterUrl,
        }
      })
      : defaultExperience,
    workItems,
  }
}

function loadSavedDataset() {
  try {
    const savedData = window.localStorage.getItem(DATA_STORAGE_KEY)
    const raw = savedData || LEGACY_DATA_STORAGE_KEYS.map(key => window.localStorage.getItem(key)).find(Boolean)
    if (!raw) return initialDataset
    let parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') parsed = {}
    if (!savedData) parsed = migrateLegacyDataset(parsed)
    return keepPhonePrivate({
      ...initialDataset,
      ...parsed,
      siteConfig: { ...defaultSiteConfig, ...(parsed?.siteConfig || {}) },
    })
  } catch {
    return initialDataset
  }
}

function loadSavedTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // Ignore storage read errors in restricted environments.
  }
  return 'dark'
}

export function PortfolioProvider({ children }) {
  const [data, setData] = useState(loadSavedDataset)
  const [theme, setTheme] = useState(loadSavedTheme)

  useEffect(() => {
    try {
      window.localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(data))
    } catch {
      // Ignore storage quota errors.
    }
  }, [data])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f5f4f0' : '#08090b')
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Ignore storage write errors.
    }
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme(current => (current === 'dark' ? 'light' : 'dark'))
  }, [])

  const updateSiteConfig = useCallback(patch => {
    setData(prev => ({ ...prev, siteConfig: { ...prev.siteConfig, ...patch } }))
  }, [])

  const updateCollection = useCallback((key, updater) => {
    setData(prev => ({
      ...prev,
      [key]: typeof updater === 'function' ? updater(prev[key]) : updater,
    }))
  }, [])

  const resetAllData = useCallback(() => {
    setData(initialDataset)
    try {
      window.localStorage.removeItem(DATA_STORAGE_KEY)
    LEGACY_DATA_STORAGE_KEYS.forEach(key => window.localStorage.removeItem(key))
    } catch {
      // Ignore storage errors.
    }
  }, [])

  const exportJson = useCallback(() => JSON.stringify(data, null, 2), [data])

  const importJson = useCallback(rawJson => {
    const parsed = JSON.parse(rawJson)
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Invalid JSON structure')
    }
    setData(keepPhonePrivate({
      ...initialDataset,
      ...parsed,
      siteConfig: { ...defaultSiteConfig, ...(parsed.siteConfig || {}) },
    }))
  }, [])

  const value = useMemo(
    () => ({
      data,
      theme,
      setTheme,
      toggleTheme,
      updateSiteConfig,
      updateCollection,
      resetAllData,
      exportJson,
      importJson,
    }),
    [data, theme, toggleTheme, updateSiteConfig, updateCollection, resetAllData, exportJson, importJson],
  )

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>
}
