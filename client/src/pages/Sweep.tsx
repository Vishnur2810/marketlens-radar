import { useLayoutEffect, useRef } from 'react';

interface Props {
  angle: number;
  paused: boolean;
  selection: number;
}

export function Sweep({ angle, paused, selection }: Props) {
  const beam = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = beam.current!;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let animation: Animation | undefined;

    function aim() {
      // Start from the current painted position, even on rapid clicks.
      const matrix = new DOMMatrixReadOnly(getComputedStyle(el).transform);
      const start = Math.atan2(matrix.b, matrix.a) * 180 / Math.PI;
      const delta = ((angle - start + 540) % 360) - 180;
      animation?.cancel();
      el.style.transform = 'rotate(' + angle + 'deg)';
      if (reduced.matches) return;
      animation = el.animate(
        [{ transform: 'rotate(' + start + 'deg)' },
         { transform: 'rotate(' + (start + delta) + 'deg)' }],
        { duration: 320, easing: 'cubic-bezier(.2,.8,.25,1)' }
      );
      animation.onfinish = () => {
        if (paused) return;
        animation = el.animate(
          [{ transform: 'rotate(' + angle + 'deg)' },
           { transform: 'rotate(' + (angle + 360) + 'deg)' }],
          { duration: 6800, delay: selection ? 1550 : 350, iterations: Infinity }
        );
      };
    }
    aim();
    reduced.addEventListener('change', aim);
    return () => {
      if (el.isConnected) el.style.transform = getComputedStyle(el).transform;
      animation?.cancel();
      reduced.removeEventListener('change', aim);
    };
  }, [angle, paused, selection]);
  return <div className="radar-sweep" aria-hidden="true" ref={beam} />;
}
