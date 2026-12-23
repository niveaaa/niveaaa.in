import React, { Component, useEffect, useState } from 'react';
import { ShaderGradient, ShaderGradientCanvas } from '@shadergradient/react';

interface ShaderBackdropProps {
  theme: 'darkroom' | 'paper';
  variant?: 'hero' | 'footer';
  className?: string;
}

class WebGLBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl')
    );
  } catch {
    return false;
  }
}

/**
 * Classy, restrained fluid gradient backdrop powered by ruucm/shadergradient.
 * Tuned directly to the inspo palette: Obsidian, Oxblood Crimson, Vintage Cobalt
 * and Periwinkle Glow (or soft warm ivory washes in Archival Paper mode).
 */
export const ShaderBackdrop: React.FC<ShaderBackdropProps> = ({
  theme,
  variant = 'hero',
  className = '',
}) => {
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    setWebglReady(canUseWebGL());
  }, []);

  const isDark = theme === 'darkroom';

  const fallback = (
    <div
      className={`shader-fallback shader-fallback--${variant} ${
        isDark ? 'is-dark' : 'is-paper'
      } ${className}`}
      aria-hidden="true"
    />
  );

  if (!webglReady) return fallback;

  const colors = isDark
    ? variant === 'hero'
      ? { color1: '#2B51C2', color2: '#6B1319', color3: '#0C0B0C' }
      : { color1: '#6D1116', color2: '#1C3688', color3: '#0C0B0C' }
    : variant === 'hero'
      ? { color1: '#9EB3EC', color2: '#C9B3AE', color3: '#EDE8DF' }
      : { color1: '#D6B8B3', color2: '#A6B7E5', color3: '#E7E1D6' };

  return (
    <div className={`shader-backdrop shader-backdrop--${variant} ${className}`} aria-hidden="true">
      <WebGLBoundary fallback={fallback}>
        <ShaderGradientCanvas
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
          }}
          pixelDensity={1}
          fov={42}
          pointerEvents="none"
          lazyLoad={false}
          powerPreference="low-power"
        >
          <ShaderGradient
            control="props"
            type="waterPlane"
            animate="on"
            uSpeed={variant === 'hero' ? 0.16 : 0.12}
            uStrength={variant === 'hero' ? 2.1 : 1.7}
            uDensity={1.35}
            uFrequency={4.2}
            uAmplitude={1.1}
            positionX={0}
            positionY={0}
            positionZ={0}
            rotationX={variant === 'hero' ? 50 : 42}
            rotationY={0}
            rotationZ={variant === 'hero' ? -18 : 14}
            color1={colors.color1}
            color2={colors.color2}
            color3={colors.color3}
            reflection={0.28}
            cAzimuthAngle={180}
            cPolarAngle={82}
            cDistance={3.2}
            cameraZoom={variant === 'hero' ? 1.1 : 1.25}
            lightType="3d"
            brightness={isDark ? 0.95 : 1.25}
            envPreset="dawn"
            grain="on"
            grainBlending={isDark ? 0.14 : 0.08}
            enableTransition={true}
            wireframe={false}
          />
        </ShaderGradientCanvas>
      </WebGLBoundary>
      <div className="shader-backdrop__scrim" />
    </div>
  );
};
