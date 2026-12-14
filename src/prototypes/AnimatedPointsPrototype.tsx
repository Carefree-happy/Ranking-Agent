import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

function useAnimatedPoints(points: number): { display: number; source: ReturnType<typeof useMotionValue<number>> } {
  const prevRef = useRef(points);
  const source = useMotionValue(points);
  const animated = useSpring(source);

  useEffect(() => {
    const prev = prevRef.current;
    if (points > prev) {
      source.set(points);
    } else if (points < prev) {
      source.jump(points);
    }
    prevRef.current = points;
  }, [points, source]);

  const [display, setDisplay] = useState(points);

  useEffect(() => {
    const unsub = animated.on('change', (v) => setDisplay(Math.round(v)));
    return () => unsub();
  }, [animated]);

  return { display, source };
}

export default function AnimatedPointsPrototype() {
  const [points, setPoints] = useState(1000);
  const { display } = useAnimatedPoints(points);
  const [log, setLog] = useState<string[]>([]);

  const addLog = useCallback((msg: string) => {
    const time = new Date().toLocaleTimeString('en-US', { hour12: false });
    setLog(prev => [`${time}  ${msg}`, ...prev].slice(0, 30));
  }, []);

  const inc = (delta: number, label: string) => {
    setPoints(prev => {
      const next = prev + delta;
      addLog(`${label}: ${prev} → ${next}  (display shows ${display})`);
      return next;
    });
  };

  const reset = () => {
    setPoints(1000);
    addLog('RESET to 1000');
  };

  const snapDown = () => {
    setPoints(prev => {
      const next = prev - 500;
      addLog(`SNAP down: ${prev} → ${next}`);
      return next;
    });
  };

  return (
    <div style={{
      fontFamily: 'system-ui, -apple-system, sans-serif',
      maxWidth: 720,
      margin: '40px auto',
      padding: 32,
      border: '1px solid #e5e7eb',
      borderRadius: 12,
      background: '#fafafa',
    }}>
      <h1 style={{ margin: 0, fontSize: 22, fontWeight: 600, color: '#111' }}>
        AN-1 Animation Prototype
      </h1>
      <p style={{ color: '#6b7280', fontSize: 13, margin: '8px 0 24px' }}>
        Tests T-1 through T-7. StrictMode is enabled at app level — no double-animation should occur.
      </p>

      <div style={{
        background: 'linear-gradient(135deg, #1e3a5f, #2d5a87)',
        color: '#fff',
        borderRadius: 12,
        padding: '32px 24px',
        textAlign: 'center',
        marginBottom: 24,
      }}>
        <div style={{ fontSize: 12, letterSpacing: 2, textTransform: 'uppercase', opacity: 0.7, marginBottom: 8 }}>
          Animated Points Display
        </div>
        <motion.div
          style={{ fontSize: 72, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}
        >
          {display}
        </motion.div>
        <div style={{ fontSize: 13, opacity: 0.6, marginTop: 8 }}>
          actual state: <code>{points}</code>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <button onClick={() => inc(100, '+100')} style={btnGreen}>+ 100 (spring up)</button>
        <button onClick={() => inc(50, '+50')} style={btnGreen}>+ 50 (spring up)</button>
        <button onClick={() => inc(-100, '-100')} style={btnRed}>− 100 (snap)</button>
        <button onClick={snapDown} style={btnRed}>− 500 (snap)</button>
        <button onClick={reset} style={btnGray}>Reset to 1000</button>
      </div>

      <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 8 }}>
        Test checklist:
      </div>
      <ul style={{ fontSize: 12, color: '#374151', lineHeight: 1.7, paddingLeft: 20 }}>
        <li><b>T-1</b>: Initial mount → displays 1000 directly (no 0→1000 spring)</li>
        <li><b>T-2</b>: Click +100 → 1000→1100 with smooth spring count-up</li>
        <li><b>T-3</b>: After +100, click −100 → snaps instantly back to 1000 (no downward animation)</li>
        <li><b>T-4</b>: Change to same value → no animation</li>
        <li><b>T-5</b>: Click +100 three times fast → final = 1300, not lagging</li>
        <li><b>T-6</b>: Click +100, then immediately click −500 → snap to 600, no residual spring</li>
        <li><b>T-7</b>: Console clean (StrictMode double-invocation safe)</li>
      </ul>

      <div style={{ marginTop: 20, borderTop: '1px solid #e5e7eb', paddingTop: 16 }}>
        <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 8 }}>Action Log</div>
        <pre style={{
          fontSize: 11,
          fontFamily: 'monospace',
          background: '#111827',
          color: '#e5e7eb',
          padding: 12,
          borderRadius: 8,
          maxHeight: 180,
          overflow: 'auto',
          margin: 0,
        }}>
          {log.join('\n') || '(no actions yet)'}
        </pre>
      </div>
    </div>
  );
}

const btnBase: React.CSSProperties = {
  padding: '10px 18px',
  borderRadius: 8,
  border: 'none',
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'transform 0.1s',
};
const btnGreen: React.CSSProperties = { ...btnBase, background: '#10b981', color: '#fff' };
const btnRed: React.CSSProperties = { ...btnBase, background: '#ef4444', color: '#fff' };
const btnGray: React.CSSProperties = { ...btnBase, background: '#6b7280', color: '#fff' };
