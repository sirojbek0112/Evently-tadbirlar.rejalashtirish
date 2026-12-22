import { useEffect, useState } from 'react';
import { pad2 } from '../utils/dateUtils';

interface TickNumberProps {
  value: number;
  className?: string;
}

export function TickNumber({ value, className = '' }: TickNumberProps) {
  const [pulseKey, setPulseKey] = useState(0);
  const formatted = pad2(value);

  useEffect(() => {
    setPulseKey((k) => k + 1);
  }, [formatted]);

  return (
    <span
      key={pulseKey}
      className={`inline-block font-mono tabular-nums animate-digit-tick ${className}`}
    >
      {formatted}
    </span>
  );
}
