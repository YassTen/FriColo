import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function FridgeModel({ level = 0, products = [] }) {
  const lightRef = useRef();
  const flickerTime = useRef(0);

  useFrame((_, delta) => {
    if (level === 0 && lightRef.current) {
      flickerTime.current += delta * 4;
      const flicker = Math.sin(flickerTime.current * 9) > 0.2 ? 0.8 : 0.15;
      lightRef.current.intensity = flicker;
    } else if (lightRef.current) {
      lightRef.current.intensity = level === 2 ? 2.5 : 1.2;
    }
  });

  const bodyColor = level === 0 ? '#5a4a3a' : level === 1 ? '#b2c2d5' : '#dfe6e9';
  const doorColor = level === 0 ? '#4a3826' : level === 1 ? '#a8b8c8' : '#ecf0f1';
  const roughness = level === 2 ? 0.08 : level === 1 ? 0.65 : 0.85;
  const metalness = level === 2 ? 0.75 : 0.05;

  return (
    <group>
      {/* === BODY === */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 3.8, 1.2]} />
        <meshStandardMaterial color={bodyColor} roughness={roughness} metalness={metalness} />
      </mesh>

      {/* === LOWER DOOR === */}
      <mesh position={[0, -0.65, 0.62]} castShadow>
        <boxGeometry args={[2.0, 2.3, 0.1]} />
        <meshStandardMaterial color={doorColor} roughness={roughness} metalness={metalness} />
      </mesh>

      {/* === FREEZER DOOR === */}
      <mesh position={[0, 1.08, 0.62]} castShadow>
        <boxGeometry args={[2.0, 1.3, 0.1]} />
        <meshStandardMaterial color={doorColor} roughness={roughness} metalness={metalness} />
      </mesh>

      {/* === HANDLE (lower) === */}
      <mesh position={[0.8, -0.3, 0.72]} castShadow>
        <cylinderGeometry args={[0.035, 0.035, 0.55, 12]} />
        <meshStandardMaterial color={level === 2 ? '#c8c8c8' : '#666'} roughness={0.2} metalness={0.8} />
      </mesh>

      {/* === HANDLE (freezer) === */}
      <mesh position={[0.8, 1.2, 0.72]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 0.38, 12]} />
        <meshStandardMaterial color={level === 2 ? '#c8c8c8' : '#666'} roughness={0.2} metalness={0.8} />
      </mesh>

      {/* === DOOR SEPARATOR line === */}
      <mesh position={[0, 0.22, 0.68]}>
        <boxGeometry args={[2.02, 0.035, 0.02]} />
        <meshStandardMaterial color={level === 2 ? '#bbb' : '#555'} metalness={0.6} roughness={0.3} />
      </mesh>

      {/* === PREMIUM GLOW STRIP (full only) === */}
      {level === 2 && (
        <mesh position={[0, -1.75, 0.67]}>
          <boxGeometry args={[1.6, 0.05, 0.02]} />
          <meshStandardMaterial color="#6C5CE7" emissive="#6C5CE7" emissiveIntensity={2.5} />
        </mesh>
      )}

      {/* === RUST PATCHES (empty only) === */}
      {level === 0 && [
        [-0.55, 0.7, 0.68, 0.18, 0.09],
        [0.3, -0.6, 0.68, 0.11, 0.07],
        [-0.2, 1.3, 0.67, 0.09, 0.05],
      ].map(([x, y, z, w, h], i) => (
        <mesh key={i} position={[x, y, z]}>
          <planeGeometry args={[w, h]} />
          <meshStandardMaterial color="#7B3F00" transparent opacity={0.65} />
        </mesh>
      ))}

      {/* === INTERIOR LIGHT === */}
      <pointLight
        ref={lightRef}
        position={[0, 0.6, 0.2]}
        color={level === 0 ? '#ff7a00' : level === 2 ? '#e8f4ff' : '#f0f8e8'}
        intensity={1.2}
        distance={3.5}
      />

      {/* === PRODUCTS INSIDE === */}
      {products.slice(0, 8).map((p, i) => (
        <ProductInFridge key={p.id} product={p} index={i} />
      ))}
    </group>
  );
}

function ProductInFridge({ product, index }) {
  const meshRef = useRef();
  const col = product.added_by_color || '#6C5CE7';
  const row = Math.floor(index / 4);
  const col_ = index % 4;
  const baseY = -0.55 + row * 0.48;

  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.position.y = baseY + Math.sin(clock.elapsedTime * 0.8 + index * 1.2) * 0.012;
    }
  });

  return (
    <mesh ref={meshRef} position={[-0.72 + col_ * 0.48, baseY, 0.12]} castShadow>
      <boxGeometry args={[0.3, 0.36, 0.22]} />
      <meshStandardMaterial color={col} roughness={0.45} metalness={0.1} />
    </mesh>
  );
}
