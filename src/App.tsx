import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import BlueprintPortrait from './components/BlueprintPortrait'
import IntroReveal from './components/IntroReveal'
import SnowControls from './components/SnowControls'
import ProjectCaseStudy from './components/ProjectCaseStudy'
import { SceneBoundary } from './components/SceneBoundary'
import { portfolioLayout } from './constants'
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion'
import './App.css'

const WireframeScene = lazy(() => import('./components/WireframeScene'))
const SkillsScene = lazy(() => import('./components/SkillsScene'))

function StillWireframe({
  unfolded,
  rotation,
}: {
  unfolded: boolean
  rotation: [number, number]
}) {
  const { parts } = portfolioLayout.hero

  return (
    <svg className="hero-art__fallback" viewBox="0 0 640 440" aria-hidden="true">
      <g
        fill="none"
        stroke="#2447b7"
        strokeWidth="2"
        transform={`translate(320 220) rotate(${rotation[1] * 18}) scale(1 ${Math.max(0.75, 1 - Math.abs(rotation[0]) * 0.06)}) translate(-320 -220)`}
      >
        <path d="M198 112 320 50l122 62v184l-122 62-122-62z" opacity=".55" />
        <path d="m198 112 122 64 122-64M320 176v182" opacity=".55" />
        <g transform={unfolded ? 'translate(-166 0)' : 'translate(0 0)'}>
          <rect x="220" y="130" width="94" height="132" />
          <path d="M220 130 314 262" opacity=".5" />
          <text x="267" y="204" textAnchor="middle">{parts.panelA}</text>
        </g>
        <g transform={unfolded ? 'translate(166 0)' : 'translate(0 0)'}>
          <rect x="326" y="130" width="94" height="132" />
          <path d="m326 130 94 132" opacity=".5" />
          <text x="373" y="204" textAnchor="middle">{parts.panelB}</text>
        </g>
        <text x="320" y="226" textAnchor="middle">{parts.core}</text>
        <text x="320" y="400" textAnchor="middle">{parts.frame}</text>
      </g>
    </svg>
  )
}

function SceneLoader() {
  return (
    <div className="scene-loader" role="status" aria-label={portfolioLayout.sceneLoaderLabel}>
      <span className="scene-loader__orb" />
    </div>
  )
}

function SkillsSceneFallback() {
  return (
    <div className="skills-scene-fallback" aria-hidden="true">
      <span className="skills-scene-fallback__shape skills-scene-fallback__shape--one" />
      <span className="skills-scene-fallback__shape skills-scene-fallback__shape--two" />
      <span className="skills-scene-fallback__shape skills-scene-fallback__shape--three" />
    </div>
  )
}

function detectWebGLSupport() {
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2') || canvas.getContext('webgl')
    context?.getExtension('WEBGL_lose_context')?.loseContext()
    return Boolean(context)
  } catch (error) {
    console.error('Unable to check WebGL support.', error)
    return false
  }
}

function App() {
  const [activeSection, setActiveSection] = useState('home')
  const [menuOpen, setMenuOpen] = useState(false)
  const [projectFilter, setProjectFilter] = useState<string>('all')
  const [webGLAvailable] = useState(detectWebGLSupport)
  const location = useLocation()
  const navigate = useNavigate()
  const reducedMotion = usePrefersReducedMotion()
  const [introVisible, setIntroVisible] = useState(
    () => location.pathname === '/' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [snowEnabled, setSnowEnabled] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [snowAmount, setSnowAmount] = useState(46)
  const [snowSpeed, setSnowSpeed] = useState(0.9)
  const [snowWind, setSnowWind] = useState(0.1)
  const [modelUnfolded, setModelUnfolded] = useState(false)
  const [modelRotation, setModelRotation] = useState<[number, number]>([0, 0])
  const dragStart = useRef<{
    pointerId: number
    clientX: number
    clientY: number
    rotation: [number, number]
  } | null>(null)
  useEffect(() => {
    if (location.pathname !== '/') return

    const sections = portfolioLayout.navigation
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

  const closeMenu = () => setMenuOpen(false)
  const finishIntro = useCallback(() => setIntroVisible(false), [])
  const showIntro = introVisible && !reducedMotion && location.pathname === '/'
  const visibleProjects = portfolioLayout.projects.items.filter(
    (project) => projectFilter === 'all' || project.category === projectFilter,
  )
  const journeyEntries = [
    ...portfolioLayout.journey.entries,
    ...[...portfolioLayout.projects.items]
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
      })),
  ]
  const isProjectRoute = location.pathname.startsWith('/projects/')
  const handleModelPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if (event.target instanceof HTMLElement && event.target.closest('button')) return

    dragStart.current = {
      pointerId: event.pointerId,
      clientX: event.clientX,
      clientY: event.clientY,
      rotation: modelRotation,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const handleModelPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = dragStart.current
    if (!start || start.pointerId !== event.pointerId) return

    setModelRotation([
      start.rotation[0] + (event.clientY - start.clientY) * 0.008,
      start.rotation[1] + (event.clientX - start.clientX) * 0.008,
    ])
  }
  const finishModelDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (dragStart.current?.pointerId !== event.pointerId) return
    dragStart.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }
  const rotateModel = (direction: number) => {
    setModelRotation(([x, y]) => [x, y + direction * (Math.PI / 6)])
  }
  const resetModel = () => {
    setModelUnfolded(false)
    setModelRotation([0, 0])
  }

  return (
    <div className="site-shell">
      {showIntro && <IntroReveal onComplete={finishIntro} />}
      <div className="sky-glow sky-glow--one" aria-hidden="true" />
      <div className="sky-glow sky-glow--two" aria-hidden="true" />

      <header className="site-header" aria-hidden={showIntro}>
        <Link className="wordmark" to={isProjectRoute ? '/' : '#home'} onClick={closeMenu} aria-label={portfolioLayout.homeLabel}>
          <span className="wordmark__symbol" aria-hidden="true">N</span>
          <span>{portfolioLayout.name}</span>
        </Link>

        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          aria-label={menuOpen ? portfolioLayout.menuCloseLabel : portfolioLayout.menuOpenLabel}
          onClick={() => setMenuOpen((isOpen) => !isOpen)}
        >
          <span />
          <span />
        </button>

        <nav
          className={`primary-navigation${menuOpen ? ' primary-navigation--open' : ''}`}
          id="primary-navigation"
          aria-label={portfolioLayout.navigationLabel}
        >
          {portfolioLayout.navigation.map((item) => {
            const isActive = isProjectRoute ? item.id === 'projects' : activeSection === item.id

            const className = isActive ? 'nav-link nav-link--active' : 'nav-link'

            return isProjectRoute ? (
              <button
                className={`${className} nav-link--button`}
                type="button"
                key={item.id}
                onClick={() => {
                  closeMenu()
                  navigate(`/#${item.id}`)
                }}
                aria-current={isActive ? 'location' : undefined}
              >
                {item.label}
              </button>
            ) : (
              <a
                className={className}
                href={`#${item.id}`}
                key={item.id}
                onClick={closeMenu}
                aria-current={isActive ? 'location' : undefined}
              >
                {item.label}
              </a>
            )
          })}
          {isProjectRoute ? (
            <button
              className="nav-cta nav-cta--button"
              type="button"
              onClick={() => {
                closeMenu()
                navigate('/#contact')
              }}
            >
              {portfolioLayout.contactAction} <span aria-hidden="true">↗</span>
            </button>
          ) : (
            <a className="nav-cta" href="#contact" onClick={closeMenu}>
              {portfolioLayout.contactAction} <span aria-hidden="true">↗</span>
            </a>
          )}
        </nav>
      </header>

      <main aria-hidden={showIntro}>
        <Routes>
          <Route path="/" element={
            <>
        <section className="hero hero--notebook section-wrap" id="home" aria-labelledby="hero-title">
          <div className="hero__copy">
            <p className="eyebrow"><span className="status-dot" />{portfolioLayout.kicker}</p>
            <h1 id="hero-title">
              {portfolioLayout.heroTitle[0]}<br />
              <span>{portfolioLayout.heroTitle[1]}</span>
            </h1>
            <p className="hero__intro">{portfolioLayout.intro}</p>
            <div className="hero__actions">
              <a className="button button--primary" href="#projects">
                {portfolioLayout.projectsAction} <span aria-hidden="true">↓</span>
              </a>
              <a className="text-link" href="#about">
                {portfolioLayout.aboutAction} <span aria-hidden="true">↗</span>
              </a>
            </div>
            <div className="hero__caption">
              <span className="caption-line" />
              <span>{portfolioLayout.caption}</span>
            </div>
          </div>

          <div className="hero-scene-stack">
            <div
              className={`hero-art hero-art--notebook${snowEnabled && !webGLAvailable ? ' hero-art--snow' : ''}`}
              role="group"
              aria-label={portfolioLayout.hero.modelLabel}
              onPointerDown={handleModelPointerDown}
              onPointerMove={handleModelPointerMove}
              onPointerUp={finishModelDrag}
              onPointerCancel={finishModelDrag}
            >
              {!webGLAvailable && <StillWireframe unfolded={modelUnfolded} rotation={modelRotation} />}
              {webGLAvailable && (
                <SceneBoundary fallback={<StillWireframe unfolded={modelUnfolded} rotation={modelRotation} />}>
                  <Suspense fallback={<SceneLoader />}>
                    <WireframeScene
                      unfolded={modelUnfolded}
                      rotation={modelRotation}
                      snowEnabled={snowEnabled}
                      snowAmount={snowAmount}
                      snowSpeed={snowSpeed}
                      snowWind={snowWind}
                      reducedMotion={reducedMotion}
                      labels={portfolioLayout.hero.parts}
                    />
                  </Suspense>
                </SceneBoundary>
              )}
            </div>
            <ul className="wireframe-accessible-labels" aria-label={portfolioLayout.hero.partsLabel}>
              {Object.values(portfolioLayout.hero.parts).map((part) => <li key={part}>{part}</li>)}
            </ul>
            <div className="wireframe-controls" role="group" aria-label={portfolioLayout.hero.controlsLabel}>
              <button
                type="button"
                aria-pressed={modelUnfolded}
                onClick={() => setModelUnfolded((unfolded) => !unfolded)}
              >
                {modelUnfolded ? portfolioLayout.hero.foldLabel : portfolioLayout.hero.unfoldLabel}
              </button>
              <button type="button" aria-label={portfolioLayout.hero.rotateLeftLabel} onClick={() => rotateModel(-1)}>
                ↶
              </button>
              <button type="button" aria-label={portfolioLayout.hero.rotateRightLabel} onClick={() => rotateModel(1)}>
                ↷
              </button>
              <button type="button" aria-label={portfolioLayout.hero.resetLabel} onClick={resetModel}>
                ↺
              </button>
            </div>
            <p className="wireframe-instructions">{portfolioLayout.hero.dragHint}</p>
            <SnowControls
              enabled={snowEnabled}
              amount={snowAmount}
              speed={snowSpeed}
              wind={snowWind}
              onToggle={() => setSnowEnabled((enabled) => !enabled)}
              onAmountChange={setSnowAmount}
              onSpeedChange={setSnowSpeed}
              onWindChange={setSnowWind}
            />
          </div>

          <a className="scroll-cue" href="#about" aria-label={portfolioLayout.scrollLabel}>
            <span /> {portfolioLayout.scrollAction}
          </a>
        </section>

        <section className="about-notebook" id="about" aria-labelledby="about-title">
          <div className="about-notebook__inner">
            <div className="section-heading">
              <p className="section-eyebrow">{portfolioLayout.about.eyebrow}</p>
              <h2 id="about-title">{portfolioLayout.about.title}</h2>
            </div>
            <div className="about-layout">
              <div className="about-copy about-story">
                <p className="about-story__lead">{portfolioLayout.about.story.lead}</p>
                <dl className="about-story__entries">
                  {portfolioLayout.about.story.entries.map((entry) => (
                    <div key={entry.label}>
                      <dt>{entry.label}</dt>
                      <dd>{entry.value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="resume-action">
                  <a
                    className="resume-action__button"
                    href={portfolioLayout.about.resume.downloadPath}
                    download
                  >
                    {portfolioLayout.about.resume.buttonLabel}
                    <span aria-hidden="true">↓</span>
                  </a>
                </div>
              </div>
              <BlueprintPortrait
                src={portfolioLayout.about.portrait.src}
                alt={portfolioLayout.about.portrait.alt}
                caption={portfolioLayout.about.portrait.caption}
                loadingLabel={portfolioLayout.about.portrait.loadingLabel}
                errorLabel={portfolioLayout.about.portrait.errorLabel}
              />
            </div>
            <div className="what-i-do">
              {portfolioLayout.about.cards.map((card) => (
                <article className="what-card" key={card.number}>
                  <span className="what-card__number">{card.number}</span>
                  <span className="what-card__icon" aria-hidden="true">{card.icon}</span>
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="content-section section-wrap skills-notebook" id="skills" aria-labelledby="skills-title">
          <div className="section-heading section-heading--compact">
            <p className="section-eyebrow">{portfolioLayout.skills.eyebrow}</p>
            <h2 id="skills-title">{portfolioLayout.skills.title}</h2>
            <p className="section-description">{portfolioLayout.skills.description}</p>
          </div>
          <div className="skills-layout">
            <div className="skills-groups">
              {portfolioLayout.skills.groups.map((group) => (
                <article className="skill-group" key={group.name}>
                  <h3>{group.name}</h3>
                  <div className="skill-chips">
                    {group.items.map((skill) => (
                      <span className="skill-chip" key={skill}>{skill}</span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
            <div className="skills-scene" role="img" aria-label={portfolioLayout.skillsSceneLabel}>
              {!webGLAvailable && <SkillsSceneFallback />}
              {webGLAvailable && (
                <SceneBoundary fallback={<SkillsSceneFallback />}>
                  <Suspense fallback={<SceneLoader />}>
                    <SkillsScene reducedMotion={reducedMotion} />
                  </Suspense>
                </SceneBoundary>
              )}
            </div>
          </div>
        </section>

        <section className="content-section section-wrap journey-notebook" id="journey" aria-labelledby="journey-title">
          <div className="section-heading section-heading--compact">
            <p className="section-eyebrow">{portfolioLayout.journey.eyebrow}</p>
            <h2 id="journey-title">{portfolioLayout.journey.title}</h2>
          </div>
          <ol className="journey-list">
            {journeyEntries.map((entry) => (
              <li className="journey-entry" key={entry.title}>
                <span className="journey-entry__marker" aria-hidden="true" />
                <div className="journey-entry__content">
                  <div className="journey-entry__meta">
                    <span className="journey-entry__type">{entry.type}</span>
                    {entry.date && <span className="journey-entry__date">{entry.date}</span>}
                  </div>
                  <h3>{entry.title}</h3>
                  <p className="journey-entry__organization">{entry.organization}</p>
                  <p>{entry.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="projects-notebook" id="projects" aria-labelledby="projects-title">
          <div className="projects-notebook__inner">
            <div className="section-heading section-heading--compact">
              <p className="section-eyebrow">{portfolioLayout.projects.eyebrow}</p>
              <h2 id="projects-title">{portfolioLayout.projects.title}</h2>
              <p className="section-description">{portfolioLayout.projects.description}</p>
            </div>
            <div className="project-filters" aria-label={portfolioLayout.projects.eyebrow}>
              {portfolioLayout.projects.filters.map((filter) => (
                <button
                  className={projectFilter === filter.id ? 'filter-button filter-button--active' : 'filter-button'}
                  type="button"
                  key={filter.id}
                  aria-pressed={projectFilter === filter.id}
                  onClick={() => setProjectFilter(filter.id)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
            <div className="project-grid">
              {visibleProjects.map((project) => {
                return (
                  <article className="project-card" key={project.id}>
                    <div className={`project-card__art project-card__art--${project.number}`} aria-hidden="true">
                      <span className="project-card__art-mark">
                        {project.id === 'mini-git' ? '{ git }' : project.id === 'online-judge' ? '</>' : 'IP'}
                      </span>
                      <span className="project-card__art-mark-rule" />
                      <span className="project-card__art-index">{project.number}</span>
                    </div>
                    <div className="project-card__body">
                      <div className="project-card__meta">
                        <span>{project.categoryLabel}</span>
                        <span className="project-card__index">{project.number}</span>
                      </div>
                      <h3>{project.name}</h3>
                      <p>{project.description}</p>
                      <div className="project-card__tags">
                        {project.tags.map((tag) => <span key={tag}>{tag}</span>)}
                      </div>
                      <Link
                        className="project-card__details"
                        to={`/projects/${project.id}`}
                        aria-label={`${portfolioLayout.projects.caseStudyLabel}: ${project.name}`}
                      >
                        {portfolioLayout.projects.caseStudyLabel} <span aria-hidden="true">↗</span>
                      </Link>
                    </div>
                  </article>
                )
              })}
            </div>
          </div>
        </section>

        <section className="problem-solving section-wrap" aria-labelledby="problem-title">
          <div>
            <p className="section-eyebrow">{portfolioLayout.problemSolving.eyebrow}</p>
            <h2 id="problem-title">{portfolioLayout.problemSolving.title}</h2>
            <p>{portfolioLayout.problemSolving.description}</p>
          </div>
          <div className="problem-solving__metric">
            <strong>{portfolioLayout.problemSolving.solvedCount}</strong>
            <span>{portfolioLayout.problemSolving.solvedLabel}</span>
            {portfolioLayout.problemSolving.link && (
              <a
                className="problem-solving__platform"
                href={portfolioLayout.problemSolving.link}
                target="_blank"
                rel="noopener noreferrer"
              >
                {portfolioLayout.problemSolving.platform}
              </a>
            )}
          </div>
        </section>

            </>
          } />
          <Route path="/projects/:projectId" element={<ProjectCaseStudy />} />
          <Route path="*" element={<ProjectCaseStudy />} />
        </Routes>
      </main>

      <footer className="site-footer section-wrap" id="contact" aria-hidden={showIntro}>
        <span>{portfolioLayout.footer}</span>
        <nav className="site-footer__socials" aria-label={portfolioLayout.socialLinksLabel}>
          {portfolioLayout.socialLinks.map((socialLink) => (
            <a href={socialLink.href} key={socialLink.label} target="_blank" rel="noopener noreferrer">
              {socialLink.label}
            </a>
          ))}
        </nav>
        {isProjectRoute ? (
          <button className="site-footer__home" type="button" onClick={() => navigate('/#home')}>
            {portfolioLayout.footerAction} <span aria-hidden="true">↑</span>
          </button>
        ) : (
          <a href="#home">{portfolioLayout.footerAction} <span aria-hidden="true">↑</span></a>
        )}
      </footer>
    </div>
  )
}

export default App
