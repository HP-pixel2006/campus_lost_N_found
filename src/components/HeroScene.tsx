import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Icosahedron, Line, Edges } from '@react-three/drei';
import * as THREE from 'three';

function GlowSphere() {
  const mesh = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (mesh.current) {
      mesh.current.rotation.y += 0.0015;
      mesh.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.1;
    }
  });
  return (
    <Icosahedron args={[1.6, 1]} ref={mesh}>
      <meshBasicMaterial wireframe color="#6366F1" transparent opacity={0.35} />
    </Icosahedron>
  );
}

/** Simple stylized shapes standing in for campus essentials, orbiting the core. */
function Satellite({
  radius, speed, offset, color, scale, shape,
}: {
  radius: number; speed: number; offset: number; color: string; scale: number;
  shape: 'box' | 'cylinder' | 'card' | 'ring';
}) {
  const group = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime * speed + offset;
    group.current.position.set(Math.cos(t) * radius, Math.sin(t * 0.8) * 0.5, Math.sin(t) * radius);
    group.current.rotation.y += 0.005;
  });

  return (
    <group ref={group}>
      <Float speed={2.5} rotationIntensity={0.6} floatIntensity={0.8}>
        <mesh
          scale={hovered ? scale * 1.2 : scale}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          {shape === 'box' && <boxGeometry args={[0.5, 0.6, 0.25]} />}
          {shape === 'cylinder' && <cylinderGeometry args={[0.14, 0.14, 0.5, 24]} />}
          {shape === 'card' && <boxGeometry args={[0.55, 0.35, 0.04]} />}
          {shape === 'ring' && <torusGeometry args={[0.2, 0.06, 16, 40]} />}
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={hovered ? 1.4 : 0.5}
            roughness={0.35}
            metalness={0.4}
          />
          <Edges scale={1.05} threshold={15}>
            <lineBasicMaterial color="#0B0F19" transparent opacity={0.35} />
          </Edges>
        </mesh>
      </Float>
    </group>
  );
}

function OrbitLines() {
  const lines = useMemo(
    () =>
      [2.6, 3.3, 4.0].map((r) => {
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= 64; i++) {
          const t = (i / 64) * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.cos(t) * r, 0, Math.sin(t) * r));
        }
        return pts;
      }),
    [],
  );
  return (
    <>
      {lines.map((pts, i) => (
        <Line key={i} points={pts} color="#6366F1" transparent opacity={0.12} lineWidth={1} />
      ))}
    </>
  );
}

function MouseParallax({ children }: { children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!group.current) return;
    const { x, y } = state.pointer;
    group.current.rotation.y += (x * 0.25 - group.current.rotation.y) * 0.04;
    group.current.rotation.x += (-y * 0.15 - group.current.rotation.x) * 0.04;
  });
  return <group ref={group}>{children}</group>;
}

export default function HeroScene() {
  return (
    <Canvas
      camera={{ position: [0, 2.4, 6.4], fov: 50 }}
      dpr={[1, 1.8]}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'transparent' }}
    >
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 5, 5]} intensity={40} color="#6366F1" />
      <pointLight position={[-5, -3, 2]} intensity={25} color="#10B981" />
      <MouseParallax>
        <GlowSphere />
        <Satellite radius={2.7} speed={0.55} offset={0} color="#6366F1" scale={1} shape="box" />
        <Satellite radius={3.3} speed={-0.4} offset={2.1} color="#F59E0B" scale={1} shape="ring" />
        <Satellite radius={2.9} speed={0.32} offset={4.2} color="#10B981" scale={1} shape="card" />
        <Satellite radius={3.6} speed={0.45} offset={1.2} color="#818CF8" scale={0.9} shape="cylinder" />
        <OrbitLines />
      </MouseParallax>
      <fog attach="fog" args={['#0B0F19', 8, 16]} />
    </Canvas>
  );
}
