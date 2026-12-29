import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

interface ProjectFlowDiagramProps {
  projectId: string
  title: string
  steps: readonly { label: string; detail: string }[]
}

export default function ProjectFlowDiagram({
  projectId,
  title,
  steps,
}: ProjectFlowDiagramProps) {
  const [activeStep, setActiveStep] = useState<number>(0)

  if (steps.length === 0) return null

  return (
    <figure className="project-flow">
      <figcaption className="project-flow__title">{title}</figcaption>
      <ol className="project-flow__steps">
        {steps.map((step, index) => {
          const isActive = activeStep === index
          const detailId = `${projectId}-flow-step-${index + 1}`

          return (
            <li
              className={`project-flow__step${isActive ? ' is-active' : ''}`}
              key={step.label}
            >
              <button
                type="button"
                className="project-flow__trigger"
                aria-expanded={isActive}
                aria-controls={detailId}
                onClick={() => setActiveStep(isActive ? -1 : index)}
              >
                <span className="project-flow__number">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="project-flow__label">{step.label}</span>
                <ChevronDown
                  size={15}
                  className="project-flow__chevron"
                  aria-hidden="true"
                />
              </button>
              <div className="project-flow__detail" id={detailId} hidden={!isActive}>
                <p>{step.detail}</p>
              </div>
            </li>
          )
        })}
      </ol>
    </figure>
  )
}
