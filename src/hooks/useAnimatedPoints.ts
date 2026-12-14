import { useRef, useEffect } from 'react';
import { useMotionValue, useSpring } from 'framer-motion';

export function useAnimatedPoints(points: number) {
  const prevRef = useRef(points);
  const source = useMotionValue(points);
  const animated = useSpring(source);

  useEffect(() => {
    const prev = prevRef.current;
    if (points > prev) {
      source.set(points);
    } else if (points < prev) {
      source.jump(points);
      animated.jump(points);
    }
    prevRef.current = points;
  }, [points, source, animated]);

  return animated;
}
