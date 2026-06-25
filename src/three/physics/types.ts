import * as THREE from 'three'

export type AABBCollider = { type: 'aabb', min: THREE.Vector3, max: THREE.Vector3 }
export type CylinderCollider = { type: 'cyl', center: THREE.Vector3, radius: number, halfHeight: number }
export type Collider = AABBCollider | CylinderCollider

export interface SimulatorOptions {
  container: { sdf: (p: THREE.Vector3) => number, bounds: THREE.Box3 }
  internals: { colliders: Collider[] } | { colliders: Collider[] }
}
