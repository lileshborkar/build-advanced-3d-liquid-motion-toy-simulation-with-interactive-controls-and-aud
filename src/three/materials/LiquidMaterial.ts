import * as THREE from 'three'

export function createLiquidMaterial(){
  const mat = new THREE.MeshPhongMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, shininess: 80 })
  mat.depthWrite = false
  mat.blending = THREE.AdditiveBlending
  return mat
}

