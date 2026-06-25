import * as THREE from 'three'
import { Collider, SimulatorOptions } from './types'

export type LayerConfig = {
  id: string
  color: string
  particleCount: number
  speedScalar: number
  viscosity: number
}

export class ParticleSimulator {
  layer: LayerConfig
  opts: SimulatorOptions
  positions: Float32Array
  prev: Float32Array
  colors: Float32Array
  aggregateVelocity = 0
  mesh?: THREE.InstancedMesh
  tmpVec = new THREE.Vector3()
  rnd = new THREE.Vector3()

  constructor(layer: LayerConfig, opts: SimulatorOptions){
    this.layer = layer
    this.opts = opts
    const n = layer.particleCount
    this.positions = new Float32Array(n*3)
    this.prev = new Float32Array(n*3)
    this.colors = new Float32Array(n*3)

    const color = new THREE.Color(layer.color)
    for (let i=0;i<n;i++){
      const idx = i*3
      // seed positions in a band
      const x = (Math.random()*1.6 - 0.8)
      const y = (Math.random()*0.5 - 0.25) + (Math.random() < 0.5 ? -0.5 : 0.5)
      const z = (Math.random()*1.6 - 0.8)
      this.positions[idx] = x; this.positions[idx+1] = y; this.positions[idx+2] = z
      this.prev[idx] = x; this.prev[idx+1] = y; this.prev[idx+2] = z
      this.colors[idx] = color.r; this.colors[idx+1] = color.g; this.colors[idx+2] = color.b
    }
  }

  bindInstancedMesh(mesh: THREE.InstancedMesh){
    this.mesh = mesh
    const n = this.layer.particleCount
    const dummy = new THREE.Object3D()
    const color = new THREE.Color()
    for (let i=0;i<n;i++){
      const idx = i*3
      dummy.position.set(this.positions[idx], this.positions[idx+1], this.positions[idx+2])
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
      color.setRGB(this.colors[idx], this.colors[idx+1], this.colors[idx+2])
      ;(mesh as any).setColorAt?.(i, color)
    }
    mesh.instanceMatrix.needsUpdate = true
    ;(mesh as any).instanceColor && ((mesh as any).instanceColor.needsUpdate = true)
  }

  step(dt: number, gravity: THREE.Vector3){
    const n = this.layer.particleCount
    const g = gravity.clone().multiplyScalar(this.layer.speedScalar)
    const drag = THREE.MathUtils.clamp(this.layer.viscosity, 0, 0.999)
    const invDrag = 1 - drag
    let velSum = 0
    const tmp = new THREE.Vector3()
    const dummy = new THREE.Object3D()

    for (let i=0;i<n;i++){
      const idx = i*3
      const x = this.positions[idx]
      const y = this.positions[idx+1]
      const z = this.positions[idx+2]
      const px = this.prev[idx]
      const py = this.prev[idx+1]
      const pz = this.prev[idx+2]

      // verlet integration
      const vx = (x - px) * (1 - drag)
      const vy = (y - py) * (1 - drag)
      const vz = (z - pz) * (1 - drag)

      const nx = x + vx + g.x * dt * dt
      const ny = y + vy + g.y * dt * dt
      const nz = z + vz + g.z * dt * dt

      this.prev[idx] = x; this.prev[idx+1] = y; this.prev[idx+2] = z
      this.positions[idx] = nx; this.positions[idx+1] = ny; this.positions[idx+2] = nz

      velSum += Math.sqrt(vx*vx + vy*vy + vz*vz)
    }

    // simple cohesion: pull slightly towards average of 4 random neighbors
    for (let i=0;i<n;i++){
      const idx = i*3
      let ax=0, ay=0, az=0
      const samples = 4
      for (let s=0;s<samples;s++){
        const j = (Math.random()*n)|0
        ax += this.positions[j*3]; ay += this.positions[j*3+1]; az += this.positions[j*3+2]
      }
      ax/=samples; ay/=samples; az/=samples
      this.positions[idx] = THREE.MathUtils.lerp(this.positions[idx], ax, 0.02)
      this.positions[idx+1] = THREE.MathUtils.lerp(this.positions[idx+1], ay, 0.02)
      this.positions[idx+2] = THREE.MathUtils.lerp(this.positions[idx+2], az, 0.02)
    }

    // collisions
    const p = new THREE.Vector3()
    for (let i=0;i<n;i++){
      const idx = i*3
      p.set(this.positions[idx], this.positions[idx+1], this.positions[idx+2])
      // container sdf: push inside if outside
      const d = this.opts.container.sdf(p)
      if (d > 0){
        const eps = 0.001
        // estimate normal via gradient
        const nx = this.opts.container.sdf(new THREE.Vector3(p.x+eps,p.y,p.z)) - d
        const ny = this.opts.container.sdf(new THREE.Vector3(p.x,p.y+eps,p.z)) - d
        const nz = this.opts.container.sdf(new THREE.Vector3(p.x,p.y,p.z+eps)) - d
        const nrm = new THREE.Vector3(nx, ny, nz).normalize()
        p.addScaledVector(nrm, -d)
        this.positions[idx]=p.x; this.positions[idx+1]=p.y; this.positions[idx+2]=p.z
        // slide damping: project prev toward tangent
        const vx = this.positions[idx]-this.prev[idx]
        const vy = this.positions[idx+1]-this.prev[idx+1]
        const vz = this.positions[idx+2]-this.prev[idx+2]
        const v = new THREE.Vector3(vx,vy,vz)
        const vn = nrm.clone().multiplyScalar(v.dot(nrm))
        const vt = v.sub(vn).multiplyScalar(0.6)
        const np = new THREE.Vector3(p.x,p.y,p.z).sub(vt)
        this.prev[idx]=np.x; this.prev[idx+1]=np.y; this.prev[idx+2]=np.z
      }
      // internal colliders
      for (const c of (this.opts as any).internals.colliders as Collider[]){
        if (c.type === 'aabb'){
          if (p.x>c.min.x && p.x<c.max.x && p.y>c.min.y && p.y<c.max.y && p.z>c.min.z && p.z<c.max.z){
            // push up
            p.y = c.max.y + 0.001
            this.positions[idx+1]=p.y
            this.prev[idx+1]=p.y
          }
        } else {
          // cylinder aligned Y
          const dx = p.x - c.center.x
          const dz = p.z - c.center.z
          if (Math.abs(p.y - c.center.y) < c.halfHeight){
            const rr = Math.sqrt(dx*dx + dz*dz)
            if (rr < c.radius){
              const inv = (c.radius - rr) + 0.001
              const nrm = new THREE.Vector3(dx, 0, dz).normalize()
              p.addScaledVector(nrm, inv)
              this.positions[idx]=p.x; this.positions[idx+1]=p.y; this.positions[idx+2]=p.z
              this.prev[idx]=p.x; this.prev[idx+1]=p.y; this.prev[idx+2]=p.z
            }
          }
        }
      }
    }

    // write to mesh
    if (this.mesh){
      const dummy = new THREE.Object3D()
      for (let i=0;i<n;i++){
        const idx = i*3
        dummy.position.set(this.positions[idx], this.positions[idx+1], this.positions[idx+2])
        dummy.updateMatrix()
        this.mesh.setMatrixAt(i, dummy.matrix)
      }
      this.mesh.instanceMatrix.needsUpdate = true
    }

    this.aggregateVelocity = velSum / n
  }

  onFlip(){
    // jitter prev to invert motion
    const n = this.layer.particleCount
    for (let i=0;i<n;i++){
      const idx = i*3
      const x = this.positions[idx]
      const y = this.positions[idx+1]
      const z = this.positions[idx+2]
      this.prev[idx] = x + (Math.random()-0.5)*0.02
      this.prev[idx+1] = y + (Math.random()-0.5)*0.02
      this.prev[idx+2] = z + (Math.random()-0.5)*0.02
    }
  }
}
