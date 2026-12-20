interface InsightThumbnailProps {
  visual: 'riscv' | 'asic' | 'iot';
}

export function InsightThumbnail({ visual }: InsightThumbnailProps) {
  if (visual === 'riscv') {
    return (
      <svg viewBox="0 0 320 200" width="100%" height="100%" aria-hidden="true">
        <rect width="320" height="200" fill="#07080C" />
        {/* 5-stage pipeline planes */}
        {[0, 1, 2, 3, 4].map((i) => {
          const x = 34 + i * 54;
          const accent = i === 2 ? '#FFB43B' : i === 4 ? '#FFD47A' : '#408CFF';
          return (
            <g key={i}>
              <rect
                x={x}
                y={52 + (i % 2) * 8}
                width="36"
                height="96"
                rx="2"
                fill="none"
                stroke={accent}
                strokeOpacity={0.78}
                strokeWidth="1.2"
              />
              <line x1={x + 6} y1={74} x2={x + 30} y2={74} stroke="#E8EFFF" strokeOpacity="0.4" />
              <line x1={x + 6} y1={88} x2={x + 26} y2={88} stroke="#E8EFFF" strokeOpacity="0.25" />
              <line x1={x + 6} y1={102} x2={x + 30} y2={102} stroke={accent} strokeOpacity="0.55" />
              <line x1={x + 6} y1={124} x2={x + 22} y2={124} stroke="#E8EFFF" strokeOpacity="0.25" />
              {i < 4 && (
                <line
                  x1={x + 36}
                  y1={100}
                  x2={x + 54}
                  y2={100}
                  stroke="#FFB43B"
                  strokeOpacity="0.7"
                  strokeDasharray="3 3"
                />
              )}
            </g>
          );
        })}
        <text x="34" y="34" fill="#B1B1B6" fontSize="8" fontFamily="monospace" letterSpacing="2">
          IF · ID · EX · MEM · WB
        </text>
      </svg>
    );
  }

  if (visual === 'asic') {
    return (
      <svg viewBox="0 0 320 200" width="100%" height="100%" aria-hidden="true">
        <rect width="320" height="200" fill="#07080C" />
        {/* Die boundary */}
        <rect x="64" y="24" width="192" height="152" fill="none" stroke="#E8EFFF" strokeOpacity="0.35" strokeWidth="1" />
        {/* Pad ring ticks */}
        {Array.from({ length: 10 }).map((_, i) => (
          <g key={i}>
            <rect x={80 + i * 16} y="20" width="6" height="4" fill={i % 3 === 0 ? '#FFB43B' : '#408CFF'} />
            <rect x={80 + i * 16} y="176" width="6" height="4" fill={i % 3 === 0 ? '#FFB43B' : '#408CFF'} />
          </g>
        ))}
        {/* Core macro blocks */}
        <rect x="82" y="42" width="72" height="52" fill="#408CFF" fillOpacity="0.12" stroke="#408CFF" strokeOpacity="0.72" />
        <rect x="166" y="42" width="72" height="52" fill="#FFB43B" fillOpacity="0.1" stroke="#FFB43B" strokeOpacity="0.75" />
        <rect x="82" y="106" width="46" height="52" fill="#E8EFFF" fillOpacity="0.06" stroke="#E8EFFF" strokeOpacity="0.5" />
        <rect x="138" y="106" width="100" height="52" fill="#408CFF" fillOpacity="0.12" stroke="#408CFF" strokeOpacity="0.65" />
        {/* Power rails */}
        <line x1="70" y1="99" x2="250" y2="99" stroke="#FFD47A" strokeOpacity="0.65" strokeWidth="1" />
        <line x1="160" y1="30" x2="160" y2="170" stroke="#FFD47A" strokeOpacity="0.45" strokeWidth="0.9" strokeDasharray="4 3" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 320 200" width="100%" height="100%" aria-hidden="true">
      <rect width="320" height="200" fill="#07080C" />
      {/* Concentric sensing contours */}
      {[28, 50, 74, 98].map((r, i) => (
        <ellipse
          key={r}
          cx="160"
          cy="112"
          rx={r * 1.15}
          ry={r * 0.56}
          fill="none"
          stroke={i === 0 ? '#FFB43B' : '#408CFF'}
          strokeOpacity={0.75 - i * 0.14}
          strokeWidth="1"
          strokeDasharray={i % 2 === 1 ? '4 4' : undefined}
        />
      ))}
      {/* Sensor signal waveform */}
      <path
        d="M36 62 L84 62 L94 42 L106 78 L118 52 L130 62 L188 62 L202 38 L216 82 L228 62 L284 62"
        fill="none"
        stroke="#FFD47A"
        strokeWidth="1.4"
        strokeOpacity="0.88"
      />
      <circle cx="160" cy="112" r="5" fill="#FFB43B" />
      <circle cx="160" cy="112" r="11" fill="none" stroke="#E8EFFF" strokeOpacity="0.55" />
    </svg>
  );
}
