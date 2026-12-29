import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Blocks,
  Code2,
  Download,
  Shuffle,
} from 'lucide-react'
import { Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import ContactSection from './components/ContactSection'
import IntroReveal from './components/IntroReveal'
import ProjectCaseStudy from './components/ProjectCaseStudy'
import ProjectsShowcase from './components/ProjectsShowcase'
import { SceneBoundary } from './components/SceneBoundary'
import ScrollProgress from './components/ScrollProgress'
import SkillsSection from './components/SkillsSection'
import ThemeToggle from './components/ThemeToggle'
import type { RobotMode } from './components/RobotArmScene'
import { portfolioData, siteMeta } from './constants'
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion'
import { useTheme } from './hooks/useTheme'
import './styles/portfolio.css'

const RobotArmScene = lazy(() => import('./components/RobotArmScene'))

function RobotFallback({ mode }: { mode: RobotMode }) {
  return (
    <div className="robot-fallback" aria-hidden="true">
      {mode === 'name' ? (
        <span className="robot-fallback__word">NITIN</span>
      ) : (
        <div className="robot-fallback__blocks">
          <span style={{ background: '#eb5a4f' }} />
          <span style={{ background: '#ebd262' }} />
          <span style={{ background: '#5fa4e6' }} />
          <span style={{ background: '#6fc889' }} />
        </div>
      )}
    </div>
  )
}

function SceneLoader() {
  return (
    <div className="scene-loader" role="status" aria-label={portfolioData.sceneLoaderLabel}>
      <span className="scene-loader__orb" />
    </div>
  )
}

function detectWebGLSupport() {
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2') || canvas.getContext('webgl')
    context?.getExtension('WEBGL_lose_context')?.loseContext()
    return Boolean(context)
  } catch {
    return false
  }
}

function App() {
  const { theme, toggleTheme } = useTheme()
  const [activeSection, setActiveSection] = useState('home')
  const [menuState, setMenuState] = useState<{ locationKey: string } | null>(null)
  const [robotMode, setRobotMode] = useState<RobotMode>('name')
  const [scatterTrigger, setScatterTrigger] = useState(0)
  const [robotStatus, setRobotStatus] = useState(
    'Drag or push any letter — the sliding arm reaches and returns it.',
  )
  const [webGLAvailable] = useState(detectWebGLSupport)
  const navigationRef = useRef<HTMLElement | null>(null)
  const heroRef = useRef<HTMLElement | null>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const menuOpen = menuState?.locationKey === location.key
  const reducedMotion = usePrefersReducedMotion()
  const [introVisible, setIntroVisible] = useState(
    () =>
      location.pathname === '/' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  const finishIntro = useCallback(() => setIntroVisible(false), [])
  const showIntro = introVisible && !reducedMotion && location.pathname === '/'
  const isProjectRoute = location.pathname.startsWith('/projects/')

  useEffect(() => {
    if (location.pathname !== '/') return

    const sections = portfolioData.navigation
      .map(({ id }) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null)

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]

        if (visible) setActiveSection(visible.target.id)
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0, 0.2, 0.5] },
    )

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [location.pathname])

  useEffect(() => {
    if (showIntro || reducedMotion || location.pathname !== '/' || !heroRef.current) return

    const ctx = gsap.context(() => {
      gsap.from('[data-hero-enter]', {
        y: 20,
        opacity: 0,
        duration: 0.68,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })
    }, heroRef)

    return () => ctx.revert()
  }, [showIntro, reducedMotion, location.pathname])

  // Use data-revealed attribute so React className updates never hide revealed elements
  useEffect(() => {
    const revealElements = document.querySelectorAll<HTMLElement>('[data-scroll-reveal]')
    const shell = document.querySelector('.site-shell')
    if (!shell) return

    if (reducedMotion || !('IntersectionObserver' in window)) {
      revealElements.forEach((element) => {
        element.dataset.revealed = 'true'
      })
      return
    }

    shell.classList.add('scroll-reveal-ready')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          if (entry.target instanceof HTMLElement) {
            entry.target.dataset.revealed = 'true'
          }
          observer.unobserve(entry.target)
        })
      },
      { threshold: 0.06, rootMargin: '0px 0px -3% 0px' },
    )

    revealElements.forEach((element) => observer.observe(element))
    return () => {
      observer.disconnect()
      shell.classList.remove('scroll-reveal-ready')
    }
  }, [location.pathname, reducedMotion])

  useEffect(() => {
    if (!menuOpen) return

    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const links = navigationRef.current?.querySelectorAll<HTMLElement>('a, button')
    links?.[0]?.focus()

    const handleMenuKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuState(null)
        return
      }
      if (event.key !== 'Tab' || !links?.length) return
      const first = links[0]
      const last = links[links.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleMenuKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleMenuKeyDown)
      if (previousFocus instanceof HTMLElement) previousFocus.focus()
    }
  }, [menuOpen])

  const closeMenu = () => setMenuState(null)

  const journeyEntries = [
    ...portfolioData.journey.entries.map((entry) => ({
      ...entry,
      href: undefined as string | undefined,
    })),
    ...[...portfolioData.projects.items]
      .sort((first, second) => {
        const firstDate = Date.parse(first.date)
        const secondDate = Date.parse(second.date)
        if (!Number.isFinite(firstDate)) return Number.isFinite(secondDate) ? 1 : 0
        if (!Number.isFinite(secondDate)) return -1
        return firstDate - secondDate
      })
      .map((project) => ({
        type: 'Project',
        title: project.name,
        organization: project.categoryLabel,
        description: project.description,
        date: project.date,
        href: `/projects/${project.id}`,
      })),
  ]

  return (
    <div className="site-shell">
      <ScrollProgress />
      {showIntro && <IntroReveal onComplete={finishIntro} />}

      <header className="site-header" aria-hidden={showIntro}>
        <Link
          className="wordmark"
          to={isProjectRoute ? '/' : '#home'}
          onClick={closeMenu}
          aria-label={portfolioData.homeLabel}
        >
          <span className="wordmark__symbol" aria-hidden="true">
            N
          </span>
          <span>{portfolioData.name}</span>
        </Link>

        <div className="header-controls">
          <ThemeToggle theme={theme} onToggle={toggleTheme} className="theme-toggle--mobile" />
          <button
            className="menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            aria-label={menuOpen ? portfolioData.menuCloseLabel : portfolioData.menuOpenLabel}
            aria-haspopup="dialog"
            onClick={() => setMenuState(menuOpen ? null : { locationKey: location.key })}
          >
            <span />
            <span />
          </button>
        </div>

        <nav
          className={`primary-navigation${menuOpen ? ' is-open' : ''}`}
          id="primary-navigation"
          ref={navigationRef}
          role={menuOpen ? 'dialog' : undefined}
          aria-modal={menuOpen ? true : undefined}
          aria-label={portfolioData.navigationLabel}
        >
          {portfolioData.navigation.map((item) => {
            const isActive = isProjectRoute ? item.id === 'projects' : activeSection === item.id
            const className = isActive ? 'nav-link is-active' : 'nav-link'

            return isProjectRoute ? (
              <button
                className={className}
                type="button"
                key={item.id}
                onClick={() => {
                  closeMenu()
                  navigate(`/#${item.id}`)
                }}
                aria-current={isActive ? 'location' : undefined}
              >
                <span className="nav-link__clip">
                  <span className="nav-link__label" data-label={item.label}>
                    {item.label}
                  </span>
                </span>
              </button>
            ) : (
              <a
                className={className}
                href={`#${item.id}`}
                key={item.id}
                onClick={closeMenu}
                aria-current={isActive ? 'location' : undefined}
              >
                <span className="nav-link__clip">
                  <span className="nav-link__label" data-label={item.label}>
                    {item.label}
                  </span>
                </span>
              </a>
            )
          })}

          <ThemeToggle theme={theme} onToggle={toggleTheme} className="theme-toggle--desktop" />

          {isProjectRoute ? (
            <button
              className="nav-cta"
              type="button"
              onClick={() => {
                closeMenu()
                navigate('/#contact')
              }}
            >
              <span>{portfolioData.contactAction}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </button>
          ) : (
            <a className="nav-cta" href="#contact" onClick={closeMenu}>
              <span>{portfolioData.contactAction}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
        </nav>
      </header>

      <main
        aria-hidden={showIntro}
        className={isProjectRoute ? 'page-content page-content--project' : 'page-content'}
      >
        <Routes>
          <Route
            path="/"
            element={
              <>
                <section className="hero" id="home" ref={heroRef} aria-labelledby="hero-title">
                  <div className="hero__ambient" aria-hidden="true" />
                  <div className="hero__inner">
                    <div className="hero__copy">
                      <p className="eyebrow" data-hero-enter>
                        <span className="status-dot" />
                        {portfolioData.kicker}
                      </p>
                      <h1 id="hero-title" data-hero-enter>
                        {portfolioData.heroTitle[0]}
                        <br />
                        <span className="hero__title-accent">{portfolioData.heroTitle[1]}</span>
                      </h1>
                      <p className="hero__intro" data-hero-enter>
                        {portfolioData.intro}
                      </p>
                      <div className="hero__actions" data-hero-enter>
                        <a className="button button--primary" href="#projects">
                          <span>{portfolioData.projectsAction}</span>
                          <ArrowDown size={15} aria-hidden="true" />
                        </a>
                        <a className="text-link" href="#about">
                          <span>{portfolioData.aboutAction}</span>
                          <ArrowUpRight size={15} aria-hidden="true" />
                        </a>
                      </div>
                      <div className="hero__caption" data-hero-enter>
                        <span className="caption-line" aria-hidden="true" />
                        <span>{portfolioData.caption}</span>
                      </div>
                    </div>

                    <div className="hero-robot-stack" data-hero-enter>
                      <div
                        className="robot-stage"
                        role="group"
                        aria-label={portfolioData.hero.modelLabel}
                      >
                        {!webGLAvailable ? (
                          <RobotFallback mode={robotMode} />
                        ) : (
                          <SceneBoundary fallback={<RobotFallback mode={robotMode} />}>
                            <Suspense fallback={<SceneLoader />}>
                              <RobotArmScene
                                mode={robotMode}
                                scatterTrigger={scatterTrigger}
                                reducedMotion={reducedMotion}
                                theme={theme}
                                onStatusChange={setRobotStatus}
                              />
                            </Suspense>
                          </SceneBoundary>
                        )}
                      </div>

                      <div className="robot-dock" role="group" aria-label="Interactive arm controls">
                        <button
                          type="button"
                          className={`robot-dock__btn${robotMode === 'name' ? ' is-active' : ''}`}
                          aria-pressed={robotMode === 'name'}
                          aria-label={portfolioData.hero.nameModeLabel}
                          title={portfolioData.hero.nameModeLabel}
                          onClick={() => setRobotMode('name')}
                        >
                          <span className="robot-dock__letter">N</span>
                        </button>
                        <button
                          type="button"
                          className={`robot-dock__btn${robotMode === 'blocks' ? ' is-active' : ''}`}
                          aria-pressed={robotMode === 'blocks'}
                          aria-label={portfolioData.hero.blocksModeLabel}
                          title={portfolioData.hero.blocksModeLabel}
                          onClick={() => setRobotMode('blocks')}
                        >
                          <Blocks size={18} strokeWidth={2} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="robot-dock__play"
                          onClick={() => setScatterTrigger((n) => n + 1)}
                          title="Push pieces around so the robot arm picks them back up"
                        >
                          <Shuffle size={14} aria-hidden="true" />
                          <span>Push &amp; play</span>
                        </button>
                      </div>

                      <p className="robot-hint" aria-live="polite">
                        {robotStatus}
                      </p>
                    </div>
                  </div>

                  <a className="scroll-cue" href="#about" aria-label={portfolioData.scrollLabel}>
                    <span className="scroll-cue__line" aria-hidden="true" />
                    <span>{portfolioData.scrollAction}</span>
                  </a>
                </section>

                <section
                  className="band band--contrast about-section"
                  id="about"
                  aria-labelledby="about-title"
                >
                  <div className="section-inner">
                    <div className="section-heading" data-scroll-reveal>
                      <p className="section-eyebrow">{portfolioData.about.eyebrow}</p>
                      <h2 id="about-title">{portfolioData.about.title}</h2>
                    </div>

                    <div className="about-layout" data-scroll-reveal>
                      <div className="about-copy">
                        <p className="about-lead">{portfolioData.about.story.lead}</p>
                        <dl className="about-meta">
                          {portfolioData.about.story.entries.map((entry) => (
                            <div key={entry.label}>
                              <dt>{entry.label}</dt>
                              <dd>{entry.value}</dd>
                            </div>
                          ))}
                        </dl>
                        <div className="resume-action">
                          <a
                            className="button button--on-contrast"
                            href={portfolioData.about.resume.downloadPath}
                            download
                          >
                            <Download size={15} aria-hidden="true" />
                            <span>{portfolioData.about.resume.buttonLabel}</span>
                          </a>
                        </div>
                      </div>

                      <figure className="profile-photo-card">
                        <div className="profile-photo-card__frame">
                          <img
                            src={portfolioData.about.portrait.src}
                            alt={portfolioData.about.portrait.alt}
                            loading="eager"
                          />
                        </div>
                        <figcaption>{portfolioData.about.portrait.caption}</figcaption>
                      </figure>
                    </div>

                    <div className="focus-cards">
                      {portfolioData.about.cards.map((card) => (
                        <article className="focus-card" key={card.number} data-scroll-reveal>
                          <span className="focus-card__number">{card.number}</span>
                          <h3>{card.title}</h3>
                          <p>{card.description}</p>
                        </article>
                      ))}
                    </div>
                  </div>
                </section>

                <SkillsSection />

                <ProjectsShowcase reducedMotion={reducedMotion} />

                <section
                  className="band band--contrast-soft journey-section"
                  id="journey"
                  aria-labelledby="journey-title"
                >
                  <div className="section-inner">
                    <div className="section-heading section-heading--compact" data-scroll-reveal>
                      <p className="section-eyebrow">{portfolioData.journey.eyebrow}</p>
                      <h2 id="journey-title">{portfolioData.journey.title}</h2>
                    </div>

                    <ol className="journey-list">
                      {journeyEntries.map((entry) => (
                        <li className="journey-entry" key={entry.title} data-scroll-reveal>
                          <span className="journey-entry__marker" aria-hidden="true" />
                          <div className="journey-entry__meta">
                            <span className="journey-entry__type">{entry.type}</span>
                            {entry.date && <span className="journey-entry__date">{entry.date}</span>}
                          </div>
                          <div className="journey-entry__body">
                            <h3>
                              {entry.href ? (
                                <Link to={entry.href}>
                                  {entry.title} <ArrowUpRight size={15} aria-hidden="true" />
                                </Link>
                              ) : (
                                entry.title
                              )}
                            </h3>
                            <p className="journey-entry__org">{entry.organization}</p>
                            <p>{entry.description}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                </section>

                <section className="band band--base problem-section" aria-labelledby="problem-title">
                  <div className="section-inner problem-grid">
                    <div data-scroll-reveal>
                      <p className="section-eyebrow">{portfolioData.problemSolving.eyebrow}</p>
                      <h2 id="problem-title">{portfolioData.problemSolving.title}</h2>
                      <p className="section-description">
                        {portfolioData.problemSolving.description}
                      </p>
                    </div>
                    <div className="problem-metric" data-scroll-reveal>
                      <div className="problem-metric__icon" aria-hidden="true">
                        <Code2 size={18} />
                      </div>
                      <strong>{portfolioData.problemSolving.solvedCount}</strong>
                      <span>{portfolioData.problemSolving.solvedLabel}</span>
                      <a
                        className="problem-metric__link"
                        href={portfolioData.problemSolving.link}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span>{portfolioData.problemSolving.platform}</span>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </section>
              </>
            }
          />
          <Route path="/projects/:projectId" element={<ProjectCaseStudy />} />
          <Route path="*" element={<ProjectCaseStudy />} />
        </Routes>
      </main>

      <footer
        className="site-footer"
        id="contact"
        aria-hidden={showIntro}
        aria-labelledby="contact-title"
      >
        <div className="section-inner">
          <ContactSection />

          <div className="footer-bar">
            <span className="footer-bar__note">
              © {siteMeta.year} {portfolioData.footer}
            </span>
            <nav className="footer-bar__socials" aria-label={portfolioData.socialLinksLabel}>
              {portfolioData.socialLinks.map((socialLink) => (
                <a
                  href={socialLink.href}
                  key={socialLink.label}
                  target={socialLink.href.startsWith('http') ? '_blank' : undefined}
                  rel={socialLink.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                >
                  {socialLink.label}
                </a>
              ))}
            </nav>
            {isProjectRoute ? (
              <button
                className="footer-bar__top"
                type="button"
                onClick={() => navigate('/#home')}
              >
                <span>{portfolioData.footerAction}</span>
                <ArrowUp size={14} aria-hidden="true" />
              </button>
            ) : (
              <a className="footer-bar__top" href="#home">
                <span>{portfolioData.footerAction}</span>
                <ArrowUp size={14} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
