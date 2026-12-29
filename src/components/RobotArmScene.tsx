import { useCallback, useEffect, useMemo, useRef } from 'react'
import { Canvas, type ThreeEvent, useFrame, useThree } from '@react-three/fiber'
import { ExtrudeGeometry, Plane, Raycaster, Shape, Vector2, Vector3 } from 'three'
import type { Group } from 'three'
import type { ThemeMode } from '../hooks/useTheme'

export type RobotMode = 'name' | 'blocks'

export interface RobotArmSceneProps {
  mode: RobotMode
  scatterTrigger: number
  reducedMotion: boolean
  theme: ThemeMode
  onStatusChange?: (status: string) => void
}

const RAIL_MIN_X = -2.2
const RAIL_MAX_X = 0.65
const SHOULDER_Y = 0.86
const L1 = 1.48
const L2 = 1.38
// Distance from wrist servo joint to the center of the gripped object
const GRIPPER_OFFSET = 0.64

const PLAY_BOUNDS = {
  minX: -0.95,
  maxX: 2.55,
  minZ: -1.05,
  maxZ: 1.05,
}

interface PieceDef {
  id: string
  label: string
  kind: 'N' | 'I' | 'T' | 'block'
  color: string
  w: number
  h: number
  d: number
  home: [number, number, number]
}

const NAME_PIECES: PieceDef[] = [
  { id: 'n1', label: 'N', kind: 'N', color: '#cfd3d9', w: 0.56, h: 0.86, d: 0.28, home: [-0.08, 0.43, 0] },
  { id: 'i1', label: 'I', kind: 'I', color: '#cfd3d9', w: 0.24, h: 0.86, d: 0.28, home: [0.46, 0.43, 0] },
  { id: 't1', label: 'T', kind: 'T', color: '#cfd3d9', w: 0.56, h: 0.86, d: 0.28, home: [0.98, 0.43, 0] },
  { id: 'i2', label: 'I', kind: 'I', color: '#cfd3d9', w: 0.24, h: 0.86, d: 0.28, home: [1.50, 0.43, 0] },
  { id: 'n2', label: 'N', kind: 'N', color: '#cfd3d9', w: 0.56, h: 0.86, d: 0.28, home: [2.04, 0.43, 0] },
]

const BLOCK_PIECES: PieceDef[] = [
  { id: 'red', label: 'Red block', kind: 'block', color: '#eb5a4f', w: 0.78, h: 0.36, d: 0.44, home: [0.85, 0.18, 0] },
  { id: 'yellow', label: 'Yellow block', kind: 'block', color: '#ebd262', w: 0.78, h: 0.36, d: 0.44, home: [0.86, 0.54, 0] },
  { id: 'blue', label: 'Blue block', kind: 'block', color: '#5fa4e6', w: 0.78, h: 0.36, d: 0.44, home: [0.84, 0.90, 0] },
  { id: 'green', label: 'Green block', kind: 'block', color: '#6fc889', w: 0.78, h: 0.36, d: 0.44, home: [0.83, 1.26, 0] },
  { id: 'purple', label: 'Purple block', kind: 'block', color: '#b474d6', w: 0.48, h: 0.72, d: 0.44, home: [1.86, 0.36, 0] },
]

interface PieceRuntime {
  pos: Vector3
  velX: number
  velY: number
  velZ: number
  yaw: number
  tiltX: number
  tiltZ: number
  homeDist: number
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

function solvePlanarIK(radialDist: number, wristY: number) {
  const dx = Math.max(0.25, radialDist)
  const dy = wristY - SHOULDER_Y
  const maxReach = L1 + L2 - 0.06
  const minReach = 0.42
  const dist = clamp(Math.hypot(dx, dy), minReach, maxReach)

  const cosElbow = clamp((dist * dist - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1)
  const elbow = -Math.acos(cosElbow)
  const baseAngle = Math.atan2(dy, dx)
  const shoulderOffset = Math.atan2(L2 * Math.sin(elbow), L1 + L2 * Math.cos(elbow))
  const shoulder = baseAngle - shoulderOffset
  return { shoulder, elbow }
}

/** Exact forward kinematics returning world position of the gripper center */
function computeGripperTip(
  baseX: number,
  yaw: number,
  shoulder: number,
  elbow: number,
  wrist: number,
  out: Vector3,
) {
  const theta1 = shoulder
  const theta2 = shoulder + elbow
  const theta3 = theta2 + wrist

  const localR =
    L1 * Math.cos(theta1) +
    L2 * Math.cos(theta2) +
    GRIPPER_OFFSET * Math.cos(theta3)
  const localY =
    SHOULDER_Y +
    L1 * Math.sin(theta1) +
    L2 * Math.sin(theta2) +
    GRIPPER_OFFSET * Math.sin(theta3)

  out.set(baseX + localR * Math.cos(yaw), localY, -localR * Math.sin(yaw))
  return out
}

function createArmLinkGeometry(length: number, widthStart: number, widthEnd: number, depth: number) {
  const shape = new Shape()
  const r0 = widthStart / 2
  const r1 = widthEnd / 2
  shape.absarc(0, 0, r0, Math.PI * 0.5, Math.PI * 1.5, false)
  shape.lineTo(length, -r1)
  shape.absarc(length, 0, r1, -Math.PI * 0.5, Math.PI * 0.5, false)
  shape.lineTo(0, r0)

  const geom = new ExtrudeGeometry(shape, {
    depth: depth - 0.04,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3,
    curveSegments: 16,
  })
  geom.translate(0, 0, -(depth - 0.04) / 2)
  geom.computeVertexNormals()
  return geom
}

function createFingerGeometry() {
  const shape = new Shape()
  shape.moveTo(0, 0)
  shape.lineTo(0.28, 0.055)
  shape.lineTo(0.56, 0.015)
  shape.lineTo(0.58, -0.025)
  shape.lineTo(0.27, -0.045)
  shape.lineTo(0, -0.06)
  shape.closePath()

  const geom = new ExtrudeGeometry(shape, {
    depth: 0.13,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  })
  geom.translate(0, 0, -0.065)
  geom.computeVertexNormals()
  return geom
}

function BoltRing({
  radius,
  count,
  zOffset,
  color,
}: {
  radius: number
  count: number
  zOffset: number
  color: string
}) {
  const bolts = useMemo(
    () =>
      Array.from({ length: count }, (_, idx) => {
        const angle = (idx / count) * Math.PI * 2
        return [Math.cos(angle) * radius, Math.sin(angle) * radius] as const
      }),
    [radius, count],
  )

  return (
    <>
      {bolts.map(([bx, by], i) => (
        <mesh key={i} position={[bx, by, zOffset]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.025, 6]} />
          <meshStandardMaterial color={color} roughness={0.32} metalness={0.75} />
        </mesh>
      ))}
    </>
  )
}

function PieceMesh({ def, colorOverride }: { def: PieceDef; colorOverride?: string }) {
  const fill = colorOverride ?? def.color
  const stroke = 0.135
  const h = def.h
  const d = def.d

  if (def.kind === 'N') {
    return (
      <group>
        <mesh castShadow receiveShadow position={[-0.21, 0, 0]}>
          <boxGeometry args={[stroke, h, d]} />
          <meshStandardMaterial color={fill} roughness={0.5} metalness={0.08} />
        </mesh>
        <mesh castShadow receiveShadow position={[0.21, 0, 0]}>
          <boxGeometry args={[stroke, h, d]} />
          <meshStandardMaterial color={fill} roughness={0.5} metalness={0.08} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 0, 0]} rotation={[0, 0, 0.48]}>
          <boxGeometry args={[stroke, h * 1.07, d]} />
          <meshStandardMaterial color={fill} roughness={0.5} metalness={0.08} />
        </mesh>
      </group>
    )
  }

  if (def.kind === 'I') {
    return (
      <mesh castShadow receiveShadow>
        <boxGeometry args={[stroke * 1.25, h, d]} />
        <meshStandardMaterial color={fill} roughness={0.5} metalness={0.08} />
      </mesh>
    )
  }

  if (def.kind === 'T') {
    return (
      <group>
        <mesh castShadow receiveShadow position={[0, 0, 0]}>
          <boxGeometry args={[stroke, h, d]} />
          <meshStandardMaterial color={fill} roughness={0.5} metalness={0.08} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, h / 2 - stroke / 2, 0]}>
          <boxGeometry args={[0.56, stroke, d]} />
          <meshStandardMaterial color={fill} roughness={0.5} metalness={0.08} />
        </mesh>
      </group>
    )
  }

  return (
    <mesh castShadow receiveShadow>
      <boxGeometry args={[def.w, def.h, def.d]} />
      <meshStandardMaterial color={fill} roughness={0.52} metalness={0.05} />
    </mesh>
  )
}

function InteractiveArmStage({
  mode,
  scatterTrigger,
  reducedMotion,
  theme,
  onStatusChange,
}: RobotArmSceneProps) {
  const isDark = theme === 'dark'
  const pieces = mode === 'name' ? NAME_PIECES : BLOCK_PIECES

  const armLight = isDark ? '#dde2e8' : '#d5d9df'
  const armMid = isDark ? '#b8c0ca' : '#b2b8c2'
  const servoDark = isDark ? '#3a3e46' : '#4a4e56'
  const boltMetal = isDark ? '#c5ccd4' : '#8d949e'
  const railSteel = isDark ? '#8b929d' : '#969da8'
  const rubberPad = '#23252a'
  const floorColor = isDark ? '#2a2622' : '#f4f1ea'
  const letterColor = isDark ? '#d8dce2' : '#cfd3d9'

  const upperArmGeom = useMemo(() => createArmLinkGeometry(L1, 0.34, 0.28, 0.28), [])
  const forearmGeom = useMemo(() => createArmLinkGeometry(L2, 0.28, 0.23, 0.24), [])
  const fingerGeom = useMemo(() => createFingerGeometry(), [])

  const railCarriageRef = useRef<Group>(null)
  const turretRef = useRef<Group>(null)
  const shoulderRef = useRef<Group>(null)
  const elbowRef = useRef<Group>(null)
  const wristRef = useRef<Group>(null)
  const jawTopRef = useRef<Group>(null)
  const jawBottomRef = useRef<Group>(null)

  const pieceGroupRefs = useRef<(Group | null)[]>([])
  const runtimeRef = useRef<PieceRuntime[]>([])
  const gripperTipRef = useRef(new Vector3())

  /** Deterministic solid-body separation so no two pieces ever overlap inside each other */
  const resolveSolidCollisions = useCallback(
    (list: PieceDef[], draggedIdx: number | null, carriedIdx: number | null) => {
      const rts = runtimeRef.current
      const pad = 0.045

      for (let iter = 0; iter < 4; iter += 1) {
        for (let i = 0; i < list.length; i += 1) {
          for (let j = i + 1; j < list.length; j += 1) {
            if (i === carriedIdx || j === carriedIdx) continue
            const a = rts[i]
            const b = rts[j]
            const da = list[i]
            const db = list[j]
            if (!a || !b) continue

            // Check vertical overlap first — stacked blocks are allowed above/below!
            const overlapY = (da.h + db.h) * 0.5 - Math.abs(a.pos.y - b.pos.y)
            if (overlapY <= 0.04) continue

            const halfW = (da.w + db.w) * 0.5 + pad
            const halfD = (da.d + db.d) * 0.5 + pad
            const dx = b.pos.x - a.pos.x
            const dz = b.pos.z - a.pos.z
            const overlapX = halfW - Math.abs(dx)
            const overlapZ = halfD - Math.abs(dz)

            if (overlapX > 0 && overlapZ > 0) {
              const pushAlongX = overlapX < overlapZ
              const pushDist = pushAlongX ? overlapX : overlapZ
              const dir = pushAlongX
                ? dx >= 0
                  ? 1
                  : -1
                : dz >= 0
                  ? 1
                  : -1

              if (i === draggedIdx) {
                if (pushAlongX) {
                  b.pos.x += dir * pushDist
                  b.velX += dir * 1.4
                } else {
                  b.pos.z += dir * pushDist
                  b.velZ += dir * 1.4
                }
              } else if (j === draggedIdx) {
                if (pushAlongX) {
                  a.pos.x -= dir * pushDist
                  a.velX -= dir * 1.4
                } else {
                  a.pos.z -= dir * pushDist
                  a.velZ -= dir * 1.4
                }
              } else {
                const half = pushDist * 0.52
                if (pushAlongX) {
                  a.pos.x -= dir * half
                  b.pos.x += dir * half
                  a.velX -= dir * 0.45
                  b.velX += dir * 0.45
                } else {
                  a.pos.z -= dir * half
                  b.pos.z += dir * half
                  a.velZ -= dir * 0.45
                  b.velZ += dir * 0.45
                }
              }
            }
          }
        }

        // Keep every solid body strictly inside the visible arena box
        for (let i = 0; i < list.length; i += 1) {
          const rt = rts[i]
          const def = list[i]
          if (!rt || i === carriedIdx) continue
          const minX = PLAY_BOUNDS.minX + def.w * 0.5
          const maxX = PLAY_BOUNDS.maxX - def.w * 0.5
          const minZ = PLAY_BOUNDS.minZ + def.d * 0.5
          const maxZ = PLAY_BOUNDS.maxZ - def.d * 0.5
          if (rt.pos.x < minX) {
            rt.pos.x = minX
            rt.velX = Math.abs(rt.velX) * 0.35
          } else if (rt.pos.x > maxX) {
            rt.pos.x = maxX
            rt.velX = -Math.abs(rt.velX) * 0.35
          }
          if (rt.pos.z < minZ) {
            rt.pos.z = minZ
            rt.velZ = Math.abs(rt.velZ) * 0.35
          } else if (rt.pos.z > maxZ) {
            rt.pos.z = maxZ
            rt.velZ = -Math.abs(rt.velZ) * 0.35
          }
        }
      }
    },
    [],
  )

  const initPieces = useCallback(
    (scatter: boolean) => {
      const list = mode === 'name' ? NAME_PIECES : BLOCK_PIECES
      runtimeRef.current = list.map((def, i) => {
        if (!scatter) {
          return {
            pos: new Vector3(...def.home),
            velX: 0,
            velY: 0,
            velZ: 0,
            yaw: 0,
            tiltX: 0,
            tiltZ: 0,
            homeDist: 0,
          }
        }
        // Scatter pieces cleanly across distinct zones with outward impulse velocity
        const angle = (i / list.length) * Math.PI * 1.4 - 0.9 + (Math.random() - 0.5) * 0.35
        const radius = 0.72 + (i % 2) * 0.38
        const x = clamp(0.85 + Math.cos(angle) * radius, PLAY_BOUNDS.minX + 0.35, PLAY_BOUNDS.maxX - 0.35)
        const z = clamp(Math.sin(angle) * 0.78, PLAY_BOUNDS.minZ + 0.35, PLAY_BOUNDS.maxZ - 0.35)
        return {
          pos: new Vector3(x, def.h / 2 + 0.25 + (i % 3) * 0.12, z),
          velX: (Math.random() - 0.5) * 2.4,
          velY: 1.6 + Math.random() * 1.2,
          velZ: (Math.random() - 0.5) * 2.0,
          yaw: (Math.random() - 0.5) * 1.1,
          tiltX: 0,
          tiltZ: 0,
          homeDist: 1,
        }
      })
      if (scatter) {
        resolveSolidCollisions(list, null, null)
      }
    },
    [mode, resolveSolidCollisions],
  )

  const draggingIndexRef = useRef<number | null>(null)
  const dragOffsetRef = useRef(new Vector3())
  const dragPlane = useMemo(() => new Plane(new Vector3(0, 1, 0), -0.45), [])
  const raycaster = useMemo(() => new Raycaster(), [])
  const pointerNDC = useMemo(() => new Vector2(), [])
  const hitPoint = useMemo(() => new Vector3(), [])

  type RobotPhase =
    | 'idle'
    | 'wait'
    | 'move-to-pick'
    | 'lower'
    | 'grab'
    | 'lift'
    | 'carry'
    | 'place'
    | 'release'

  const robotPhaseRef = useRef<RobotPhase>('idle')
  const robotTimerRef = useRef(0)
  const activePieceRef = useRef<number | null>(null)
  const lastStatusRef = useRef('')

  const setStatus = useCallback(
    (msg: string) => {
      if (msg !== lastStatusRef.current) {
        lastStatusRef.current = msg
        onStatusChange?.(msg)
      }
    },
    [onStatusChange],
  )

  useEffect(() => {
    draggingIndexRef.current = null
    activePieceRef.current = null
    initPieces(false)
    robotPhaseRef.current = 'idle'
    robotTimerRef.current = 0
    setStatus(
      mode === 'name'
        ? 'Drag or push any letter — the sliding arm reaches and returns it.'
        : 'Drag any block or hit Push & play — solid blocks stack with real physics.',
    )
  }, [mode, initPieces, setStatus])

  const prevScatterRef = useRef(scatterTrigger)
  useEffect(() => {
    if (scatterTrigger === prevScatterRef.current) return
    prevScatterRef.current = scatterTrigger
    draggingIndexRef.current = null
    activePieceRef.current = null
    initPieces(true)
    robotPhaseRef.current = 'wait'
    robotTimerRef.current = 0.7
    setStatus(
      mode === 'name'
        ? 'Scattered! Arm is rolling over to pick up each letter…'
        : 'Pushed! Arm is rolling over to restack the tower…',
    )
  }, [scatterTrigger, initPieces, mode, setStatus])

  const { gl, camera } = useThree()

  useEffect(() => {
    const dom = gl.domElement

    const handlePointerMove = (e: PointerEvent) => {
      const idx = draggingIndexRef.current
      if (idx === null) return
      const rt = runtimeRef.current[idx]
      const def = pieces[idx]
      if (!rt || !def) return

      const rect = dom.getBoundingClientRect()
      pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointerNDC, camera)

      if (raycaster.ray.intersectPlane(dragPlane, hitPoint)) {
        rt.pos.x = clamp(
          hitPoint.x + dragOffsetRef.current.x,
          PLAY_BOUNDS.minX + def.w * 0.5,
          PLAY_BOUNDS.maxX - def.w * 0.5,
        )
        rt.pos.z = clamp(
          hitPoint.z + dragOffsetRef.current.z,
          PLAY_BOUNDS.minZ + def.d * 0.5,
          PLAY_BOUNDS.maxZ - def.d * 0.5,
        )
        rt.velX = 0
        rt.velZ = 0
        // Immediately shove colliding solid pieces out of the way!
        resolveSolidCollisions(pieces, idx, null)
      }
    }

    const handlePointerUp = () => {
      if (draggingIndexRef.current === null) return
      draggingIndexRef.current = null
      dom.style.cursor = 'grab'
      robotPhaseRef.current = 'wait'
      robotTimerRef.current = 0.55
      setStatus('Dropped! Arm is coming over to put it back.')
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    window.addEventListener('pointercancel', handlePointerUp)
    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('pointercancel', handlePointerUp)
    }
  }, [gl, camera, dragPlane, raycaster, pointerNDC, hitPoint, pieces, resolveSolidCollisions, setStatus])

  const handlePiecePointerDown = (index: number) => (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    const rt = runtimeRef.current[index]
    if (!rt) return

    activePieceRef.current = null
    robotPhaseRef.current = 'wait'
    robotTimerRef.current = 1.25

    draggingIndexRef.current = index
    gl.domElement.style.cursor = 'grabbing'

    const rect = gl.domElement.getBoundingClientRect()
    pointerNDC.x = ((event.nativeEvent.clientX - rect.left) / rect.width) * 2 - 1
    pointerNDC.y = -((event.nativeEvent.clientY - rect.top) / rect.height) * 2 + 1
    raycaster.setFromCamera(pointerNDC, camera)
    if (raycaster.ray.intersectPlane(dragPlane, hitPoint)) {
      dragOffsetRef.current.set(rt.pos.x - hitPoint.x, 0, rt.pos.z - hitPoint.z)
    } else {
      dragOffsetRef.current.set(0, 0, 0)
    }
    setStatus(`Dragging ${pieces[index].label} — push others or drop anywhere!`)
  }

  // Mobile base + 4-DOF joint states
  const joints = useRef({
    baseX: -1.78,
    yaw: 0,
    shoulder: 2.02,
    elbow: -1.8,
    wrist: -1.55,
    grip: 0.14,
  })
  const goal = useRef({
    baseX: -1.78,
    targetX: 0.25,
    targetY: 1.75,
    targetZ: 0,
    grip: 0.12,
    wristWorld: -Math.PI / 2,
  })

  useFrame(({ clock, pointer }, delta) => {
    const dt = Math.min(delta, 0.04)
    const t = clock.elapsedTime
    const rts = runtimeRef.current

    const carriedIdx =
      activePieceRef.current !== null &&
      (robotPhaseRef.current === 'lift' ||
        robotPhaseRef.current === 'carry' ||
        robotPhaseRef.current === 'place')
        ? activePieceRef.current
        : null

    // 1. Solid-body physics + real dynamic support height (pull bottom block => tower falls!)
    for (let i = 0; i < pieces.length; i += 1) {
      const rt = rts[i]
      const def = pieces[i]
      if (!rt || !def) continue

      const isDragged = draggingIndexRef.current === i
      const isCarried = carriedIdx === i

      if (isDragged) {
        const hoverY = def.h / 2 + 0.42
        rt.pos.y += (hoverY - rt.pos.y) * Math.min(dt * 14, 1)
        rt.tiltX += (0.09 - rt.tiltX) * Math.min(dt * 10, 1)
        rt.tiltZ += (-0.06 - rt.tiltZ) * Math.min(dt * 10, 1)
        rt.velY = 0
      } else if (!isCarried) {
        // Horizontal sliding velocity with table friction
        rt.pos.x += rt.velX * dt
        rt.pos.z += rt.velZ * dt
        const friction = Math.exp(-6.5 * dt)
        rt.velX *= friction
        rt.velZ *= friction

        // Compute TRUE support floor from every solid piece directly underneath
        let supportY = def.h / 2
        for (let j = 0; j < pieces.length; j += 1) {
          if (j === i || j === carriedIdx || j === draggingIndexRef.current) continue
          const other = rts[j]
          const oDef = pieces[j]
          if (!other || !oDef) continue
          const belowBottom = other.pos.y + oDef.h * 0.5
          const myBottom = rt.pos.y - def.h * 0.5
          if (belowBottom <= myBottom + 0.14) {
            const overlapX = Math.abs(rt.pos.x - other.pos.x) < (def.w + oDef.w) * 0.42
            const overlapZ = Math.abs(rt.pos.z - other.pos.z) < (def.d + oDef.d) * 0.42
            if (overlapX && overlapZ) {
              supportY = Math.max(supportY, belowBottom + def.h * 0.5)
            }
          }
        }

        if (rt.pos.y > supportY || rt.velY > 0) {
          rt.velY -= 16.5 * dt
          rt.pos.y += rt.velY * dt
          if (rt.pos.y <= supportY) {
            rt.pos.y = supportY
            rt.velY = Math.abs(rt.velY) > 1.4 ? -rt.velY * 0.24 : 0
          }
        } else {
          rt.pos.y = supportY
        }

        rt.tiltX += (0 - rt.tiltX) * Math.min(dt * 12, 1)
        rt.tiltZ += (0 - rt.tiltZ) * Math.min(dt * 12, 1)
      }
    }

    // Solve solid AABB separation between all grounded/dragged pieces
    resolveSolidCollisions(pieces, draggingIndexRef.current, carriedIdx)

    // Recompute distance to home after collisions
    for (let i = 0; i < pieces.length; i += 1) {
      const rt = rts[i]
      const def = pieces[i]
      if (!rt || !def) continue
      rt.homeDist = Math.hypot(
        rt.pos.x - def.home[0],
        rt.pos.y - def.home[1],
        rt.pos.z - def.home[2],
      )
    }

    const pickNextMisplaced = () => {
      for (let i = 0; i < pieces.length; i += 1) {
        const rt = rts[i]
        if (!rt) continue
        if (rt.homeDist > 0.08 || Math.abs(rt.yaw) > 0.12) return i
      }
      return null
    }

    // Ideal sliding rail base X so the arm stays inside optimal mechanical reach (~1.95 units away!)
    const idealBaseX = (targetX: number) => clamp(targetX - 1.92, RAIL_MIN_X, RAIL_MAX_X)

    // 2. Robot Autonomous Pick-and-Place State Machine
    if (draggingIndexRef.current !== null) {
      const dr = rts[draggingIndexRef.current]
      if (dr) {
        goal.current.baseX = idealBaseX(dr.pos.x)
        goal.current.targetX = dr.pos.x
        goal.current.targetY = dr.pos.y + 0.92
        goal.current.targetZ = dr.pos.z
        goal.current.grip = 0.15
        goal.current.wristWorld = -Math.PI / 2
      }
    } else if (robotPhaseRef.current === 'wait') {
      robotTimerRef.current -= dt
      if (robotTimerRef.current <= 0) {
        const nextIdx = pickNextMisplaced()
        if (nextIdx !== null) {
          activePieceRef.current = nextIdx
          robotPhaseRef.current = 'move-to-pick'
          robotTimerRef.current = 0
          setStatus(`Rolling over to grab ${pieces[nextIdx].label}…`)
        } else {
          robotPhaseRef.current = 'idle'
          setStatus(
            mode === 'name'
              ? 'All letters lined up! Drag any letter to play.'
              : 'Tower stacked! Drag any block or hit Push & play.',
          )
        }
      }
    } else if (robotPhaseRef.current === 'idle') {
      const nextIdx = pickNextMisplaced()
      if (nextIdx !== null) {
        activePieceRef.current = nextIdx
        robotPhaseRef.current = 'move-to-pick'
        robotTimerRef.current = 0
        setStatus(`Rolling over to grab ${pieces[nextIdx].label}…`)
      } else {
        goal.current.baseX = -1.78
        goal.current.targetX = 0.1 + (reducedMotion ? 0 : pointer.x * 0.35 + Math.sin(t * 0.7) * 0.14)
        goal.current.targetY = 1.65 + (reducedMotion ? 0 : pointer.y * 0.22 + Math.sin(t * 1.1) * 0.08)
        goal.current.targetZ = reducedMotion ? 0 : pointer.x * 0.18
        goal.current.grip = 0.1
        goal.current.wristWorld = -1.25
      }
    } else {
      const idx = activePieceRef.current
      if (idx === null || !rts[idx] || !pieces[idx]) {
        robotPhaseRef.current = 'idle'
      } else {
        const rt = rts[idx]
        const def = pieces[idx]
        const homeX = def.home[0]
        const homeY = def.home[1]
        const homeZ = def.home[2]
        const closedGrip = clamp((def.kind === 'I' ? 0.04 : 0.075), 0.035, 0.09)
        const speedMul = reducedMotion ? 3.5 : 1
        robotTimerRef.current += dt * speedMul

        // Compute current physical gripper tip distance to piece center
        const tipNow = computeGripperTip(
          joints.current.baseX,
          joints.current.yaw,
          joints.current.shoulder,
          joints.current.elbow,
          joints.current.wrist,
          gripperTipRef.current,
        )

        if (robotPhaseRef.current === 'move-to-pick') {
          // Physically drive rail carriage & hover directly above the piece
          goal.current.baseX = idealBaseX(rt.pos.x)
          goal.current.targetX = rt.pos.x
          goal.current.targetY = rt.pos.y + 0.56
          goal.current.targetZ = rt.pos.z
          goal.current.grip = 0.17
          goal.current.wristWorld = -Math.PI / 2

          const baseReady = Math.abs(joints.current.baseX - goal.current.baseX) < 0.14
          const horizReady = Math.hypot(tipNow.x - rt.pos.x, tipNow.z - rt.pos.z) < 0.18
          if ((baseReady && horizReady) || robotTimerRef.current > 1.45) {
            robotPhaseRef.current = 'lower'
            robotTimerRef.current = 0
          }
        } else if (robotPhaseRef.current === 'lower') {
          // Lower straight down until the gripper pads touch the piece!
          goal.current.baseX = idealBaseX(rt.pos.x)
          goal.current.targetX = rt.pos.x
          goal.current.targetY = rt.pos.y
          goal.current.targetZ = rt.pos.z
          goal.current.grip = 0.16
          goal.current.wristWorld = -Math.PI / 2

          if (tipNow.distanceTo(rt.pos) < 0.12 || robotTimerRef.current > 0.72) {
            robotPhaseRef.current = 'grab'
            robotTimerRef.current = 0
          }
        } else if (robotPhaseRef.current === 'grab') {
          // Close the jaws solidly around the piece!
          goal.current.targetX = rt.pos.x
          goal.current.targetY = rt.pos.y
          goal.current.targetZ = rt.pos.z
          goal.current.grip = closedGrip
          if (robotTimerRef.current > 0.24) {
            robotPhaseRef.current = 'lift'
            robotTimerRef.current = 0
            setStatus(`Carrying ${def.label} back to its spot…`)
          }
        } else if (robotPhaseRef.current === 'lift') {
          // Lift piece strictly locked to the real gripper tip!
          const liftHeight = Math.max(rt.pos.y + 0.52, homeY + 0.78)
          goal.current.baseX = idealBaseX(rt.pos.x)
          goal.current.targetX = rt.pos.x
          goal.current.targetY = liftHeight
          goal.current.targetZ = rt.pos.z
          goal.current.grip = closedGrip
          goal.current.wristWorld = -Math.PI / 2

          if (tipNow.y > homeY + 0.55 || robotTimerRef.current > 0.55) {
            robotPhaseRef.current = 'carry'
            robotTimerRef.current = 0
          }
        } else if (robotPhaseRef.current === 'carry') {
          // Drive the rail base & swing the turret straight over the home slot
          goal.current.baseX = idealBaseX(homeX)
          goal.current.targetX = homeX
          goal.current.targetY = Math.max(homeY + 0.74, 1.45)
          goal.current.targetZ = homeZ
          goal.current.grip = closedGrip
          goal.current.wristWorld = -Math.PI / 2

          const baseArrived = Math.abs(joints.current.baseX - goal.current.baseX) < 0.14
          const horizArrived = Math.hypot(tipNow.x - homeX, tipNow.z - homeZ) < 0.16
          if ((baseArrived && horizArrived) || robotTimerRef.current > 1.5) {
            robotPhaseRef.current = 'place'
            robotTimerRef.current = 0
          }
        } else if (robotPhaseRef.current === 'place') {
          goal.current.baseX = idealBaseX(homeX)
          goal.current.targetX = homeX
          goal.current.targetY = homeY
          goal.current.targetZ = homeZ
          goal.current.grip = closedGrip
          goal.current.wristWorld = -Math.PI / 2

          if (Math.abs(tipNow.y - homeY) < 0.09 || robotTimerRef.current > 0.65) {
            rt.pos.set(homeX, homeY, homeZ)
            rt.velX = 0
            rt.velY = 0
            rt.velZ = 0
            rt.yaw = 0
            robotPhaseRef.current = 'release'
            robotTimerRef.current = 0
          }
        } else if (robotPhaseRef.current === 'release') {
          goal.current.grip = 0.16
          goal.current.targetY = homeY + 0.56
          if (robotTimerRef.current > 0.34) {
            activePieceRef.current = null
            const nextIdx = pickNextMisplaced()
            if (nextIdx !== null) {
              activePieceRef.current = nextIdx
              robotPhaseRef.current = 'move-to-pick'
              robotTimerRef.current = 0
              setStatus(`Rolling over to grab ${pieces[nextIdx].label}…`)
            } else {
              robotPhaseRef.current = 'idle'
              setStatus(
                mode === 'name'
                  ? 'All letters lined up! Drag any letter to play.'
                  : 'Tower stacked! Drag any block or hit Push & play.',
              )
            }
          }
        }
      }
    }

    // 3. Smoothly drive sliding base rail + turret yaw + planar 2-link IK
    const baseSpeed = reducedMotion ? 1 : Math.min(dt * 4.8, 1)
    joints.current.baseX += (goal.current.baseX - joints.current.baseX) * baseSpeed

    const dx = goal.current.targetX - joints.current.baseX
    const dz = goal.current.targetZ
    const yawTarget = Math.atan2(-dz, Math.max(0.25, dx))
    const radialDist = Math.hypot(dx, dz)
    // Wrist sits directly above gripper tip when pointing straight down (wristWorld = -PI/2)
    const wristTargetX = radialDist - GRIPPER_OFFSET * Math.cos(goal.current.wristWorld)
    const wristTargetY = goal.current.targetY - GRIPPER_OFFSET * Math.sin(goal.current.wristWorld)
    const { shoulder, elbow } = solvePlanarIK(wristTargetX, wristTargetY)
    const wrist = goal.current.wristWorld - shoulder - elbow

    const jk = reducedMotion ? 1 : Math.min(dt * 9.5, 1)
    joints.current.yaw += (yawTarget - joints.current.yaw) * jk
    joints.current.shoulder += (shoulder - joints.current.shoulder) * jk
    joints.current.elbow += (elbow - joints.current.elbow) * jk
    joints.current.wrist += (wrist - joints.current.wrist) * jk
    joints.current.grip += (goal.current.grip - joints.current.grip) * Math.min(dt * 14, 1)

    // Apply transforms to the articulated arm hierarchy
    if (railCarriageRef.current) railCarriageRef.current.position.x = joints.current.baseX
    if (turretRef.current) turretRef.current.rotation.y = joints.current.yaw
    if (shoulderRef.current) shoulderRef.current.rotation.z = joints.current.shoulder
    if (elbowRef.current) elbowRef.current.rotation.z = joints.current.elbow
    if (wristRef.current) wristRef.current.rotation.z = joints.current.wrist
    if (jawTopRef.current) {
      jawTopRef.current.position.y = 0.03 + joints.current.grip
      jawTopRef.current.rotation.z = -0.04 - joints.current.grip * 0.35
    }
    if (jawBottomRef.current) {
      jawBottomRef.current.position.y = -0.03 - joints.current.grip
      jawBottomRef.current.rotation.z = 0.04 + joints.current.grip * 0.35
    }

    // 4. Lock carried piece rigidly to the ACTUAL physical gripper tip (zero floating!)
    if (carriedIdx !== null && rts[carriedIdx]) {
      const tip = computeGripperTip(
        joints.current.baseX,
        joints.current.yaw,
        joints.current.shoulder,
        joints.current.elbow,
        joints.current.wrist,
        gripperTipRef.current,
      )
      const rt = rts[carriedIdx]
      rt.pos.copy(tip)
      rt.velX = 0
      rt.velY = 0
      rt.velZ = 0
      if (robotPhaseRef.current === 'carry' || robotPhaseRef.current === 'place') {
        rt.yaw += (0 - rt.yaw) * Math.min(dt * 10, 1)
      }
    }

    // 5. Sync Three.js piece mesh positions & rotations
    for (let i = 0; i < pieces.length; i += 1) {
      const group = pieceGroupRefs.current[i]
      const rt = rts[i]
      if (group && rt) {
        group.position.copy(rt.pos)
        group.rotation.set(rt.tiltX, rt.yaw, rt.tiltZ)
      }
    }
  })

  return (
    <>
      <color attach="background" args={[floorColor]} />
      <hemisphereLight
        args={[isDark ? '#f5efe6' : '#ffffff', isDark ? '#3a342c' : '#d8d2c6', isDark ? 0.58 : 0.72]}
      />
      <directionalLight
        position={[2.6, 7.4, 4.2]}
        intensity={isDark ? 1.6 : 1.18}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-4.6}
        shadow-camera-right={4.6}
        shadow-camera-top={3.9}
        shadow-camera-bottom={-2.8}
        shadow-camera-near={1}
        shadow-camera-far={18}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
      />
      <directionalLight position={[-4.5, 3.6, -3.5]} intensity={isDark ? 0.65 : 0.35} />

      {/* Studio Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.25, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 14]} />
        <meshStandardMaterial color={floorColor} roughness={0.93} metalness={0.0} />
      </mesh>

      {/* Precision Linear Sliding Track Rail (lets the robot physically reach every piece!) */}
      <group position={[-0.78, 0, 0]}>
        {/* Anodized rail base bed */}
        <mesh castShadow receiveShadow position={[0, 0.03, 0]}>
          <boxGeometry args={[3.4, 0.06, 0.68]} />
          <meshStandardMaterial color={servoDark} roughness={0.55} metalness={0.35} />
        </mesh>
        {/* Twin brushed steel guide rods */}
        <mesh castShadow receiveShadow position={[0, 0.085, 0.22]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.028, 0.028, 3.24, 14]} />
          <meshStandardMaterial color={railSteel} roughness={0.28} metalness={0.78} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 0.085, -0.22]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.028, 0.028, 3.24, 14]} />
          <meshStandardMaterial color={railSteel} roughness={0.28} metalness={0.78} />
        </mesh>
        {/* End-stop bumper blocks */}
        <mesh castShadow receiveShadow position={[-1.66, 0.09, 0]}>
          <boxGeometry args={[0.14, 0.14, 0.72]} />
          <meshStandardMaterial color={armMid} roughness={0.48} metalness={0.22} />
        </mesh>
        <mesh castShadow receiveShadow position={[1.66, 0.09, 0]}>
          <boxGeometry args={[0.14, 0.14, 0.72]} />
          <meshStandardMaterial color={armMid} roughness={0.48} metalness={0.22} />
        </mesh>
      </group>

      {/* Sliding Robotic Arm Carriage */}
      <group ref={railCarriageRef} position={[-1.78, 0, 0]}>
        {/* Linear carriage sled riding on steel guide rods */}
        <mesh castShadow receiveShadow position={[0, 0.14, 0]}>
          <boxGeometry args={[0.92, 0.12, 0.66]} />
          <meshStandardMaterial color={servoDark} roughness={0.45} metalness={0.38} />
        </mesh>
        {/* Hexagonal mounting plate */}
        <mesh castShadow receiveShadow position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.5, 0.56, 0.12, 6]} />
          <meshStandardMaterial color={armMid} roughness={0.48} metalness={0.16} />
        </mesh>
        {Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * Math.PI * 2 + Math.PI / 6
          return (
            <mesh key={i} position={[Math.cos(a) * 0.42, 0.31, Math.sin(a) * 0.42]}>
              <cylinderGeometry args={[0.028, 0.028, 0.025, 6]} />
              <meshStandardMaterial color={boltMetal} roughness={0.32} metalness={0.78} />
            </mesh>
          )
        })}
        {/* Rotating turret collar */}
        <mesh castShadow receiveShadow position={[0, 0.36, 0]}>
          <cylinderGeometry args={[0.36, 0.42, 0.14, 24]} />
          <meshStandardMaterial color={servoDark} roughness={0.42} metalness={0.38} />
        </mesh>

        {/* Rotating Turret Housing */}
        <group ref={turretRef} position={[0, SHOULDER_Y, 0]}>
          <mesh castShadow receiveShadow position={[0, -0.18, 0.22]}>
            <boxGeometry args={[0.5, 0.54, 0.12]} />
            <meshStandardMaterial color={armLight} roughness={0.44} metalness={0.12} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, -0.18, -0.22]}>
            <boxGeometry args={[0.5, 0.54, 0.12]} />
            <meshStandardMaterial color={armLight} roughness={0.44} metalness={0.12} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, -0.35, 0]}>
            <boxGeometry args={[0.5, 0.18, 0.54]} />
            <meshStandardMaterial color={armMid} roughness={0.48} metalness={0.14} />
          </mesh>
          <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.21, 0.21, 0.62, 28]} />
            <meshStandardMaterial color={servoDark} roughness={0.38} metalness={0.4} />
          </mesh>
          <mesh position={[0, 0, 0.32]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.11, 0.11, 0.03, 20]} />
            <meshStandardMaterial color={boltMetal} roughness={0.3} metalness={0.7} />
          </mesh>
          <BoltRing radius={0.16} count={6} zOffset={0.31} color={boltMetal} />
          <BoltRing radius={0.16} count={6} zOffset={-0.31} color={boltMetal} />

          {/* Upper Arm */}
          <group ref={shoulderRef}>
            <mesh castShadow receiveShadow geometry={upperArmGeom}>
              <meshStandardMaterial color={armLight} roughness={0.42} metalness={0.12} />
            </mesh>
            <mesh position={[L1 * 0.48, 0, 0.145]}>
              <boxGeometry args={[L1 * 0.62, 0.11, 0.015]} />
              <meshStandardMaterial color={armMid} roughness={0.62} metalness={0.18} />
            </mesh>
            <mesh position={[L1 * 0.48, 0, -0.145]}>
              <boxGeometry args={[L1 * 0.62, 0.11, 0.015]} />
              <meshStandardMaterial color={armMid} roughness={0.62} metalness={0.18} />
            </mesh>
            <mesh castShadow position={[L1 * 0.5, 0.165, 0]}>
              <boxGeometry args={[0.14, 0.05, 0.2]} />
              <meshStandardMaterial color={servoDark} roughness={0.48} metalness={0.35} />
            </mesh>

            {/* Elbow Joint */}
            <group position={[L1, 0, 0]}>
              <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.19, 0.19, 0.42, 28]} />
                <meshStandardMaterial color={servoDark} roughness={0.38} metalness={0.42} />
              </mesh>
              <mesh position={[0, 0, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.09, 0.09, 0.025, 20]} />
                <meshStandardMaterial color={boltMetal} roughness={0.3} metalness={0.7} />
              </mesh>
              <BoltRing radius={0.14} count={6} zOffset={0.21} color={boltMetal} />
              <BoltRing radius={0.14} count={6} zOffset={-0.21} color={boltMetal} />

              {/* Forearm */}
              <group ref={elbowRef}>
                <mesh castShadow receiveShadow geometry={forearmGeom}>
                  <meshStandardMaterial color={armLight} roughness={0.42} metalness={0.12} />
                </mesh>
                <mesh position={[L2 * 0.48, 0, 0.125]}>
                  <boxGeometry args={[L2 * 0.58, 0.09, 0.015]} />
                  <meshStandardMaterial color={armMid} roughness={0.62} metalness={0.18} />
                </mesh>
                <mesh position={[L2 * 0.48, 0, -0.125]}>
                  <boxGeometry args={[L2 * 0.58, 0.09, 0.015]} />
                  <meshStandardMaterial color={armMid} roughness={0.62} metalness={0.18} />
                </mesh>

                {/* Wrist & Parallel-Jaw Gripper Hand */}
                <group position={[L2, 0, 0]}>
                  <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.15, 0.15, 0.34, 24]} />
                    <meshStandardMaterial color={servoDark} roughness={0.38} metalness={0.42} />
                  </mesh>
                  <BoltRing radius={0.105} count={4} zOffset={0.17} color={boltMetal} />

                  <group ref={wristRef}>
                    <mesh castShadow receiveShadow position={[0.12, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                      <cylinderGeometry args={[0.14, 0.15, 0.12, 20]} />
                      <meshStandardMaterial color={armMid} roughness={0.46} metalness={0.2} />
                    </mesh>
                    <mesh castShadow receiveShadow position={[0.25, 0, 0]}>
                      <boxGeometry args={[0.24, 0.30, 0.24]} />
                      <meshStandardMaterial color={servoDark} roughness={0.4} metalness={0.4} />
                    </mesh>
                    <mesh position={[0.37, 0.06, 0.13]} rotation={[Math.PI / 2, 0, 0]}>
                      <cylinderGeometry args={[0.024, 0.024, 0.05, 10]} />
                      <meshStandardMaterial color={boltMetal} roughness={0.28} metalness={0.8} />
                    </mesh>
                    <mesh position={[0.37, -0.06, 0.13]} rotation={[Math.PI / 2, 0, 0]}>
                      <cylinderGeometry args={[0.024, 0.024, 0.05, 10]} />
                      <meshStandardMaterial color={boltMetal} roughness={0.28} metalness={0.8} />
                    </mesh>
                    <mesh position={[0.37, 0.06, -0.13]} rotation={[Math.PI / 2, 0, 0]}>
                      <cylinderGeometry args={[0.024, 0.024, 0.05, 10]} />
                      <meshStandardMaterial color={boltMetal} roughness={0.28} metalness={0.8} />
                    </mesh>
                    <mesh position={[0.37, -0.06, -0.13]} rotation={[Math.PI / 2, 0, 0]}>
                      <cylinderGeometry args={[0.024, 0.024, 0.05, 10]} />
                      <meshStandardMaterial color={boltMetal} roughness={0.28} metalness={0.8} />
                    </mesh>

                    {/* Upper curved jaw + rubber grip pad */}
                    <group ref={jawTopRef} position={[0.32, 0.1, 0]}>
                      <mesh castShadow receiveShadow geometry={fingerGeom}>
                        <meshStandardMaterial color={armLight} roughness={0.4} metalness={0.14} />
                      </mesh>
                      <mesh position={[0.42, -0.028, 0]}>
                        <boxGeometry args={[0.24, 0.024, 0.115]} />
                        <meshStandardMaterial color={rubberPad} roughness={0.95} metalness={0.05} />
                      </mesh>
                    </group>

                    {/* Lower curved jaw + rubber grip pad */}
                    <group ref={jawBottomRef} position={[0.32, -0.1, 0]} scale={[1, -1, 1]}>
                      <mesh castShadow receiveShadow geometry={fingerGeom}>
                        <meshStandardMaterial color={armLight} roughness={0.4} metalness={0.14} />
                      </mesh>
                      <mesh position={[0.42, -0.028, 0]}>
                        <boxGeometry args={[0.24, 0.024, 0.115]} />
                        <meshStandardMaterial color={rubberPad} roughness={0.95} metalness={0.05} />
                      </mesh>
                    </group>
                  </group>
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>

      {/* Solid Draggable 3D Pieces */}
      <group>
        {pieces.map((def, i) => (
          <group
            key={`${mode}-${def.id}`}
            ref={(el) => {
              pieceGroupRefs.current[i] = el
            }}
            position={def.home}
            onPointerDown={handlePiecePointerDown(i)}
            onPointerOver={() => {
              if (draggingIndexRef.current === null) gl.domElement.style.cursor = 'grab'
            }}
            onPointerOut={() => {
              if (draggingIndexRef.current === null) gl.domElement.style.cursor = 'auto'
            }}
          >
            <PieceMesh def={def} colorOverride={mode === 'name' ? letterColor : undefined} />
          </group>
        ))}
      </group>
    </>
  )
}

export default function RobotArmScene(props: RobotArmSceneProps) {
  return (
    <Canvas
      shadows="soft"
      className="robot-canvas"
      camera={{ position: [0.22, 2.75, 7.65], fov: 35 }}
      dpr={[1, 2]}
      gl={{ antialias: true, powerPreference: 'default' }}
      aria-label="Interactive 3D robotic arm on sliding rail with solid-body physics"
    >
      <InteractiveArmStage {...props} />
    </Canvas>
  )
}
