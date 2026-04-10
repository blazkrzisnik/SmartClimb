import React, { useState, useEffect, useRef } from 'react';

interface WorkoutTimerProps {
  initialSeconds: number;
  onComplete?: () => void;
  autoStart?: boolean;
  label?: string;
  color?: string;
}

const WorkoutTimer: React.FC<WorkoutTimerProps> = ({
  initialSeconds, onComplete, autoStart = false, label = 'Čas', color = '#3B82F6'
}) => {
  const [seconds, setSeconds] = useState(initialSeconds);
  const [running, setRunning] = useState(autoStart);
  const [finished, setFinished] = useState(false);
  const intervalRef = useRef<any>(null);

  useEffect(() => {
    if (running && seconds > 0) {
      intervalRef.current = setInterval(() => {
        setSeconds(s => {
          if (s <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            setFinished(true);
            onComplete?.();
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const reset = () => {
    clearInterval(intervalRef.current);
    setSeconds(initialSeconds);
    setRunning(false);
    setFinished(false);
  };

  const toggle = () => {
    if (finished) { reset(); return; }
    setRunning(r => !r);
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const progress = ((initialSeconds - seconds) / initialSeconds) * 100;
  const circumference = 2 * Math.PI * 54;

  return (
    <div style={{ textAlign: 'center' }}>
      <p style={{ margin: '0 0 8px', color: '#888', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 }}>
        {label}
      </p>
      <div style={{ position: 'relative', width: 120, height: 120, margin: '0 auto 12px' }}>
        <svg width="120" height="120" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="60" cy="60" r="54" fill="none" stroke="#2A2A2A" strokeWidth="8" />
          <circle
            cx="60" cy="60" r="54" fill="none"
            stroke={finished ? '#22C55E' : color}
            strokeWidth="8" strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress / 100)}
            style={{ transition: 'stroke-dashoffset 0.5s ease' }}
          />
        </svg>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
          <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: finished ? '#22C55E' : '#fff' }}>
            {finished ? '✓' : formatTime(seconds)}
          </p>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
        <button onClick={toggle} style={{
          padding: '10px 24px',
          background: finished ? '#22C55E' : running ? 'rgba(239,68,68,0.2)' : color,
          color: '#fff', border: 'none', borderRadius: 12,
          fontSize: 14, fontWeight: 700, cursor: 'pointer',
        }}>
          {finished ? '✓ Konec' : running ? '⏸ Pavza' : '▶ Start'}
        </button>
        <button onClick={reset} style={{
          padding: '10px 16px', background: '#1A1A1A',
          color: '#888', border: '1px solid #2A2A2A',
          borderRadius: 12, fontSize: 14, cursor: 'pointer',
        }}>↺</button>
      </div>
    </div>
  );
};

export default WorkoutTimer;