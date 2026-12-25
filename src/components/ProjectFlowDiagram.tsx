import { useState } from 'react'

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
  const [activeStep, setActiveStep] = useState<number | null>(null)

  if (steps.length === 0) return null

  return (
    <figure className="project-flow">
      <figcaption>{title}</figcaption>
      <ol className="project-flow__steps">
        {steps.map((step, index) => {
          const isActive = activeStep === index
          const detailId = `${projectId}-flow-step-${index + 1}`

          return (
            <li
              className={`project-flow__step${isActive ? ' project-flow__step--active' : ''}`}
              key={step.label}
            >
              <button
                type="button"
                aria-expanded={isActive}
                aria-controls={detailId}
                onClick={() => setActiveStep(isActive ? null : index)}
              >
                <span className="project-flow__step-number">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span>{step.label}</span>
              </button>
              <p
                className="project-flow__detail"
                id={detailId}
                aria-live="polite"
                hidden={!isActive}
              >
                {step.detail}
              </p>
            </li>
          )
        })}
      </ol>
    </figure>
  )
}
