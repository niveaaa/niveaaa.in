import React from 'react';

export const StarGlint: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 18,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 1C12.7 7.6 16.4 11.3 23 12C16.4 12.7 12.7 16.4 12 23C11.3 16.4 7.6 12.7 1 12C7.6 11.3 11.3 7.6 12 1Z" />
  </svg>
);

export const SharpStar: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 24,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M32 3L39.6 24.4L62 24.6L43.8 38L50.8 59.8L32 46.6L13.2 59.8L20.2 38L2 24.6L24.4 24.4L32 3Z" />
  </svg>
);

export const BarcodeMark: React.FC<{ className?: string; height?: number }> = ({
  className = '',
  height = 36,
}) => {
  const bars = [
    2, 1, 3, 1, 1, 2, 1, 4, 1, 2, 1, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 4, 1, 1, 2,
  ];
  let x = 0;
  return (
    <svg
      height={height}
      viewBox="0 0 92 36"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      {bars.map((w, i) => {
        const currentX = x;
        x += w + (i % 2 === 0 ? 1.4 : 2.1);
        return <rect key={i} x={currentX} y="0" width={w} height="36" />;
      })}
    </svg>
  );
};

export const PlayIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 16,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M7 4.8L19.5 12L7 19.2V4.8Z" />
  </svg>
);

export const PauseIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 16,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <rect x="6" y="4.5" width="4.2" height="15" rx="0.8" />
    <rect x="13.8" y="4.5" width="4.2" height="15" rx="0.8" />
  </svg>
);

export const ArrowUpRight: React.FC<{ size?: number; className?: string }> = ({
  size = 15,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="square"
    className={className}
    aria-hidden="true"
  >
    <path d="M7 17L17 7M9 7H17V15" />
  </svg>
);

export const CloseIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 16,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    className={className}
    aria-hidden="true"
  >
    <path d="M6 6L18 18M18 6L6 18" />
  </svg>
);

export const ChevronIcon: React.FC<{
  direction?: 'left' | 'right';
  size?: number;
}> = ({ direction = 'right', size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    aria-hidden="true"
  >
    {direction === 'left' ? (
      <path d="M15 5L8 12L15 19" />
    ) : (
      <path d="M9 5L16 12L9 19" />
    )}
  </svg>
);

export const SlidersIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 14,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    className={className}
    aria-hidden="true"
  >
    <path d="M4 7H20M4 17H20" />
    <circle cx="9" cy="7" r="2.2" fill="currentColor" />
    <circle cx="15" cy="17" r="2.2" fill="currentColor" />
  </svg>
);

export const CopyIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 14,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    className={className}
    aria-hidden="true"
  >
    <rect x="8" y="8" width="11" height="11" />
    <path d="M5 15V5H15" />
  </svg>
);
