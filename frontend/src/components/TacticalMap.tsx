import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float } from '@react-three/drei';
import * as THREE from 'three';
import type { Shipment } from '@/data/mockShipments';

function CyberGrid() {
  const gridRef = useRef<THREE.GridHelper>(null);

  useFrame(({ clock }) => {
    if (gridRef.current) {
      gridRef.current.position.z = (clock.getElapsedTime() * 0.5) % 1;
    }
  });

  return (
    <gridHelper
      ref={gridRef}
      args={[100, 60, new THREE.Color('#22d3ee'), new THREE.Color(0x0e3a4a)]}
      position={[0, -0.5, 0]}
    />
  );
}

function ShipmentNode({ shipment, onClick }: { shipment: Shipment; onClick: (s: Shipment) => void }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const isHighRisk = shipment.risk_score > 0.7;
  const color = isHighRisk ? '#ef4444' : '#22d3ee';

  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.position.y = 0.5 + Math.sin(clock.getElapsedTime() * 2 + shipment.position[0]) * 0.15;
      if (isHighRisk) {
        const scale = 1 + Math.sin(clock.getElapsedTime() * 4) * 0.15;
        meshRef.current.scale.setScalar(scale);
      }
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.3}>
      <group position={shipment.position}>
        <mesh
          ref={meshRef}
          onClick={(e) => { e.stopPropagation(); onClick(shipment); }}
        >
          <octahedronGeometry args={[0.5, 0]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={isHighRisk ? 1.5 : 0.6}
            transparent
            opacity={0.9}
          />
        </mesh>
        {/* Route line */}
        <line>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={2}
              array={new Float32Array([0, 0, 0, ...shipment.targetPosition.map((t, i) => t - shipment.position[i])])}
              itemSize={3}
            />
          </bufferGeometry>
          <lineBasicMaterial color={color} transparent opacity={0.2} />
        </line>
      </group>
    </Float>
  );
}

function AmbientParticles() {
  const count = 200;
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 80;
      pos[i * 3 + 1] = Math.random() * 15;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 80;
    }
    return pos;
  }, []);

  const ref = useRef<THREE.Points>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.getElapsedTime() * 0.02;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color="#22d3ee" size={0.08} transparent opacity={0.4} sizeAttenuation />
    </points>
  );
}

interface TacticalMapProps {
  shipments: Shipment[];
  onShipmentClick: (shipment: Shipment) => void;
}

export default function TacticalMap({ shipments, onShipmentClick }: TacticalMapProps) {
  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        camera={{ position: [0, 25, 35], fov: 60 }}
        gl={{ antialias: true, alpha: false }}
        onCreated={({ gl }) => { gl.setClearColor('#020617'); }}
      >
        <ambientLight intensity={0.15} />
        <pointLight position={[0, 20, 0]} intensity={0.5} color="#22d3ee" />

        <CyberGrid />
        <AmbientParticles />

        {shipments.map((s) => (
          <ShipmentNode key={s.id} shipment={s} onClick={onShipmentClick} />
        ))}

        <OrbitControls
          enablePan
          enableZoom
          enableRotate
          maxPolarAngle={Math.PI / 2.2}
          minDistance={10}
          maxDistance={60}
          autoRotate
          autoRotateSpeed={0.3}
        />
      </Canvas>
    </div>
  );
}
