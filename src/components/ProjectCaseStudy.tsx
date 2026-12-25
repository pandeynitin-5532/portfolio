import { useNavigate, useParams } from 'react-router-dom'
import { portfolioLayout } from '../constants'

type PortfolioProject = (typeof portfolioLayout.projects.items)[number]

function CaseStudyNotFound() {
  const navigate = useNavigate()

  return (
    <article className="project-case-study section-wrap">
      <p className="section-eyebrow">{portfolioLayout.projects.eyebrow}</p>
      <h1>{portfolioLayout.projects.notFoundTitle}</h1>
      <p>{portfolioLayout.projects.notFoundDescription}</p>
      <button
        className="project-case-study__back"
        type="button"
        onClick={() => navigate('/#projects')}
      >
        {portfolioLayout.projects.backLabel}
      </button>
    </article>
  )
}

function CaseStudySections({ project }: { project: PortfolioProject }) {
  const copy = portfolioLayout.projects

  return (
    <>
      <section className="project-case-study__section">
        <h2>{copy.problemLabel}</h2>
        <p>{project.caseStudy.problem}</p>
      </section>
      <section className="project-case-study__section">
        <h2>{copy.approachLabel}</h2>
        <p>{project.caseStudy.approach}</p>
      </section>
      {project.github && (
        <section className="project-case-study__links" aria-label={copy.projectLinksLabel}>
          <a href={project.github} target="_blank" rel="noopener noreferrer">
            {copy.githubLabel} <span aria-hidden="true">↗</span>
          </a>
        </section>
      )}
    </>
  )
}

export default function ProjectCaseStudy() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const project = portfolioLayout.projects.items.find(({ id }) => id === projectId)

  if (!project) return <CaseStudyNotFound />

  return (
    <article className="project-case-study section-wrap">
      <button
        className="project-case-study__back"
        type="button"
        onClick={() => navigate('/#projects')}
      >
        {portfolioLayout.projects.backLabel}
      </button>
      <header className="project-case-study__header">
        <p className="section-eyebrow">
          {project.number} / {project.categoryLabel}
        </p>
        <h1>{project.name}</h1>
        <p>{project.description}</p>
      </header>
      <CaseStudySections project={project} />
    </article>
  )
}
