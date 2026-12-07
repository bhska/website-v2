'use client';

import type React from 'react';
import { useRef } from 'react';

interface SpotlightCardProps extends React.PropsWithChildren {
  className?: string;
  spotlightColor?: `rgba(${number}, ${number}, ${number}, ${number})`;
}

const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  spotlightColor = 'rgba(255, 255, 255, 0.25)',
}) => {
  const divRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const isFocusedRef = useRef(false);

  // Write straight to the overlay's style: no React re-render per mouse move.
  const setSpotlight = (x: number, y: number) => {
    if (!overlayRef.current) return;
    overlayRef.current.style.background = `radial-gradient(circle at ${x}px ${y}px, ${spotlightColor}, transparent 80%)`;
  };

  const setOpacity = (value: number) => {
    if (!overlayRef.current) return;
    overlayRef.current.style.opacity = String(value);
  };

  const handleMouseMove: React.MouseEventHandler<HTMLDivElement> = (e) => {
    if (!divRef.current || isFocusedRef.current) return;

    const rect = divRef.current.getBoundingClientRect();
    setSpotlight(e.clientX - rect.left, e.clientY - rect.top);
  };

  const handleFocus = () => {
    isFocusedRef.current = true;
    setOpacity(0.6);
  };

  const handleBlur = () => {
    isFocusedRef.current = false;
    setOpacity(0);
  };

  return (
    <div
      ref={divRef}
      onMouseMove={handleMouseMove}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onMouseEnter={() => setOpacity(0.6)}
      onMouseLeave={() => setOpacity(0)}
      className={`relative overflow-hidden p-4 ${className}`}
    >
      <div
        ref={overlayRef}
        className="pointer-events-none absolute inset-0 z-[100] opacity-0 transition-opacity duration-200 ease-out"
        style={{ background: `radial-gradient(circle at 0px 0px, ${spotlightColor}, transparent 80%)` }}
      />
      {children}
    </div>
  );
};

export default SpotlightCard;
