import React from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { SimulationScene } from '../three/scene/SimulationScene'

export function ThreeCanvas() {
  return (
    <Canvas camera={{ position: [0, 1.5, 4], fov: 50 }} shadows>
      <color attach="background" args={[0x0e0f12]} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[2, 3, 2]} intensity={0.8} castShadow />
      <SimulationScene />
      <OrbitControls enableDamping dampingFactor={0.1} />
    </Canvas>
  )
}
