import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense } from 'react';
import FridgeModel from './FridgeModel';
import CupboardModel from './CupboardModel';

function LoadingBox() {
  return (
    <mesh>
      <boxGeometry args={[0.5, 0.5, 0.5]} />
      <meshStandardMaterial color="#6C5CE7" transparent opacity={0.5} />
    </mesh>
  );
}

export default function Scene3D({ mode = 'fridge', level = 0, products = [] }) {
  const filtered = products.filter(p =>
    mode === 'fridge' ? p.category === 'fridge' : p.category === 'cupboard'
  );

  const ambientInt = level === 0 ? 0.5 : level === 1 ? 0.8 : 1.0;

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <Canvas
        camera={{ position: [0.8, 0.5, 7.5], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        {/* Strong ambient so nothing is pitch black */}
        <ambientLight intensity={ambientInt} />

        {/* Key light — front-top */}
        <directionalLight position={[2, 4, 6]} intensity={1.2} color="#ffffff" />

        {/* Fill light — front-left */}
        <directionalLight position={[-4, 1, 5]} intensity={0.7} color={mode === 'fridge' ? '#c8e0ff' : '#ffe8c0'} />

        {/* Back rim light */}
        <directionalLight position={[0, -2, -4]} intensity={0.3} color="#6C5CE7" />

        {/* Extra for premium */}
        {level === 2 && <pointLight position={[0, 3, 3]} intensity={0.8} color="#a29bfe" distance={8} />}

        <Suspense fallback={<LoadingBox />}>
          {mode === 'fridge'
            ? <FridgeModel level={level} products={filtered} />
            : <CupboardModel level={level} products={filtered} />
          }
        </Suspense>

        <OrbitControls
          enablePan={false}
          minPolarAngle={Math.PI / 5}
          maxPolarAngle={Math.PI * 0.75}
          minDistance={5}
          maxDistance={11}
          autoRotate={level === 2}
          autoRotateSpeed={0.5}
          enableDamping
          dampingFactor={0.1}
        />
      </Canvas>
    </div>
  );
}
