import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, ChevronDown, LayoutGrid, List } from 'lucide-react'
import { Link } from 'react-router-dom'
import { portfolioData } from '../constants'
import MagneticProjectCard from './MagneticProjectCard'

interface ProjectsShowcaseProps {
  reducedMotion: boolean
}

export default function ProjectsShowcase({ reducedMotion }: ProjectsShowcaseProps) {
  const [projectFilter, setProjectFilter] = useState<string>('all')
  // Default to the editorial moving-preview List showcase (matches reference screenshots!)
  const [projectView, setProjectView] = useState<'list' | 'grid'>('list')
  const [expandedFlowId, setExpandedFlowId] = useState<string | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  const previewRef = useRef<HTMLDivElement | null>(null)
  const innerImgRef = useRef<HTMLImageElement | null>(null)
  const mouse = useRef({ x: 0, y: 0 })
  const delayed = useRef({ x: 0, y: 0, rot: 0, scale: 0, opacity: 0 })
  const hoveringRef = useRef(false)
  const rafRef = useRef<number | null>(null)

  const visibleProjects = portfolioData.projects.items.filter(
    (project) => projectFilter === 'all' || project.category === projectFilter,
  )

  const hoveredProject =
    portfolioData.projects.items.find((p) => p.id === hoveredId) ?? visibleProjects[0]

  const runPreviewLoop = useCallback(() => {
    const step = () => {
      const m = mouse.current
      const d = delayed.current
      const dx = m.x - d.x
      const dy = m.y - d.y

      d.x += dx * 0.1
      d.y += dy * 0.1

      const targetRot = hoveringRef.current ? Math.max(-8, Math.min(8, dx * 0.12)) : 0
      d.rot += (targetRot - d.rot) * 0.12

      const targetScale = hoveringRef.current ? 1 : 0.72
      const targetOpacity = hoveringRef.current ? 1 : 0
      d.scale += (targetScale - d.scale) * 0.14
      d.opacity += (targetOpacity - d.opacity) * 0.16

      const el = previewRef.current
      if (el) {
        if (d.opacity < 0.01) {
          el.style.visibility = 'hidden'
        } else {
          el.style.visibility = 'visible'
          el.style.opacity = d.opacity.toFixed(3)
          el.style.transform = `translate3d(${d.x.toFixed(1)}px, ${d.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${d.scale.toFixed(3)}) rotate(${d.rot.toFixed(2)}deg)`
        }
      }

      const img = innerImgRef.current
      if (img) {
        const px = Math.max(-14, Math.min(14, -dx * 0.18))
        const py = Math.max(-10, Math.min(10, -dy * 0.18))
        img.style.transform = `scale(1.08) translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`
      }

      if (!hoveringRef.current && d.opacity < 0.01) {
        rafRef.current = null
        return
      }
      rafRef.current = window.requestAnimationFrame(step)
    }

    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(step)
    }
  }, [])

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const handleRowEnter = (id: string, e: React.MouseEvent<HTMLElement>) => {
    setHoveredId(id)
    if (reducedMotion || window.matchMedia('(pointer: coarse)').matches) return
    mouse.current.x = e.clientX
    mouse.current.y = e.clientY
    if (!hoveringRef.current) {
      delayed.current.x = e.clientX
      delayed.current.y = e.clientY
    }
    hoveringRef.current = true
    runPreviewLoop()
  }

  const handleListMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || window.matchMedia('(pointer: coarse)').matches) return
    mouse.current.x = e.clientX
    mouse.current.y = e.clientY
  }

  const handleListLeave = () => {
    hoveringRef.current = false
    setHoveredId(null)
    runPreviewLoop()
  }

  return (
    <section
      className="band band--contrast projects-showcase"
      id="projects"
      aria-labelledby="projects-title"
    >
      <div className="section-inner">
        <div className="projects-head" data-scroll-reveal>
          <div className="section-heading section-heading--compact">
            <p className="section-eyebrow">{portfolioData.projects.eyebrow}</p>
            <h2 id="projects-title">
              Things I’ve <span className="heading-serif-accent">shipped.</span>
            </h2>
            <p className="section-description">{portfolioData.projects.description}</p>
          </div>

          <div className="projects-toolbar">
            <div className="project-filters" role="group" aria-label="Filter projects by category">
              {portfolioData.projects.filters.map((filter) => (
                <button
                  className={
                    projectFilter === filter.id ? 'filter-pill-dark is-active' : 'filter-pill-dark'
                  }
                  type="button"
                  key={filter.id}
                  aria-pressed={projectFilter === filter.id}
                  onClick={() => setProjectFilter(filter.id)}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            <div className="view-toggle-dark" role="group" aria-label="Switch project layout">
              <button
                type="button"
                className={projectView === 'list' ? 'view-toggle-dark__btn is-active' : 'view-toggle-dark__btn'}
                aria-pressed={projectView === 'list'}
                onClick={() => setProjectView('list')}
              >
                <List size={15} aria-hidden="true" />
                <span>Index</span>
              </button>
              <button
                type="button"
                className={projectView === 'grid' ? 'view-toggle-dark__btn is-active' : 'view-toggle-dark__btn'}
                aria-pressed={projectView === 'grid'}
                onClick={() => setProjectView('grid')}
              >
                <LayoutGrid size={15} aria-hidden="true" />
                <span>Cards</span>
              </button>
            </div>
          </div>
        </div>

        {projectView === 'list' ? (
          <div
            className="editorial-project-list"
            onMouseMove={handleListMove}
            onMouseLeave={handleListLeave}
          >
            {visibleProjects.map((project) => {
              const isHovered = hoveredId === project.id

              return (
                <Link
                  key={project.id}
                  to={`/projects/${project.id}`}
                  className={`editorial-row${isHovered ? ' is-hovered' : ''}`}
                  onMouseEnter={(e) => handleRowEnter(project.id, e)}
                  onFocus={() => setHoveredId(project.id)}
                  onBlur={() => setHoveredId(null)}
                >
                  <div className="editorial-row__index">
                    <span className="editorial-row__num">{project.number}</span>
                    <ArrowRight
                      size={16}
                      className="editorial-row__arrow"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="editorial-row__main">
                    <h3>{project.name}</h3>
                    <div className="editorial-row__tags">
                      <span className="editorial-tag">{project.categoryLabel}</span>
                      <span className="editorial-tag">{project.date}</span>
                      {project.tags.map((tag) => (
                        <span className="editorial-tag" key={tag}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <span className="editorial-row__cta">
                    <span>View project</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </Link>
              )
            })}

            {/* Spring-smoothed floating preview with hollow vermilion VIEW ring */}
            <div
              ref={previewRef}
              className="hover-preview-portal"
              aria-hidden="true"
            >
              <div className="hover-preview-portal__frame">
                {hoveredProject && (
                  <img
                    ref={innerImgRef}
                    src={hoveredProject.cover}
                    alt=""
                  />
                )}
                <div className="hover-preview-portal__ring">
                  <span>View</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="project-grid-cards">
            {visibleProjects.map((project) => {
              const isFlowOpen = expandedFlowId === project.id

              return (
                <MagneticProjectCard
                  className={`project-card-dark${isFlowOpen ? ' is-expanded' : ''}`}
                  key={project.id}
                  reducedMotion={reducedMotion}
                >
                  <span className="project-card-v2__spotlight" aria-hidden="true" />
                  <Link
                    to={`/projects/${project.id}`}
                    className="project-card-dark__cover"
                    aria-label={`Open ${project.name} case study`}
                  >
                    <img src={project.cover} alt={project.coverAlt} loading="lazy" />
                  </Link>

                  <div className="project-card-dark__body">
                    <div className="project-card-dark__meta">
                      <span>{project.categoryLabel}</span>
                      <span>{project.date}</span>
                    </div>
                    <h3>
                      <Link to={`/projects/${project.id}`}>{project.name}</Link>
                    </h3>
                    <p>{project.description}</p>

                    <div className="project-card-dark__tags">
                      {project.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>

                    <div className="project-card-dark__actions">
                      <Link className="project-action-dark" to={`/projects/${project.id}`}>
                        <span>Case study</span>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        className="project-toggle-dark"
                        aria-expanded={isFlowOpen}
                        onClick={() => setExpandedFlowId(isFlowOpen ? null : project.id)}
                      >
                        <span>{isFlowOpen ? 'Hide flow' : 'How it works'}</span>
                        <ChevronDown
                          size={14}
                          className={`toggle-chevron${isFlowOpen ? ' is-open' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    {isFlowOpen && (
                      <ol className="inline-flow-list inline-flow-list--dark">
                        {project.flow.map((step, idx) => (
                          <li key={step.label}>
                            <span className="inline-flow-list__num">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <div>
                              <strong>{step.label}</strong>
                              <p>{step.detail}</p>
                            </div>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                </MagneticProjectCard>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
