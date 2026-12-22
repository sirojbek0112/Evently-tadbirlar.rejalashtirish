import { useMemo } from 'react';

interface ConfettiCanvasProps {
  active: boolean;
  count?: number;
}

const COLORS = [
  '#A855F7',
  '#EC4899',
  '#38BDF8',
  '#FBBF24',
  '#34D399',
  '#818CF8',
  '#FB7185',
];

export function ConfettiCanvas({ active, count = 28 }: ConfettiCanvasProps) {
  const pieces = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const left = (i * 97) % 100;
      const delay = ((i * 13) % 12) * 0.08;
      const duration = 2.1 + ((i * 7) % 10) * 0.14;
      const drift = ((i % 2 === 0 ? 1 : -1) * (18 + ((i * 17) % 44)));
      const width = i % 3 === 0 ? 10 : 7;
      const height = i % 3 === 0 ? 5 : 10;
      const color = COLORS[i % COLORS.length];
      return { id: i, left, delay, duration, drift, width, height, color };
    });
  }, [count]);

  if (!active) return null;

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-0"
      aria-hidden="true"
    >
      {pieces.map((p) => (
        <span
          key={p.id}
          style={{
            left: `${p.left}%`,
            top: '-10px',
            width: `${p.width}px`,
            height: `${p.height}px`,
            backgroundColor: p.color,
            borderRadius: p.id % 2 === 0 ? '2px' : '9999px',
            animation: `confettiFall ${p.duration}s cubic-bezier(0.22, 1, 0.36, 1) ${p.delay}s infinite`,
            // @ts-expect-error custom css property for animation drift
            '--drift': `${p.drift}px`,
          }}
          className="absolute opacity-90"
        />
      ))}
    </div>
  );
}
