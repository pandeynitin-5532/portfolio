import { useEffect } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { portfolioData } from '../constants'
import ProjectFlowDiagram from './ProjectFlowDiagram'

function CaseStudyNotFound() {
  const navigate = useNavigate()

  return (
    <article className="project-case-study">
      <div className="project-case-study__inner">
        <p className="section-eyebrow">{portfolioData.projects.eyebrow}</p>
        <h1>{portfolioData.projects.notFoundTitle}</h1>
        <p className="project-case-study__lead">{portfolioData.projects.notFoundDescription}</p>
        <button
          className="case-back-btn"
          type="button"
          onClick={() => navigate('/#projects')}
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>{portfolioData.projects.backLabel}</span>
        </button>
      </div>
    </article>
  )
}

export default function ProjectCaseStudy() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const items = portfolioData.projects.items
  const index = items.findIndex(({ id }) => id === projectId)
  const project = index >= 0 ? items[index] : null

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [projectId])

  if (!project) return <CaseStudyNotFound />

  const copy = portfolioData.projects
  const prevProject = items[(index - 1 + items.length) % items.length]
  const nextProject = items[(index + 1) % items.length]

  return (
    <article className="project-case-study">
      <div className="project-case-study__inner">
        <button
          className="case-back-btn"
          type="button"
          onClick={() => navigate('/#projects')}
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>{copy.backLabel}</span>
        </button>

        <header className="project-case-study__header">
          <p className="section-eyebrow">
            {project.categoryLabel} · {project.date}
          </p>
          <h1>{project.name}</h1>
          <p className="project-case-study__lead">{project.description}</p>
          <div className="project-case-study__meta-bar">
            <div className="project-tags">
              {project.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
            {project.github && (
              <a
                className="button button--accent"
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>{copy.githubLabel}</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
          </div>
        </header>

        <div className="case-cover">
          <img src={project.cover} alt={project.coverAlt} />
        </div>

        <div className="project-case-study__grid">
          <section className="case-panel">
            <h2>{copy.problemLabel}</h2>
            <p>{project.caseStudy.problem}</p>
          </section>
          <section className="case-panel">
            <h2>{copy.approachLabel}</h2>
            <p>{project.caseStudy.approach}</p>
          </section>
        </div>

        <ProjectFlowDiagram
          key={project.id}
          projectId={project.id}
          title={copy.flowLabel}
          steps={project.flow}
        />

        <nav className="case-pagination" aria-label="Adjacent projects">
          <Link className="case-pagination__link" to={`/projects/${prevProject.id}`}>
            <span className="case-pagination__dir">
              <ArrowLeft size={14} aria-hidden="true" />
              {copy.prevLabel}
            </span>
            <strong>{prevProject.name}</strong>
          </Link>
          <Link
            className="case-pagination__link case-pagination__link--next"
            to={`/projects/${nextProject.id}`}
          >
            <span className="case-pagination__dir">
              {copy.nextLabel}
              <ArrowRight size={14} aria-hidden="true" />
            </span>
            <strong>{nextProject.name}</strong>
          </Link>
        </nav>
      </div>
    </article>
  )
}
