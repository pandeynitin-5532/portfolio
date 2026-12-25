import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import {
  DodecahedronGeometry,
  EdgesGeometry,
  IcosahedronGeometry,
  OctahedronGeometry,
  TorusGeometry,
  type LineSegments as ThreeLineSegments,
} from 'three'

interface FloatingFormProps {
  position: [number, number, number]
  phase: number
  shape: 'icosahedron' | 'octahedron' | 'torus' | 'dodecahedron'
  color: string
  reducedMotion: boolean
  scale?: number
}

function FloatingForm({
  position,
  phase,
  shape,
  color,
  reducedMotion,
  scale = 1,
}: FloatingFormProps) {
  const meshRef = useRef<ThreeLineSegments>(null)
  const geometry = useMemo(() => {
    const formGeometry = {
      icosahedron: () => new IcosahedronGeometry(0.64, 0),
      octahedron: () => new OctahedronGeometry(0.58, 0),
      torus: () => new TorusGeometry(0.46, 0.15, 5, 9),
      dodecahedron: () => new DodecahedronGeometry(0.55, 0),
    }[shape]()

    return new EdgesGeometry(formGeometry)
  }, [shape])

  useFrame(({ clock }, delta) => {
    if (reducedMotion || !meshRef.current) return

    meshRef.current.rotation.x += delta * (0.18 + phase * 0.02)
    meshRef.current.rotation.y += delta * (0.26 + phase * 0.03)
    meshRef.current.position.y = position[1] + Math.sin(clock.elapsedTime + phase) * 0.15
  })

  return (
    <lineSegments ref={meshRef} position={position} scale={scale} geometry={geometry}>
      <lineBasicMaterial color={color} transparent opacity={0.82} />
    </lineSegments>
  )
}

export default function SkillsScene({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <Canvas
      className="scene-canvas"
      camera={{ position: [0, 0, 7], fov: 42 }}
      dpr={reducedMotion ? 1 : [1, 1.5]}
      gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
      aria-hidden="true"
    >
      <FloatingForm
        position={[-1.42, 0.55, 0]}
        phase={0.4}
        shape="icosahedron"
        color="#2447b7"
        reducedMotion={reducedMotion}
        scale={0.9}
      />
      <FloatingForm
        position={[0.16, -0.02, 0.1]}
        phase={1.7}
        shape="torus"
        color="#2447b7"
        reducedMotion={reducedMotion}
        scale={1.05}
      />
      <FloatingForm
        position={[1.45, 0.7, -0.1]}
        phase={2.2}
        shape="octahedron"
        color="#2447b7"
        reducedMotion={reducedMotion}
        scale={0.88}
      />
      <FloatingForm
        position={[-1, -1.02, -0.3]}
        phase={3.1}
        shape="dodecahedron"
        color="#2447b7"
        reducedMotion={reducedMotion}
        scale={0.54}
      />
      <FloatingForm
        position={[1.2, -0.9, 0.25]}
        phase={4}
        shape="icosahedron"
        color="#2447b7"
        reducedMotion={reducedMotion}
        scale={0.47}
      />
    </Canvas>
  )
}
