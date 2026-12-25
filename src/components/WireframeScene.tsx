import { Html } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import { Snowfall } from './ObservatoryScene'

interface WireframeSceneProps {
  unfolded: boolean
  rotation: [number, number]
  snowEnabled: boolean
  snowAmount: number
  snowSpeed: number
  snowWind: number
  reducedMotion: boolean
  labels: {
    frame: string
    core: string
    panelA: string
    panelB: string
  }
}

function PartLabel({
  children,
  position,
}: {
  children: string
  position: [number, number, number]
}) {
  return (
    <Html center distanceFactor={10} position={position} transform={false}>
      <span className="wireframe-part-label">{children}</span>
    </Html>
  )
}

function Model({
  unfolded,
  rotation,
  reducedMotion,
  labels,
}: Pick<WireframeSceneProps, 'unfolded' | 'rotation' | 'reducedMotion' | 'labels'>) {
  const modelRef = useRef<Group>(null)
  const leftPanelRef = useRef<Group>(null)
  const rightPanelRef = useRef<Group>(null)

  useFrame((_, delta) => {
    const easing = reducedMotion ? 1 : Math.min(delta * 5, 1)
    const model = modelRef.current
    const leftPanel = leftPanelRef.current
    const rightPanel = rightPanelRef.current

    if (model) {
      model.rotation.x += (rotation[0] - model.rotation.x) * easing
      model.rotation.y += (rotation[1] - model.rotation.y) * easing
    }

    if (leftPanel) {
      const target = unfolded ? 1 : 0
      leftPanel.position.x += ((-0.72 - target * 0.9) - leftPanel.position.x) * easing
      leftPanel.rotation.y += ((target * -0.62) - leftPanel.rotation.y) * easing
    }

    if (rightPanel) {
      const target = unfolded ? 1 : 0
      rightPanel.position.x += ((0.72 + target * 0.9) - rightPanel.position.x) * easing
      rightPanel.rotation.y += ((target * 0.62) - rightPanel.rotation.y) * easing
    }
  })

  return (
    <group ref={modelRef}>
      <group>
        <mesh>
          <boxGeometry args={[2.8, 2.2, 1.8]} />
          <meshBasicMaterial color="#17191d" wireframe transparent opacity={0.45} />
        </mesh>
        <PartLabel position={[0, 1.24, 0]}>{labels.frame}</PartLabel>
      </group>

      <group>
        <mesh>
          <boxGeometry args={[1.05, 1.05, 1.05]} />
          <meshBasicMaterial color="#2447b7" wireframe />
        </mesh>
        <PartLabel position={[0, 0, 0.58]}>{labels.core}</PartLabel>
      </group>

      <group ref={leftPanelRef} position={[-0.72, 0, 0.12]}>
        <mesh>
          <boxGeometry args={[0.8, 1.3, 0.06]} />
          <meshBasicMaterial color="#2447b7" wireframe />
        </mesh>
        <PartLabel position={[0, 0, 0.08]}>{labels.panelA}</PartLabel>
      </group>

      <group ref={rightPanelRef} position={[0.72, 0, 0.12]}>
        <mesh>
          <boxGeometry args={[0.8, 1.3, 0.06]} />
          <meshBasicMaterial color="#2447b7" wireframe />
        </mesh>
        <PartLabel position={[0, 0, 0.08]}>{labels.panelB}</PartLabel>
      </group>
    </group>
  )
}

export default function WireframeScene(props: WireframeSceneProps) {
  return (
    <Canvas
      className="scene-canvas"
      camera={{ position: [0, 0.1, 7.5], fov: 36 }}
      dpr={props.reducedMotion ? 1 : [1, 1.5]}
      frameloop={props.reducedMotion ? 'demand' : 'always'}
      gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
      aria-hidden="true"
    >
      <Model
        unfolded={props.unfolded}
        rotation={props.rotation}
        reducedMotion={props.reducedMotion}
        labels={props.labels}
      />
      <Snowfall
        amount={props.snowAmount}
        enabled={props.snowEnabled}
        speed={props.snowSpeed}
        wind={props.snowWind}
        reducedMotion={props.reducedMotion}
        color="#2447b7"
      />
    </Canvas>
  )
}
