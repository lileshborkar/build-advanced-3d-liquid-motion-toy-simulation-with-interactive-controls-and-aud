import React from 'react'
import { ControlsPanel } from './components/ControlsPanel'
import { ThreeCanvas } from './components/ThreeCanvas'

export default function App() {
  return (
    <div className="app-root">
      <aside className="sidebar">
        <h1>Liquid Motion Toy</h1>
        <ControlsPanel />
        <footer className="footer-note">
          <p>MVP prototype — targets modern desktop browsers. Audio requires user gesture.</p>
        </footer>
      </aside>
      <main className="canvas-wrap">
        <ThreeCanvas />
      </main>
    </div>
  )
}
