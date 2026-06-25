import React, { useState } from 'react'
import useSimulationStore, { ContainerShape, InternalSet, Layer, Quality } from '../store/useSimulationStore'
import { AudioManager } from '../audio/AudioManager'

export function ControlsPanel() {
  const {
    containerShape, setContainerShape,
    internalSet, setInternalSet,
    layers, addLayer, removeLayer, updateLayer,
    paused, togglePause,
    transparentContainer, toggleTransparent,
    qualityLevel, setQuality,
    audio, setAudio,
  } = useSimulationStore()

  const [audioInit, setAudioInit] = useState(false)

  const onEnableAudio = () => {
    if (!audioInit) {
      AudioManager.get().initOnUserGesture()
      setAudioInit(true)
    }
  }

  const shapeOptions: ContainerShape[] = ['hourglass', 'cylinder', 'bubble']
  const setOptions: InternalSet[] = ['stairs', 'pins', 'ramp']
  const qualityOptions: Quality[] = ['low', 'medium', 'high']

  return (
    <div className="controls">
      <div className="control-group">
        <div className="row">
          <label>Container</label>
          <select value={containerShape} onChange={e => setContainerShape(e.target.value as ContainerShape)}>
            {shapeOptions.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="row">
          <label>Internal set</label>
          <select value={internalSet} onChange={e => setInternalSet(e.target.value as InternalSet)}>
            {setOptions.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="row">
          <label>Quality</label>
          <select value={qualityLevel} onChange={e => setQuality(e.target.value as Quality)}>
            {qualityOptions.map(q => <option key={q} value={q}>{q}</option>)}
          </select>
        </div>
      </div>

      <div className="control-group">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <button className="btn" onClick={() => togglePause()}>{paused ? 'Resume' : 'Pause'}</button>
          <button className="btn" onClick={() => useSimulationStore.getState().flip()}>Flip 180°</button>
          <button className="btn" onClick={() => toggleTransparent()}>{transparentContainer ? 'Opaque' : 'Transparent'}</button>
        </div>
      </div>

      <div className="control-group">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <strong>Liquid layers</strong>
          <button className="btn" onClick={() => addLayer()}>+ Add</button>
        </div>
        {layers.map(l => (
          <div key={l.id} className="layer-item">
            <input type="color" value={l.color} onChange={e => updateLayer(l.id, { color: e.target.value })} />
            <div className="grow">
              <div className="row">
                <label>Speed</label>
                <input type="range" min={0.2} max={2} step={0.01} value={l.speedScalar}
                  onChange={e => updateLayer(l.id, { speedScalar: parseFloat(e.target.value) })} />
                <span>{l.speedScalar.toFixed(2)}</span>
              </div>
              <div className="row">
                <label>Viscosity</label>
                <input type="range" min={0.0} max={0.2} step={0.005} value={l.viscosity}
                  onChange={e => updateLayer(l.id, { viscosity: parseFloat(e.target.value) })} />
                <span>{l.viscosity.toFixed(3)}</span>
              </div>
            </div>
            <button className="btn danger" onClick={() => removeLayer(l.id)}>Remove</button>
          </div>
        ))}
      </div>

      <div className="control-group">
        <strong>Audio</strong>
        <div className="row">
          <label>Background music</label>
          <input type="checkbox" checked={audio.bgEnabled} onChange={e => { onEnableAudio(); setAudio({ bgEnabled: e.target.checked }) }} />
        </div>
        <div className="row">
          <label>Liquid SFX</label>
          <input type="checkbox" checked={audio.sfxEnabled} onChange={e => { onEnableAudio(); setAudio({ sfxEnabled: e.target.checked }) }} />
        </div>
      </div>
    </div>
  )
}
