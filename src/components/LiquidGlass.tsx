import React, { useCallback, useId, useRef } from 'react';

interface LiquidGlassProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'pill' | 'panel' | 'control' | 'modal';
  refraction?: number;
  className?: string;
}

/**
 * Optical liquid-glass surface inspired by dashersw/liquid-glass-js.
 * Renders an inline SVG displacement filter plus specular rim lighting
 * and subtle pointer-reactive sheen.
 */
export const LiquidGlass: React.FC<LiquidGlassProps> = ({
  children,
  variant = 'panel',
  refraction = 14,
  className = '',
  style,
  onMouseMove,
  onMouseLeave,
  ...rest
}) => {
  const rawId = useId();
  const filterId = `lg-refract-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const el = containerRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        el.style.setProperty('--lg-x', `${x.toFixed(1)}%`);
        el.style.setProperty('--lg-y', `${y.toFixed(1)}%`);
      }
      onMouseMove?.(e);
    },
    [onMouseMove]
  );

  const handleLeave = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const el = containerRef.current;
      if (el) {
        el.style.setProperty('--lg-x', '50%');
        el.style.setProperty('--lg-y', '20%');
      }
      onMouseLeave?.(e);
    },
    [onMouseLeave]
  );

  return (
    <div
      ref={containerRef}
      className={`liquid-glass liquid-glass--${variant} ${className}`}
      style={style}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      {...rest}
    >
      <svg className="liquid-glass__filter-defs" aria-hidden="true">
        <defs>
          <filter
            id={filterId}
            x="-12%"
            y="-12%"
            width="124%"
            height="124%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.012 0.018"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feGaussianBlur in="noise" stdDeviation="2.5" result="smoothNoise" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="smoothNoise"
              scale={refraction}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>
      <span
        className="liquid-glass__refraction"
        style={{ filter: `url(#${filterId})` }}
        aria-hidden="true"
      />
      <span className="liquid-glass__specular" aria-hidden="true" />
      <div className="liquid-glass__content">{children}</div>
    </div>
  );
};
