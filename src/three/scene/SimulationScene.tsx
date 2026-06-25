import React, { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import useSimulationStore, { Layer } from '../../store/useSimulationStore'
import { ContainerFactory } from '../objects/ContainerFactory'
import { InternalObjectsFactory } from '../objects/InternalObjectsFactory'
import { ParticleSimulator } from '../physics/ParticleSimulator'
import { createLiquidMaterial } from '../materials/LiquidMaterial'
import { AudioManager } from '../../audio/AudioManager'

export function SimulationScene() {
  const state = useSimulationStore()

  const containerGroup = useRef<THREE.Group>(null!)
  const instancedGroups = useRef<{ mesh: THREE.InstancedMesh, sim: ParticleSimulator }[]>([])

  const container = useMemo(() => ContainerFactory.build(state.containerShape, state.transparentContainer), [state.containerShape, state.transparentContainer])
  const internals = useMemo(() => InternalObjectsFactory.build(state.internalSet, state.containerShape), [state.internalSet, state.containerShape])

  // Build simulators when layers change
  useEffect(() => {
    // dispose previous instanced meshes
    instancedGroups.current.forEach(({ mesh }) => mesh.geometry.dispose())
    instancedGroups.current = []

    state.layers.forEach((layer) => {
      const sim = new ParticleSimulator(layer, { container: container.colliders, internals: { colliders: internals.colliders } })
      const geometry = new THREE.SphereGeometry(0.02, 8, 8)
      const material = createLiquidMaterial()
      const mesh = new THREE.InstancedMesh(geometry, material, layer.particleCount)
      mesh.frustumCulled = false
      sim.bindInstancedMesh(mesh)
      instancedGroups.current.push({ mesh, sim })
    })
  }, [state.layers, state.containerShape, state.internalSet])

  // track flip gesture
  const prevFlip = useRef(state.flipNonce)
  useEffect(() => {
    if (state.flipNonce !== prevFlip.current) {
      prevFlip.current = state.flipNonce
      instancedGroups.current.forEach(({ sim }) => sim.onFlip())
    }
  }, [state.flipNonce])

  // advance
  useFrame((_, dt) => {
    if (state.paused) return
    const gravity = new THREE.Vector3(0, -9.81, 0)
    let aggVel = 0
    instancedGroups.current.forEach(({ sim }) => {
      sim.step(Math.min(dt, 1/30), gravity)
      aggVel += sim.aggregateVelocity
    })
    AudioManager.get().updateMovement(aggVel)
  })

  return (
    <group ref={containerGroup}>
      <group>
        {container.meshes.map((m, i) => (<primitive key={`c-${i}`} object={m} />))}
      </group>
      <group>
        {internals.meshes.map((m, i) => (<primitive key={`i-${i}`} object={m} />))}
      </group>
      {instancedGroups.current.map(({ mesh }, i) => (
        <primitive key={`inst-${i}`} object={mesh} />
      ))}
    </group>
  )
}
