import { useEffect, useRef, useState } from 'react';
import { ParticleEngine } from '../three/ParticleEngine';

interface ParticleCanvasProps {
  onEngineReady: (engine: ParticleEngine | null) => void;
}

export function ParticleCanvas({ onEngineReady }: ParticleCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    let engine: ParticleEngine | null = null;
    try {
      const testCanvas = document.createElement('canvas');
      const gl =
        testCanvas.getContext('webgl2') ||
        testCanvas.getContext('webgl') ||
        testCanvas.getContext('experimental-webgl');
      if (!gl) {
        setFallback(true);
        onEngineReady(null);
        return;
      }

      engine = new ParticleEngine(el);
      onEngineReady(engine);
    } catch {
      setFallback(true);
      onEngineReady(null);
    }

    return () => {
      onEngineReady(null);
      engine?.dispose();
    };
  }, [onEngineReady]);

  return (
    <div className="particle-canvas-wrap" aria-hidden="true">
      <div ref={hostRef} style={{ width: '100%', height: '100%' }} />
      {fallback && <div className="particle-fallback" />}
    </div>
  );
}
