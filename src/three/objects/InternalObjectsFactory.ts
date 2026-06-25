import * as THREE from 'three'

export type Collider = { type: 'aabb', min: THREE.Vector3, max: THREE.Vector3 } | { type: 'cyl', center: THREE.Vector3, radius: number, halfHeight: number }

export type InternalBuild = { meshes: THREE.Object3D[], colliders: Collider[] }

export class InternalObjectsFactory {
  static build(set: 'stairs'|'pins'|'ramp', shape: 'hourglass'|'cylinder'|'bubble'): InternalBuild {
    if (set === 'stairs') return this.buildStairs()
    if (set === 'pins') return this.buildPins()
    return this.buildRamp()
  }

  static buildStairs(): InternalBuild {
    const meshes: THREE.Object3D[] = []
    const colliders: Collider[] = []
    const mat = new THREE.MeshStandardMaterial({ color: 0x556070, metalness: 0.2, roughness: 0.8 })
    const stepGeo = new THREE.BoxGeometry(0.6, 0.05, 0.6)
    for (let i=0;i<6;i++){
      const y = -0.7 + i*0.25
      const m = new THREE.Mesh(stepGeo, mat)
      m.position.set(-0.2 + i*0.08, y, 0)
      meshes.push(m)
      const min = new THREE.Vector3(m.position.x-0.3, y-0.025, -0.3)
      const max = new THREE.Vector3(m.position.x+0.3, y+0.025, 0.3)
      colliders.push({ type: 'aabb', min, max })
    }
    return { meshes, colliders }
  }

  static buildPins(): InternalBuild {
    const meshes: THREE.Object3D[] = []
    const colliders: Collider[] = []
    const mat = new THREE.MeshStandardMaterial({ color: 0x6e7684, metalness: 0.1, roughness: 0.9 })
    for (let i=0;i<12;i++){
      const angle = (i/12) * Math.PI * 2
      const x = Math.cos(angle) * 0.5
      const z = Math.sin(angle) * 0.5
      const y = -0.8 + (i%6)*0.3
      const geo = new THREE.CylinderGeometry(0.03, 0.03, 0.3, 12)
      const m = new THREE.Mesh(geo, mat)
      m.position.set(x, y, z)
      meshes.push(m)
      colliders.push({ type: 'cyl', center: m.position.clone(), radius: 0.06, halfHeight: 0.15 })
    }
    return { meshes, colliders }
  }

  static buildRamp(): InternalBuild {
    const meshes: THREE.Object3D[] = []
    const colliders: Collider[] = []
    const mat = new THREE.MeshStandardMaterial({ color: 0x5a6b7b, metalness: 0.2, roughness: 0.85 })
    const ramp = new THREE.BoxGeometry(1.4, 0.05, 0.6)
    const m = new THREE.Mesh(ramp, mat)
    m.rotateZ(0.3)
    m.position.set(0, -0.2, 0)
    meshes.push(m)
    const min = new THREE.Vector3(-0.7, -0.225, -0.3)
    const max = new THREE.Vector3(0.7, -0.175, 0.3)
    colliders.push({ type: 'aabb', min, max })
    return { meshes, colliders }
  }
}
