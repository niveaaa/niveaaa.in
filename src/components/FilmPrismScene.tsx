import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface FilmPrismSceneProps {
  theme: 'darkroom' | 'paper';
  scrollProgress: number;
  className?: string;
}

class SceneErrorBoundary extends Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function supportsWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

interface KineticRigProps {
  theme: 'darkroom' | 'paper';
  scrollRef: React.MutableRefObject<number>;
}

const KineticCinemaRig: React.FC<KineticRigProps> = ({ theme, scrollRef }) => {
  const groupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const starGroupRef = useRef<THREE.Group>(null);
  const frameOneRef = useRef<THREE.Mesh>(null);
  const frameTwoRef = useRef<THREE.Mesh>(null);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  const isDark = theme === 'darkroom';

  const starGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    const outer = 0.56;
    const inner = 0.14;
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (i * Math.PI) / 4;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelSize: 0.02,
      bevelThickness: 0.02,
      bevelSegments: 2,
    });
  }, []);

  useEffect(() => {
    return () => starGeometry.dispose();
  }, [starGeometry]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const sp = scrollRef.current;

    if (groupRef.current) {
      const targetRotY = pointer.current.x * 0.28 + sp * 0.9;
      const targetRotX = -pointer.current.y * 0.18 + sp * 0.35;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        dt * 3.2
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        dt * 3.2
      );
      groupRef.current.position.y = Math.sin(t * 0.55) * 0.12 - sp * 1.4;
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = t * 0.08 + sp * 1.2;
      outerRingRef.current.rotation.x = Math.PI * 0.18 + Math.sin(t * 0.35) * 0.08;
    }

    if (innerRingRef.current) {
      innerRingRef.current.rotation.z = -t * 0.14 - sp * 0.9;
      innerRingRef.current.rotation.y = Math.cos(t * 0.4) * 0.22;
    }

    if (starGroupRef.current) {
      starGroupRef.current.rotation.z = t * 0.22;
      starGroupRef.current.rotation.y = Math.sin(t * 0.65) * 0.45;
      starGroupRef.current.position.y = 1.15 + Math.cos(t * 0.9) * 0.1;
    }

    if (frameOneRef.current) {
      frameOneRef.current.position.y = -0.3 + Math.sin(t * 0.7) * 0.08;
      frameOneRef.current.rotation.z = -0.14 + Math.cos(t * 0.4) * 0.03;
    }
    if (frameTwoRef.current) {
      frameTwoRef.current.position.y = 0.65 + Math.cos(t * 0.62) * 0.09;
      frameTwoRef.current.rotation.z = 0.11 + Math.sin(t * 0.45) * 0.03;
    }
  });

  return (
    <>
      <ambientLight intensity={isDark ? 0.55 : 0.9} />
      <directionalLight position={[4, 5, 6]} intensity={isDark ? 1.8 : 1.4} color="#f8f2e8" />
      <pointLight position={[-4, -2, 3]} intensity={isDark ? 1.5 : 0.7} color="#9e1b1e" />
      <pointLight position={[3, 2, -2]} intensity={isDark ? 1.3 : 0.8} color="#7c9bff" />

      <group ref={groupRef} position={[0.2, 0.1, 0]}>
        {/* Outer anamorphic lens aperture ring */}
        <mesh ref={outerRingRef}>
          <torusGeometry args={[2.15, 0.035, 24, 128]} />
          <meshStandardMaterial
            color={isDark ? '#d9d3c9' : '#2a2625'}
            metalness={0.85}
            roughness={0.22}
            transparent
            opacity={isDark ? 0.52 : 0.28}
          />
        </mesh>

        {/* Inner crimson-cobalt dichroic film ring */}
        <mesh ref={innerRingRef}>
          <torusGeometry args={[1.62, 0.018, 16, 96]} />
          <meshStandardMaterial
            color="#9e1b1e"
            emissive="#6d0e11"
            emissiveIntensity={0.65}
            metalness={0.6}
            roughness={0.3}
            transparent
            opacity={isDark ? 0.78 : 0.5}
          />
        </mesh>

        {/* Floating optical glass cinema frame plates */}
        <mesh ref={frameOneRef} position={[-1.95, -0.3, -0.6]}>
          <boxGeometry args={[1.25, 0.72, 0.03]} />
          <meshPhysicalMaterial
            color={isDark ? '#8fa7ff' : '#3458c5'}
            roughness={0.14}
            metalness={0.15}
            transmission={0.55}
            thickness={0.4}
            transparent
            opacity={isDark ? 0.34 : 0.2}
          />
        </mesh>

        <mesh ref={frameTwoRef} position={[2.0, 0.65, -0.9]}>
          <boxGeometry args={[1.05, 0.64, 0.03]} />
          <meshPhysicalMaterial
            color="#9e1b1e"
            roughness={0.2}
            metalness={0.35}
            transparent
            opacity={isDark ? 0.32 : 0.18}
          />
        </mesh>

        {/* Signature 4-point star glint echoed from inspo */}
        <group ref={starGroupRef} position={[1.55, 1.15, 0.65]} scale={0.55}>
          <mesh geometry={starGeometry} position={[0, 0, -0.03]}>
            <meshStandardMaterial
              color={isDark ? '#f2ece1' : '#9e1b1e'}
              emissive={isDark ? '#9fb3ff' : '#9e1b1e'}
              emissiveIntensity={isDark ? 0.55 : 0.22}
              metalness={0.8}
              roughness={0.18}
            />
          </mesh>
        </group>
      </group>
    </>
  );
};

/**
 * Tactile 3D kinetic cinema rig built with pmndrs/react-three-fiber.
 * Gracefully degrades to null if WebGL is unavailable.
 */
export const FilmPrismScene: React.FC<FilmPrismSceneProps> = ({
  theme,
  scrollProgress,
  className = '',
}) => {
  const [ready, setReady] = useState(false);
  const scrollRef = useRef(scrollProgress);
  scrollRef.current = scrollProgress;

  useEffect(() => {
    setReady(supportsWebGL());
  }, []);

  if (!ready) return null;

  return (
    <div className={`prism-scene ${className}`} aria-hidden="true">
      <SceneErrorBoundary>
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 6.2], fov: 38 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
          style={{ pointerEvents: 'none' }}
        >
          <KineticCinemaRig theme={theme} scrollRef={scrollRef} />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
};
