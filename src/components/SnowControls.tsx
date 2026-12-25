import { portfolioLayout } from '../constants'

interface SnowControlsProps {
  enabled: boolean
  amount: number
  speed: number
  wind: number
  onToggle: () => void
  onAmountChange: (value: number) => void
  onSpeedChange: (value: number) => void
  onWindChange: (value: number) => void
}

export default function SnowControls({
  enabled,
  amount,
  speed,
  wind,
  onToggle,
  onAmountChange,
  onSpeedChange,
  onWindChange,
}: SnowControlsProps) {
  const labels = portfolioLayout.snow

  return (
    <fieldset className="snow-controls">
      <legend className="snow-controls__legend">{labels.title}</legend>
      <div className="snow-controls__header">
        <span className="snow-controls__title">{labels.title}</span>
        <button
          className={`snow-toggle${enabled ? ' snow-toggle--active' : ''}`}
          type="button"
          aria-pressed={enabled}
          onClick={onToggle}
        >
          <span className="snow-toggle__indicator" aria-hidden="true" />
          {enabled ? labels.toggleOn : labels.toggleOff}
        </button>
      </div>
      <details className="snow-controls__details">
        <summary>{labels.adjustLabel}</summary>
        <div className="snow-controls__sliders">
          <label className="snow-slider">
            <span>{labels.amount}</span>
            <input
              type="range"
              min="0"
              max="100"
              value={amount}
              aria-label={labels.amount}
              onChange={(event) => onAmountChange(Number(event.currentTarget.value))}
            />
            <output>{amount}{labels.amountUnit}</output>
          </label>
          <label className="snow-slider">
            <span>{labels.speed}</span>
            <input
              type="range"
              min="0.2"
              max="2"
              step="0.1"
              value={speed}
              aria-label={labels.speed}
              onChange={(event) => onSpeedChange(Number(event.currentTarget.value))}
            />
            <output>{speed.toFixed(1)}{labels.speedUnit}</output>
          </label>
          <label className="snow-slider">
            <span>{labels.wind}</span>
            <input
              type="range"
              min="-1"
              max="1"
              step="0.1"
              value={wind}
              aria-label={labels.wind}
              onChange={(event) => onWindChange(Number(event.currentTarget.value))}
            />
            <output>
              {wind < 0 ? labels.windLeft : wind > 0 ? labels.windRight : labels.windStill}
            </output>
          </label>
        </div>
      </details>
    </fieldset>
  )
}
