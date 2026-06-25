import create from 'zustand'
import { nanoid } from 'nanoid'

export type ContainerShape = 'hourglass' | 'cylinder' | 'bubble'
export type InternalSet = 'stairs' | 'pins' | 'ramp'
export type Quality = 'low' | 'medium' | 'high'

export interface Layer {
  id: string
  color: string
  particleCount: number
  speedScalar: number
  viscosity: number
}

export interface AudioState {
  bgEnabled: boolean
  sfxEnabled: boolean
  unlocked: boolean
}

interface SimulationState {
  containerShape: ContainerShape
  internalSet: InternalSet
  layers: Layer[]
  paused: boolean
  transparentContainer: boolean
  qualityLevel: Quality
  audio: AudioState
  flipNonce: number
  // actions
  setContainerShape: (shape: ContainerShape) => void
  setInternalSet: (set: InternalSet) => void
  addLayer: (layer?: Partial<Layer>) => void
  removeLayer: (id: string) => void
  updateLayer: (id: string, patch: Partial<Layer>) => void
  toggleTransparent: () => void
  togglePause: () => void
  flip: () => void
  setQuality: (q: Quality) => void
  setAudio: (patch: Partial<AudioState>) => void
}

const DEFAULT_PARTICLES: Record<Quality, number> = {
  low: 800,
  medium: 1500,
  high: 2500,
}

export const useSimulationStore = create<SimulationState>((set, get) => ({
  containerShape: 'hourglass',
  internalSet: 'stairs',
  layers: [
    { id: nanoid(), color: '#4fc3f7', particleCount: DEFAULT_PARTICLES.medium, speedScalar: 1.0, viscosity: 0.02 },
    { id: nanoid(), color: '#f06292', particleCount: DEFAULT_PARTICLES.medium, speedScalar: 1.0, viscosity: 0.04 },
  ],
  paused: false,
  transparentContainer: true,
  qualityLevel: 'medium',
  audio: { bgEnabled: false, sfxEnabled: false, unlocked: false },
  flipNonce: 0,

  setContainerShape: (shape) => set({ containerShape: shape }),
  setInternalSet: (iset) => set({ internalSet: iset }),
  addLayer: (layer) => set({
    layers: [
      ...get().layers,
      {
        id: nanoid(),
        color: layer?.color ?? '#8bc34a',
        particleCount: layer?.particleCount ?? DEFAULT_PARTICLES[get().qualityLevel],
        speedScalar: layer?.speedScalar ?? 1.0,
        viscosity: layer?.viscosity ?? 0.03,
      },
    ],
  }),
  removeLayer: (id) => set({ layers: get().layers.filter(l => l.id !== id) }),
  updateLayer: (id, patch) => set({
    layers: get().layers.map(l => l.id === id ? { ...l, ...patch } : l)
  }),
  toggleTransparent: () => set({ transparentContainer: !get().transparentContainer }),
  togglePause: () => set({ paused: !get().paused }),
  flip: () => set({ flipNonce: get().flipNonce + 1 }),
  setQuality: (q) => set({ qualityLevel: q, layers: get().layers.map(l => ({ ...l, particleCount: l.particleCount })) }),
  setAudio: (patch) => set({ audio: { ...get().audio, ...patch } }),
}))

export default useSimulationStore
