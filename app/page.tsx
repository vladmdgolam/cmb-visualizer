'use client'

import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Suspense } from 'react'
import * as THREE from 'three/webgpu'
import { Leva, useControls } from 'leva'

import { CMBSphere } from './cmb/CMBSphere'

function Scene() {
  const { rangeScale } = useControls({
    rangeScale: { value: 1, min: 0.05, max: 2, step: 0.01, label: 'range %' },
  })

  return (
    <>
      <color attach="background" args={['#000']} />
      <Suspense fallback={null}>
        <CMBSphere rangeScale={rangeScale} />
      </Suspense>
      <OrbitControls enableDamping dampingFactor={0.1} />
    </>
  )
}

export default function Home() {
  return (
    <div className="w-full h-screen bg-black">
      <Leva collapsed />
      <Canvas
        camera={{ position: [0, 0, 2.6], fov: 45, near: 0.01, far: 100 }}
        gl={async (props) => {
          const renderer = new THREE.WebGPURenderer(props as ConstructorParameters<typeof THREE.WebGPURenderer>[0])
          await renderer.init()
          return renderer
        }}
      >
        <Scene />
      </Canvas>
      <div className="pointer-events-none fixed bottom-3 left-4 text-xs text-white/50 font-mono">
        CMB · WebGPU + TSL · drag to orbit · scroll to zoom
      </div>
    </div>
  )
}
