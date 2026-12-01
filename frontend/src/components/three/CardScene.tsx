'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Float, Lightformer, RoundedBox, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { CARD_H, CARD_RADIUS, CARD_W, createBackTexture, createFrontTexture } from './cardTextures'

const DEPTH = 0.035

function PaymentCard({ flipped }: { flipped: boolean }) {
  const group = useRef<THREE.Group>(null)
  const [textures, setTextures] = useState<{ front: THREE.Texture; back: THREE.Texture } | null>(null)
  const { invalidate } = useThree()

  // Draw canvas textures after web fonts are ready so the card typography matches the site.
  useEffect(() => {
    let disposed = false
    let created: { front: THREE.Texture; back: THREE.Texture } | null = null
    const build = () => {
      if (disposed) return
      created = { front: createFrontTexture(), back: createBackTexture() }
      setTextures(created)
      invalidate()
    }
    ;(document.fonts?.ready ?? Promise.resolve()).then(build)
    return () => {
      disposed = true
      created?.front.dispose()
      created?.back.dispose()
    }
  }, [invalidate])

  useFrame((state, delta) => {
    const g = group.current
    if (!g) return
    const t = state.clock.elapsedTime
    // Pointer-driven tilt blended with a gentle idle sway
    const targetY = state.pointer.x * 0.55 + Math.sin(t * 0.4) * 0.12 + (flipped ? Math.PI : 0)
    const targetX = -state.pointer.y * 0.35 + Math.cos(t * 0.5) * 0.05
    const k = 1 - Math.pow(0.0015, delta) // frame-rate independent damping
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetY, k)
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetX, k)
  })

  const faceGeom = useMemo(() => new THREE.PlaneGeometry(CARD_W, CARD_H), [])

  return (
    <group ref={group} rotation={[0.15, -0.5, 0]}>
      {/* Card body: rounded metal slab */}
      <RoundedBox args={[CARD_W, CARD_H, DEPTH]} radius={CARD_RADIUS * 0.6} smoothness={6} bevelSegments={4} creaseAngle={0.4}>
        <meshPhysicalMaterial color="#1b1f3b" metalness={0.85} roughness={0.28} clearcoat={1} clearcoatRoughness={0.15} />
      </RoundedBox>

      {textures && (
        <>
          {/* Front face */}
          <mesh geometry={faceGeom} position={[0, 0, DEPTH / 2 + 0.0015]}>
            <meshPhysicalMaterial
              map={textures.front}
              transparent
              alphaTest={0.5}
              metalness={0.2}
              roughness={0.35}
              clearcoat={1}
              clearcoatRoughness={0.08}
              iridescence={0.35}
              iridescenceIOR={1.3}
            />
          </mesh>
          {/* Back face */}
          <mesh geometry={faceGeom} position={[0, 0, -DEPTH / 2 - 0.0015]} rotation={[0, Math.PI, 0]}>
            <meshPhysicalMaterial map={textures.back} transparent alphaTest={0.5} metalness={0.3} roughness={0.4} clearcoat={0.8} />
          </mesh>
        </>
      )}

      {/* EMV chip */}
      <RoundedBox
        args={[0.46, 0.36, 0.012]}
        radius={0.05}
        smoothness={4}
        position={[-CARD_W / 2 + 0.55, 0.12, DEPTH / 2 + 0.006]}
      >
        <meshStandardMaterial color="#e9c46a" metalness={1} roughness={0.25} />
      </RoundedBox>
      {[-0.09, 0, 0.09].map((y) => (
        <mesh key={y} position={[-CARD_W / 2 + 0.55, 0.12 + y, DEPTH / 2 + 0.0125]}>
          <boxGeometry args={[0.44, 0.006, 0.001]} />
          <meshStandardMaterial color="#a77f2c" metalness={1} roughness={0.4} />
        </mesh>
      ))}
    </group>
  )
}

function Rings() {
  const ref = useRef<THREE.Group>(null)
  useFrame((_, d) => {
    if (ref.current) ref.current.rotation.z += d * 0.08
  })
  return (
    <group ref={ref} position={[0, 0, -1.4]}>
      <mesh rotation={[1.2, 0.2, 0]}>
        <torusGeometry args={[2.9, 0.012, 16, 160]} />
        <meshBasicMaterial color="#818cf8" transparent opacity={0.35} />
      </mesh>
      <mesh rotation={[1.0, -0.4, 0.4]}>
        <torusGeometry args={[3.4, 0.008, 16, 160]} />
        <meshBasicMaterial color="#6ee7c8" transparent opacity={0.25} />
      </mesh>
    </group>
  )
}

export default function CardScene({ flipped = false }: { flipped?: boolean }) {
  const wrapper = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)

  // Stop rendering entirely when the hero is scrolled out of view (saves battery/GPU).
  useEffect(() => {
    const el = wrapper.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setVisible(entry?.isIntersecting ?? true), { threshold: 0.01 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={wrapper} className="absolute inset-0">
      <Canvas
        frameloop={visible ? 'always' : 'never'}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 6.2], fov: 38 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        aria-hidden="true"
      >
        <ambientLight intensity={0.35} />
        <directionalLight position={[3, 4, 5]} intensity={1.4} />
        <pointLight position={[-4, -2, 3]} intensity={12} color="#6ee7c8" />
        <pointLight position={[4, 2, 2]} intensity={10} color="#818cf8" />

        <Float speed={1.6} rotationIntensity={0.25} floatIntensity={0.6}>
          <PaymentCard flipped={flipped} />
        </Float>
        <Rings />
        <Sparkles count={40} scale={[7, 4, 3]} size={2} speed={0.3} color="#a5b4fc" opacity={0.6} />
        <ContactShadows position={[0, -1.9, 0]} opacity={0.45} scale={9} blur={2.6} far={3} color="#000000" />

        {/* Procedural studio environment — no external HDR download needed */}
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={3} position={[0, 4, 3]} scale={[8, 2, 1]} />
          <Lightformer form="rect" intensity={2} color="#818cf8" position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
          <Lightformer form="rect" intensity={2} color="#6ee7c8" position={[5, -1, 2]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} />
          <Lightformer form="ring" intensity={1.5} position={[0, 0, -6]} scale={4} />
        </Environment>
      </Canvas>
    </div>
  )
}
