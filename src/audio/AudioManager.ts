import { Howl } from 'howler'
import useSimulationStore from '../store/useSimulationStore'

class AudioManagerImpl {
  private bg?: Howl
  private sfx?: Howl
  private inited = false
  private lastSfx = 0

  get(){
    return this
  }

  initOnUserGesture(){
    if (this.inited) return
    this.bg = new Howl({ src: [new URL('../assets/audio/bg.mp3', import.meta.url).toString()], loop: true, volume: 0.4 })
    this.sfx = new Howl({ src: [new URL('../assets/audio/liquid.mp3', import.meta.url).toString()], loop: false, volume: 0.5 })
    this.inited = true
    // react to store toggles
    useSimulationStore.subscribe((state) => {
      if (!this.inited) return
      if (state.audio.bgEnabled){ this.bg?.play() } else { this.bg?.stop() }
      if (!state.audio.sfxEnabled){ this.sfx?.stop() }
    })
  }

  updateMovement(v: number){
    const st = useSimulationStore.getState()
    if (!this.inited || !st.audio.sfxEnabled) return
    const now = Date.now()
    if (v > 0.15 && now - this.lastSfx > 250){
      this.sfx?.play()
      this.lastSfx = now
    }
  }
}

export const AudioManager = new AudioManagerImpl()

