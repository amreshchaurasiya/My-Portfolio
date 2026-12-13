import { useEffect, useRef, useState } from 'react';

interface FollowTextProps {
  text: string;
  className?: string;
  maxOffset?: number;
  radius?: number;
}

interface CharPoint {
  cx: number;
  cy: number;
}

export function FollowText({
  text,
  className = '',
  maxOffset = 4.5,
  radius = 150,
}: FollowTextProps) {
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const restCentersRef = useRef<CharPoint[]>([]);
  const currentRef = useRef<{ x: number; y: number }[]>([]);
  const targetRef = useRef<{ x: number; y: number }[]>([]);
  const rafRef = useRef<number | null>(null);
  const [interactive, setInteractive] = useState(false);

  // Enable only on fine-pointer hover devices without prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

    const sync = () => {
      const enabled = !motionQuery.matches && pointerQuery.matches;
      setInteractive(enabled);
      if (!enabled) {
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        charRefs.current.forEach((el) => {
          if (el) el.style.transform = '';
        });
      }
    };

    sync();
    motionQuery.addEventListener('change', sync);
    pointerQuery.addEventListener('change', sync);

    return () => {
      motionQuery.removeEventListener('change', sync);
      pointerQuery.removeEventListener('change', sync);
    };
  }, []);

  // Measure resting letter centers cleanly without transform feedback
  useEffect(() => {
    if (!interactive) return;

    const measure = () => {
      const centers: CharPoint[] = [];
      charRefs.current.forEach((el) => {
        if (!el) return;
        const prevTransform = el.style.transform;
        el.style.transform = 'none';
        const rect = el.getBoundingClientRect();
        centers.push({
          cx: rect.left + rect.width / 2,
          cy: rect.top + rect.height / 2,
        });
        el.style.transform = prevTransform;
      });
      restCentersRef.current = centers;
      if (currentRef.current.length !== centers.length) {
        currentRef.current = centers.map(() => ({ x: 0, y: 0 }));
        targetRef.current = centers.map(() => ({ x: 0, y: 0 }));
      }
    };

    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, { passive: true });
    document.fonts?.ready?.then(measure).catch(() => {});

    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure);
    };
  }, [interactive, text]);

  // Cleanup animation loop on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const stepAnimation = () => {
    let stillMoving = false;
    const lerp = 0.16;

    charRefs.current.forEach((el, idx) => {
      if (!el) return;
      const cur = currentRef.current[idx] ?? { x: 0, y: 0 };
      const tgt = targetRef.current[idx] ?? { x: 0, y: 0 };

      cur.x += (tgt.x - cur.x) * lerp;
      cur.y += (tgt.y - cur.y) * lerp;

      if (Math.abs(tgt.x - cur.x) > 0.03 || Math.abs(tgt.y - cur.y) > 0.03) {
        stillMoving = true;
      } else {
        cur.x = tgt.x;
        cur.y = tgt.y;
      }

      currentRef.current[idx] = cur;
      el.style.transform =
        cur.x === 0 && cur.y === 0
          ? 'translate3d(0px, 0px, 0)'
          : `translate3d(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px, 0)`;
    });

    if (stillMoving) {
      rafRef.current = requestAnimationFrame(stepAnimation);
    } else {
      rafRef.current = null;
    }
  };

  const ensureLoop = () => {
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(stepAnimation);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (!interactive || e.pointerType === 'touch') return;

    // Re-measure resting rects if array empty
    if (restCentersRef.current.length === 0) return;

    const px = e.clientX;
    const py = e.clientY;

    restCentersRef.current.forEach((pt, idx) => {
      const dx = px - pt.cx;
      const dy = py - pt.cy;
      const dist = Math.hypot(dx, dy);

      if (dist < radius && dist > 0.01) {
        const falloff = Math.pow(1 - dist / radius, 1.55);
        const nx = dx / dist;
        const ny = dy / dist;
        targetRef.current[idx] = {
          x: nx * maxOffset * falloff,
          y: ny * maxOffset * 0.85 * falloff,
        };
      } else {
        targetRef.current[idx] = { x: 0, y: 0 };
      }
    });

    ensureLoop();
  };

  const handlePointerLeave = () => {
    if (!interactive) return;
    targetRef.current = targetRef.current.map(() => ({ x: 0, y: 0 }));
    ensureLoop();
  };

  // Fallback for touch devices or prefers-reduced-motion: untouched plain typography
  if (!interactive) {
    return <span className={className}>{text}</span>;
  }

  const words = text.split(' ');
  let charCounter = 0;

  return (
    <span
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`inline-block ${className}`}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wordIdx) => (
          <span key={`${word}-${wordIdx}`}>
            <span className="inline-block whitespace-nowrap">
              {Array.from(word).map((char) => {
                const idx = charCounter++;
                return (
                  <span
                    key={`${idx}-${char}`}
                    ref={(el) => {
                      charRefs.current[idx] = el;
                    }}
                    className="inline-block will-change-transform"
                  >
                    {char}
                  </span>
                );
              })}
            </span>
            {wordIdx < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </span>
    </span>
  );
}
