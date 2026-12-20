import { useCallback, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import type { ParticleEngine } from './three/ParticleEngine';
import { ParticleCanvas } from './components/ParticleCanvas';
import { Navbar } from './components/Navbar';
import { CustomCursor } from './components/CustomCursor';
import { HomePage } from './pages/HomePage';
import { ProjectsArchivePage } from './pages/ProjectsArchivePage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';

export default function App() {
  const [engine, setEngine] = useState<ParticleEngine | null>(null);
  const [activeSection, setActiveSection] = useState('home');

  const handleEngineReady = useCallback((instance: ParticleEngine | null) => {
    setEngine(instance);
  }, []);

  return (
    <>
      {/* Single persistent GPU-driven 3D particle morphing canvas */}
      <ParticleCanvas onEngineReady={handleEngineReady} />
      <div className="viewport-vignette" aria-hidden="true" />
      <CustomCursor />

      <div className="page-shell">
        <Navbar activeSection={activeSection} />
        <Routes>
          <Route
            path="/"
            element={
              <HomePage engine={engine} onActiveSectionChange={setActiveSection} />
            }
          />
          <Route
            path="/projects"
            element={<ProjectsArchivePage engine={engine} />}
          />
          <Route
            path="/project/:slug"
            element={<ProjectDetailPage engine={engine} />}
          />
          <Route
            path="*"
            element={
              <HomePage engine={engine} onActiveSectionChange={setActiveSection} />
            }
          />
        </Routes>
      </div>
    </>
  );
}
