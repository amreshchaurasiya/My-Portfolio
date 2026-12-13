import React, { HTMLAttributes, useEffect, useRef, useState } from 'react';
import { ResilientImage } from '../ResilientImage';

const cn = (...classes: (string | undefined | null | false)[]) =>
  classes.filter(Boolean).join(' ');

export interface GalleryItem {
  id?: string;
  common: string;
  binomial: string;
  photo: {
    url: string;
    text: string;
    pos?: string;
    by: string;
  };
}

interface CircularGalleryProps extends HTMLAttributes<HTMLDivElement> {
  items: GalleryItem[];
  /** Controls how far the items are from the center on desktop. */
  radius?: number;
  /** Controls the speed of auto-rotation (degrees per frame) when idle. */
  autoRotateSpeed?: number;
  /** Pause automatic orbital rotation. */
  paused?: boolean;
  /** Incrementing step trigger to rotate smoothly by a delta angle. */
  rotationStep?: { delta: number; seq: number } | null;
  /** Optional handler invoked when a user clicks a card without dragging. */
  onItemClick?: (item: GalleryItem) => void;
}

const CircularGallery = React.forwardRef<HTMLDivElement, CircularGalleryProps>(
  (
    {
      items,
      className,
      radius = 480,
      autoRotateSpeed = 0.08,
      paused = false,
      rotationStep = null,
      onItemClick,
      ...props
    },
    ref,
  ) => {
    const [rotation, setRotation] = useState(0);
    const [isScrolling, setIsScrolling] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [containerWidth, setContainerWidth] = useState<number>(1200);

    const wrapperRef = useRef<HTMLDivElement | null>(null);
    const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const lastScrollYRef = useRef<number>(
      typeof window !== 'undefined' ? window.scrollY : 0,
    );
    const animationFrameRef = useRef<number | null>(null);

    const dragStateRef = useRef<{
      active: boolean;
      startX: number;
      lastX: number;
      moved: number;
    }>({
      active: false,
      startX: 0,
      lastX: 0,
      moved: 0,
    });

    // Track container width so the 3D ring radius adapts cleanly across viewports
    useEffect(() => {
      const node = wrapperRef.current;
      if (!node) return;

      const updateSize = () => {
        setContainerWidth(node.clientWidth || window.innerWidth);
      };
      updateSize();

      if (typeof ResizeObserver === 'undefined') {
        window.addEventListener('resize', updateSize);
        return () => window.removeEventListener('resize', updateSize);
      }

      const observer = new ResizeObserver(updateSize);
      observer.observe(node);
      return () => observer.disconnect();
    }, []);

    // Apply explicit step rotations (e.g. Prev / Next controls)
    useEffect(() => {
      if (!rotationStep || rotationStep.delta === 0) return;
      setRotation((prev) => prev + rotationStep.delta);
    }, [rotationStep]);

    // Smooth scroll-linked rotation based on scroll delta
    useEffect(() => {
      lastScrollYRef.current = window.scrollY;

      const handleScroll = () => {
        const currentY = window.scrollY;
        const deltaY = currentY - lastScrollYRef.current;
        lastScrollYRef.current = currentY;

        if (deltaY !== 0) {
          setIsScrolling(true);
          setRotation((prev) => prev + deltaY * 0.12);
        }

        if (scrollTimeoutRef.current) {
          clearTimeout(scrollTimeoutRef.current);
        }
        scrollTimeoutRef.current = setTimeout(() => {
          setIsScrolling(false);
        }, 160);
      };

      window.addEventListener('scroll', handleScroll, { passive: true });
      return () => {
        window.removeEventListener('scroll', handleScroll);
        if (scrollTimeoutRef.current) {
          clearTimeout(scrollTimeoutRef.current);
        }
      };
    }, []);

    // Gentle auto-rotation when idle (paused on hover, drag, scroll, or reduced motion)
    useEffect(() => {
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (paused || prefersReducedMotion || autoRotateSpeed === 0) {
        return;
      }

      const autoRotate = () => {
        if (!isScrolling && !isHovered && !dragStateRef.current.active) {
          setRotation((prev) => prev + autoRotateSpeed);
        }
        animationFrameRef.current = requestAnimationFrame(autoRotate);
      };

      animationFrameRef.current = requestAnimationFrame(autoRotate);

      return () => {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
      };
    }, [isScrolling, isHovered, paused, autoRotateSpeed]);

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      dragStateRef.current = {
        active: true,
        startX: e.clientX,
        lastX: e.clientX,
        moved: 0,
      };
      setIsDragging(true);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragStateRef.current.active) return;
      const dx = e.clientX - dragStateRef.current.lastX;
      dragStateRef.current.lastX = e.clientX;
      dragStateRef.current.moved += Math.abs(dx);
      setRotation((prev) => prev + dx * 0.28);
    };

    const handlePointerEnd = () => {
      dragStateRef.current.active = false;
      setIsDragging(false);
    };

    const setRefs = (el: HTMLDivElement | null) => {
      wrapperRef.current = el;
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
    };

    if (items.length === 0) return null;

    const effectiveRadius =
      containerWidth < 640
        ? Math.min(radius, 255)
        : containerWidth < 1024
          ? Math.min(radius, 390)
          : Math.min(radius, 520);

    const anglePerItem = 360 / items.length;

    return (
      <div
        ref={setRefs}
        role="region"
        aria-label="Circular 3D Project Gallery"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false);
          handlePointerEnd();
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className={cn(
          'relative w-full h-full flex items-center justify-center select-none touch-pan-y',
          isDragging ? 'cursor-grabbing' : 'cursor-grab',
          className,
        )}
        style={{ perspective: '1900px' }}
        {...props}
      >
        <div
          className="relative w-full h-full"
          style={{
            transform: `rotateY(${rotation}deg)`,
            transformStyle: 'preserve-3d',
            transition:
              isDragging || (!paused && !isScrolling && !isHovered)
                ? 'none'
                : 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {items.map((item, i) => {
            const itemAngle = i * anglePerItem;
            const totalRotation = ((rotation % 360) + 360) % 360;
            const relativeAngle = (itemAngle + totalRotation + 360) % 360;
            const normalizedAngle = Math.abs(
              relativeAngle > 180 ? 360 - relativeAngle : relativeAngle,
            );
            const depthFactor = Math.cos((normalizedAngle * Math.PI) / 180);
            // Keep front-facing cards solid (1.0) so rear cards never bleed through
            const opacity =
              normalizedAngle <= 52
                ? 1
                : Math.max(0.18, 1 - ((normalizedAngle - 52) / 128) * 0.82);
            const isRearCard = normalizedAngle > 95;
            const zIndex = Math.round((depthFactor + 1) * 50);

            return (
              <div
                key={item.id || `${item.common}-${i}`}
                role="group"
                aria-label={item.common}
                className="absolute w-[176px] h-[236px] sm:w-[240px] sm:h-[310px] md:w-[280px] md:h-[360px] left-1/2 top-1/2 -ml-[88px] -mt-[118px] sm:-ml-[120px] sm:-mt-[155px] md:-ml-[140px] md:-mt-[180px]"
                style={{
                  transform: `rotateY(${itemAngle}deg) translateZ(${effectiveRadius}px)`,
                  opacity,
                  zIndex,
                  pointerEvents: isRearCard ? 'none' : 'auto',
                  transition: 'opacity 0.25s linear',
                }}
              >
                <button
                  type="button"
                  tabIndex={isRearCard ? -1 : 0}
                  onClick={() => {
                    if (dragStateRef.current.moved > 8) return;
                    onItemClick?.(item);
                  }}
                  aria-label={`Inspect ${item.common}`}
                  className="relative w-full h-full rounded-xl overflow-hidden group border border-[var(--border-subtle)] hover:border-[var(--accent-text)] bg-[var(--bg-surface)] shadow-[0_18px_40px_rgba(9,12,16,0.28)] dark:shadow-[0_22px_48px_rgba(0,0,0,0.65)] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)] transition-colors"
                >
                  <ResilientImage
                    src={item.photo.url}
                    alt={item.photo.text}
                    fallbackTitle={item.common}
                    loading="eager"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                    style={{ objectPosition: item.photo.pos || 'center' }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-[#090C10]/95 via-[#090C10]/75 to-transparent"
                  />
                  <div className="absolute bottom-0 left-0 w-full p-3.5 sm:p-4 text-white">
                    <p className="text-[11px] font-semibold tracking-wide text-[#2DD4BF] mb-1 truncate">
                      {item.binomial}
                    </p>
                    <h3 className="text-sm sm:text-lg font-bold tracking-tight leading-snug line-clamp-2 text-white">
                      {item.common}
                    </h3>
                    <p className="text-[11px] mt-1.5 font-mono-tabular text-[#CBD5E1] truncate">
                      {item.photo.by}
                    </p>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  },
);

CircularGallery.displayName = 'CircularGallery';

export { CircularGallery };
