import * as THREE from 'three'

export type ContainerBuild = {
  meshes: THREE.Object3D[]
  colliders: {
    // Signed distance from point to interior surface; negative means inside.
    sdf: (p: THREE.Vector3) => number
    bounds: THREE.Box3
  }
}

export class ContainerFactory {
  static build(shape: 'hourglass'|'cylinder'|'bubble', transparent: boolean): ContainerBuild {
    switch (shape) {
      case 'cylinder': return this.buildCylinder(transparent)
      case 'bubble': return this.buildBubble(transparent)
      case 'hourglass':
      default: return this.buildHourglass(transparent)
    }
  }

  static buildCylinder(transparent: boolean): ContainerBuild {
    const material = new THREE.MeshPhysicalMaterial({ color: 0x99aabb, metalness: 0, roughness: 0, transmission: transparent ? 0.9 : 0.0, transparent: true, opacity: transparent ? 0.4 : 1, thickness: 0.2 })
    const geo = new THREE.CylinderGeometry(1, 1, 2, 32, 1, true)

    const mesh = new THREE.Mesh(geo, material)
    mesh.receiveShadow = true
    mesh.castShadow = false

    const bounds = new THREE.Box3(new THREE.Vector3(-1, -1, -1), new THREE.Vector3(1, 1, 1))
    const sdf = (p: THREE.Vector3) => {
      const r = Math.sqrt(p.x*p.x + p.z*p.z)
      const dr = r - 0.95
      const dy = Math.max(p.y - 0.95, -p.y - 0.95)
      return Math.max(dr, dy)
    }
    return { meshes: [mesh], colliders: { sdf, bounds } }
  }

  static buildHourglass(transparent: boolean): ContainerBuild {
    const mat = new THREE.MeshPhysicalMaterial({ color: 0x99aabb, metalness: 0, roughness: 0, transmission: transparent ? 0.9 : 0.0, transparent: true, opacity: transparent ? 0.4 : 1, thickness: 0.2 })
    const coneTop = new THREE.ConeGeometry(1, 1, 32, 1, true)
    const coneBottom = new THREE.ConeGeometry(1, 1, 32, 1, true)
    coneTop.translate(0, 0.5, 0)
    coneBottom.rotateX(Math.PI)
    coneBottom.translate(0, -0.5, 0)
    const meshTop = new THREE.Mesh(coneTop, mat)
    const meshBottom = new THREE.Mesh(coneBottom, mat)
    const meshes = [meshTop, meshBottom]

    const bounds = new THREE.Box3(new THREE.Vector3(-1, -1, -1), new THREE.Vector3(1, 1, 1))
    const sdf = (p: THREE.Vector3) => {
      // double cone: radius linearly varies with y, narrow neck at y=0
      const ay = Math.abs(p.y)
      const r = 0.3 + 0.7 * ay // neck radius ~0.3
      const radial = Math.sqrt(p.x*p.x + p.z*p.z) - r
      const cap = ay - 0.95
      return Math.max(radial, cap)
    }
    return { meshes, colliders: { sdf, bounds } }
  }

  static buildBubble(transparent: boolean): ContainerBuild {
    const mat = new THREE.MeshPhysicalMaterial({ color: 0x99aabb, metalness: 0, roughness: 0.1, transmission: transparent ? 0.9 : 0.0, transparent: true, opacity: transparent ? 0.35 : 1, thickness: 0.1 })
    const s1 = new THREE.SphereGeometry(1, 32, 16)
    const s2 = new THREE.SphereGeometry(1, 32, 16)
    s1.translate(0, 0.5, 0)
    s2.translate(0, -0.5, 0)
    const m1 = new THREE.Mesh(s1, mat)
    const m2 = new THREE.Mesh(s2, mat)

    const meshes = [m1, m2]
    const bounds = new THREE.Box3(new THREE.Vector3(-1, -1, -1), new THREE.Vector3(1, 1, 1))
    const sdf = (p: THREE.Vector3) => {
      const d1 = new THREE.Vector3(p.x, p.y-0.5, p.z).length() - 0.95
      const d2 = new THREE.Vector3(p.x, p.y+0.5, p.z).length() - 0.95
      return Math.min(d1, d2)
    }
    return { meshes, colliders: { sdf, bounds } }
  }
}
