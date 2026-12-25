import { useMemo, useRef, useSyncExternalStore } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import {
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  type Points as ThreePoints,
} from 'three'

interface ObservatorySceneProps {
  snowEnabled: boolean
  snowAmount: number
  snowSpeed: number
  snowWind: number
  reducedMotion: boolean
}

function seededPositions(count: number, xRange: number, yMin: number, yRange: number, zRange: number) {
  const positions = new Float32Array(count * 3)
  let seed = 19381

  const next = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (next() - 0.5) * xRange
    positions[i * 3 + 1] = yMin + next() * yRange
    positions[i * 3 + 2] = (next() - 0.5) * zRange
  }

  return positions
}

function subscribeToMobilePreference(onChange: () => void) {
  const query = window.matchMedia('(max-width: 640px)')
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function getMobilePreference() {
  return window.matchMedia('(max-width: 640px)').matches
}

function useIsMobile() {
  return useSyncExternalStore(subscribeToMobilePreference, getMobilePreference, () => false)
}

function Stars() {
  const geometry = useMemo(() => {
    const starPositions = seededPositions(90, 15, 0.8, 8, 10)
    const points = new BufferGeometry()
    points.setAttribute('position', new Float32BufferAttribute(starPositions, 3))
    return points
  }, [])

  return (
    <points geometry={geometry} position={[0, 0, -2]}>
      <pointsMaterial color="#c6dcf6" size={0.035} sizeAttenuation transparent opacity={0.75} />
    </points>
  )
}

export function Snowfall({
  amount,
  enabled,
  speed,
  wind,
  reducedMotion,
  color = '#dcecff',
}: {
  amount: number
  enabled: boolean
  speed: number
  wind: number
  reducedMotion: boolean
  color?: string
}) {
  const pointsRef = useRef<ThreePoints>(null)
  const isMobile = useIsMobile()
  const count = Math.round(amount * (isMobile ? 1.15 : 2.8))
  const geometry = useMemo(() => {
    const positions = seededPositions(count, 13, -1.5, 9, 8)
    const points = new BufferGeometry()
    points.setAttribute('position', new Float32BufferAttribute(positions, 3))
    return points
  }, [count])

  useFrame((_, delta) => {
    if (!enabled || reducedMotion || !pointsRef.current) return

    const position = pointsRef.current.geometry.getAttribute('position')
    const step = Math.min(delta, 0.05) * speed

    for (let i = 0; i < position.count; i += 1) {
      const y = position.getY(i) - step
      position.setY(i, y < -1.5 ? 7.5 : y)
      const x = position.getX(i) + wind * step
      position.setX(i, x < -6.5 ? 6.5 : x > 6.5 ? -6.5 : x)
    }

    position.needsUpdate = true
  })

  if (!enabled || count === 0) return null

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        color={color}
        size={isMobile ? 0.045 : 0.035}
        sizeAttenuation
        transparent
        opacity={0.74}
      />
    </points>
  )
}

function Observatory({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<Group>(null)

  useFrame(({ pointer }, delta) => {
    if (reducedMotion || !groupRef.current) return

    const group = groupRef.current
    const easing = Math.min(delta * 2.1, 1)
    group.rotation.y += (pointer.x * 0.12 - group.rotation.y) * easing
    group.rotation.x += (-pointer.y * 0.035 - group.rotation.x) * easing
    group.position.x += (pointer.x * 0.11 - group.position.x) * easing
  })

  return (
    <group ref={groupRef} position={[0, -0.5, 0]}>
      <mesh position={[0, -0.08, 0]}>
        <cylinderGeometry args={[2, 2.2, 0.2, 8]} />
        <meshStandardMaterial color="#182a39" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.76, 0]}>
        <boxGeometry args={[2.25, 1.55, 1.9]} />
        <meshStandardMaterial color="#30475a" roughness={0.84} />
      </mesh>
      <mesh position={[0, 1.57, 0]}>
        <cylinderGeometry args={[1.18, 1.18, 0.12, 8]} />
        <meshStandardMaterial color="#8bb4c5" roughness={0.76} />
      </mesh>
      <mesh position={[0, 1.62, 0]}>
        <sphereGeometry args={[1.12, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#718ca4" roughness={0.58} flatShading />
      </mesh>
      <mesh position={[0, 2.12, 0.49]} rotation={[0.16, 0, -0.52]}>
        <boxGeometry args={[0.28, 1.15, 0.08]} />
        <meshStandardMaterial color="#15283a" roughness={0.65} />
      </mesh>
      {[-0.62, 0, 0.62].map((x) => (
        <mesh key={x} position={[x, 0.77, 0.96]}>
          <boxGeometry args={[0.16, 0.38, 0.035]} />
          <meshStandardMaterial color="#94dce3" emissive="#3f8993" emissiveIntensity={0.38} />
        </mesh>
      ))}
    </group>
  )
}

function Landscape() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.22, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#0b1824" roughness={1} />
      </mesh>
      <mesh position={[-3.9, 0.45, -1.4]}>
        <coneGeometry args={[2.8, 2.6, 5]} />
        <meshStandardMaterial color="#132536" flatShading roughness={1} />
      </mesh>
      <mesh position={[3.8, 0.58, -1.8]}>
        <coneGeometry args={[3.1, 3, 5]} />
        <meshStandardMaterial color="#172a39" flatShading roughness={1} />
      </mesh>
      <mesh position={[-0.2, 0.18, -3.2]}>
        <coneGeometry args={[2.4, 1.6, 5]} />
        <meshStandardMaterial color="#1a3040" flatShading roughness={1} />
      </mesh>
    </group>
  )
}

function SceneContents(props: ObservatorySceneProps) {
  return (
    <>
      <color attach="background" args={['#0b1524']} />
      <fog attach="fog" args={['#0b1524', 9, 22]} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[-3, 7, 5]} intensity={1.6} color="#cde7ff" />
      <pointLight position={[4, 3, 2]} intensity={24} color="#82d8e3" distance={12} />
      <Stars />
      <Landscape />
      <Observatory reducedMotion={props.reducedMotion} />
      <mesh position={[3.2, 4.2, -3]}>
        <sphereGeometry args={[0.33, 12, 10]} />
        <meshBasicMaterial color="#d7e5f6" />
      </mesh>
      <Snowfall
        amount={props.snowAmount}
        enabled={props.snowEnabled}
        speed={props.snowSpeed}
        wind={props.snowWind}
        reducedMotion={props.reducedMotion}
      />
    </>
  )
}

export default function ObservatoryScene(props: ObservatorySceneProps) {
  return (
    <Canvas
      className="scene-canvas"
      camera={{ position: [0, 2.1, 10], fov: 40 }}
      dpr={props.reducedMotion ? 1 : [1, 1.5]}
      gl={{ antialias: false, alpha: false, powerPreference: 'low-power' }}
      aria-hidden="true"
    >
      <SceneContents {...props} />
    </Canvas>
  )
}
