import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

export default function CupboardModel({ level = 0, products = [] }) {
  const dustRef = useRef();

  useFrame(({ clock }) => {
    if (dustRef.current) {
      dustRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.3) * 0.04;
    }
  });

  const woodColor  = level === 0 ? '#5c3d1e' : level === 1 ? '#8B6914' : '#3d1f08';
  const shelfColor = level === 0 ? '#6b4423' : level === 1 ? '#9B7941' : '#5e2e06';
  const panelColor = level === 0 ? '#3d2609' : level === 1 ? '#6d5010' : '#2d1404';
  const roughness  = level === 0 ? 0.95 : level === 1 ? 0.7 : 0.35;
  const metalness  = level === 2 ? 0.18 : 0;

  return (
    <group>
      {/* === BODY === */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[2.4, 3.8, 0.9]} />
        <meshStandardMaterial color={woodColor} roughness={roughness} metalness={metalness} />
      </mesh>

      {/* === BACK PANEL === */}
      <mesh position={[0, 0, -0.41]}>
        <planeGeometry args={[2.2, 3.6]} />
        <meshStandardMaterial color={panelColor} roughness={0.9} />
      </mesh>

      {/* === LEFT DOOR === */}
      <mesh position={[-0.56, 0, 0.48]} castShadow>
        <boxGeometry args={[1.08, 3.4, 0.07]} />
        <meshStandardMaterial color={woodColor} roughness={roughness} metalness={metalness} />
      </mesh>

      {/* === RIGHT DOOR === */}
      <mesh position={[0.56, 0, 0.48]} castShadow>
        <boxGeometry args={[1.08, 3.4, 0.07]} />
        <meshStandardMaterial color={woodColor} roughness={roughness} metalness={metalness} />
      </mesh>

      {/* === DOOR LINE === */}
      <mesh position={[0, 0, 0.53]}>
        <boxGeometry args={[0.025, 3.42, 0.02]} />
        <meshStandardMaterial color={level === 2 ? '#d4af37' : '#333'} metalness={level === 2 ? 0.9 : 0.1} roughness={0.2} />
      </mesh>

      {/* === KNOBS === */}
      {[[-0.1, 0], [0.1, 0]].map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0.57]} castShadow>
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshStandardMaterial color={level === 2 ? '#d4af37' : '#7a7a7a'} roughness={0.2} metalness={0.85} />
        </mesh>
      ))}

      {/* === SHELVES === */}
      {[-1.05, 0, 1.05].map((y, i) => (
        <mesh key={i} position={[0, y, 0.05]}>
          <boxGeometry args={[2.16, 0.055, 0.78]} />
          <meshStandardMaterial color={shelfColor} roughness={roughness + 0.05} />
        </mesh>
      ))}

      {/* === GOLDEN TRIM (full state) === */}
      {level === 2 && (
        <>
          {[1.93, -1.93].map((y, i) => (
            <mesh key={i} position={[0, y, 0.47]}>
              <boxGeometry args={[2.42, 0.04, 0.06]} />
              <meshStandardMaterial color="#d4af37" roughness={0.1} metalness={0.9} emissive="#d4af37" emissiveIntensity={0.4} />
            </mesh>
          ))}
        </>
      )}

      {/* === DUST PARTICLES (empty) === */}
      {level === 0 && (
        <group ref={dustRef}>
          {[...Array(6)].map((_, i) => (
            <mesh key={i} position={[-0.9 + i * 0.36, -1.6, 0.15]}>
              <sphereGeometry args={[0.018, 6, 6]} />
              <meshStandardMaterial color="#999" transparent opacity={0.3} />
            </mesh>
          ))}
        </group>
      )}

      {/* === PRODUCTS ON SHELVES === */}
      {products.slice(0, 9).map((p, i) => (
        <ProductOnShelf key={p.id} product={p} index={i} />
      ))}

      {/* === INTERIOR AMBIENT === */}
      <pointLight position={[0, 0, -0.1]} color={level === 0 ? '#7a5500' : '#ffe0a0'} intensity={level === 0 ? 0.2 : 0.6} distance={3} />
    </group>
  );
}

function ProductOnShelf({ product, index }) {
  const col = product.added_by_color || '#00B894';
  const shelf = Math.floor(index / 3);
  const slot = index % 3;
  const yPos = [-0.82, 0.23, 1.28][shelf] ?? -0.82;

  return (
    <mesh position={[-0.58 + slot * 0.58, yPos + 0.22, 0.06]} castShadow>
      <cylinderGeometry args={[0.1, 0.1, 0.38, 12]} />
      <meshStandardMaterial color={col} roughness={0.5} />
    </mesh>
  );
}
