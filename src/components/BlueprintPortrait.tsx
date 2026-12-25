import { useRef, useState } from 'react'

interface BlueprintPortraitProps {
  src: string
  alt: string
  caption: string
  loadingLabel: string
  errorLabel: string
}

function renderBlueprint(image: HTMLImageElement, canvas: HTMLCanvasElement) {
  const width = Math.min(image.naturalWidth, 720)
  const height = Math.round(width / 0.8)
  const aspectRatio = width / height
  const sourceAspectRatio = image.naturalWidth / image.naturalHeight
  let sourceX = 0
  let sourceY = 0
  let sourceWidth = image.naturalWidth
  let sourceHeight = image.naturalHeight

  if (sourceAspectRatio > aspectRatio) {
    sourceWidth = image.naturalHeight * aspectRatio
    sourceX = (image.naturalWidth - sourceWidth) / 2
  } else {
    sourceHeight = image.naturalWidth / aspectRatio
    sourceY = (image.naturalHeight - sourceHeight) * 0.08
  }

  canvas.width = width
  canvas.height = height

  const context = canvas.getContext('2d')
  if (!context) return false

  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'
  context.drawImage(
    image,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    0,
    0,
    width,
    height,
  )

  const source = context.getImageData(0, 0, width, height)
  const grayscale = new Float32Array(width * height)

  for (let index = 0; index < grayscale.length; index += 1) {
    const pixel = index * 4
    grayscale[index] =
      source.data[pixel] * 0.299 +
      source.data[pixel + 1] * 0.587 +
      source.data[pixel + 2] * 0.114
  }

  const smoothed = new Float32Array(width * height)
  smoothed.set(grayscale)
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const topLeft = (y - 1) * width + x - 1
      const top = topLeft + 1
      const topRight = top + 1
      const left = y * width + x - 1
      const center = left + 1
      const right = left + 2
      const bottomLeft = (y + 1) * width + x - 1
      const bottom = bottomLeft + 1
      const bottomRight = bottom + 1

      smoothed[center] = (
        grayscale[topLeft] + 2 * grayscale[top] + grayscale[topRight] +
        2 * grayscale[left] + 4 * grayscale[center] + 2 * grayscale[right] +
        grayscale[bottomLeft] + 2 * grayscale[bottom] + grayscale[bottomRight]
      ) / 16
    }
  }

  const output = context.createImageData(width, height)
  const baseColor = [36, 71, 183]
  const lineColor = [245, 243, 234]

  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const topLeft = (y - 1) * width + x - 1
      const top = topLeft + 1
      const topRight = top + 1
      const left = y * width + x - 1
      const right = left + 2
      const bottomLeft = (y + 1) * width + x - 1
      const bottom = bottomLeft + 1
      const bottomRight = bottom + 1
      const gradientX =
        -smoothed[topLeft] - 2 * smoothed[left] - smoothed[bottomLeft] +
        smoothed[topRight] + 2 * smoothed[right] + smoothed[bottomRight]
      const gradientY =
        -smoothed[topLeft] - 2 * smoothed[top] - smoothed[topRight] +
        smoothed[bottomLeft] + 2 * smoothed[bottom] + smoothed[bottomRight]
      const strength = Math.min(
        1,
        Math.max(0, (Math.hypot(gradientX, gradientY) - 110) / 220),
      )
      const pixel = (y * width + x) * 4

      output.data[pixel] = baseColor[0] + (lineColor[0] - baseColor[0]) * strength
      output.data[pixel + 1] = baseColor[1] + (lineColor[1] - baseColor[1]) * strength
      output.data[pixel + 2] = baseColor[2] + (lineColor[2] - baseColor[2]) * strength
      output.data[pixel + 3] = 255
    }
  }

  context.putImageData(output, 0, 0)
  return true
}

export default function BlueprintPortrait({
  src,
  alt,
  caption,
  loadingLabel,
  errorLabel,
}: BlueprintPortraitProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  const handleImageLoad = (image: HTMLImageElement) => {
    const canvas = canvasRef.current
    if (!canvas || !renderBlueprint(image, canvas)) {
      setStatus('error')
      return
    }
    setStatus('ready')
  }

  return (
    <figure className="blueprint-portrait">
      <div className="blueprint-portrait__frame">
        {status !== 'error' && (
          <canvas
            ref={canvasRef}
            className="blueprint-portrait__canvas"
            role="img"
            aria-label={alt}
          />
        )}
        {status === 'loading' && (
          <span className="blueprint-portrait__status" role="status">
            {loadingLabel}
          </span>
        )}
        {status === 'error' && (
          <span className="blueprint-portrait__status" role="alert">
            {errorLabel}
          </span>
        )}
        <img
          className="blueprint-portrait__source"
          src={src}
          alt=""
          aria-hidden="true"
          onLoad={(event) => handleImageLoad(event.currentTarget)}
          onError={() => setStatus('error')}
        />
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}
