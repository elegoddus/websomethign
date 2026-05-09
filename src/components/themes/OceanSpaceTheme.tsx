"use client";
import { useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Float, Stars, Sparkles, Text3D, Center, RoundedBox, Text } from "@react-three/drei";
import { useSpring, animated } from "@react-spring/three";
import { useDrag } from "@use-gesture/react";
import { ThreeEvent } from "@react-three/fiber";
import { useI18n } from "@/i18n/I18nProvider";
import { usePerformance } from "@/context/PerformanceProvider";
import { Cloud } from "@react-three/drei";

// Global ref for moss to avoid React state re-renders
const MAX_MOSS = 300;
type MossData = {
  pos: THREE.Vector3;
  normal: THREE.Vector3;
  type: number; // 0=Cone(Grass), 1=Octahedron(Diamond), 2=Sphere
  time: number;
};

// We lift this into a ref-holder component or just define it.
// Since it's a client component, we can use a module variable for simplicity in this demo,
// but let's use a class or object to hold the ref.
export const mossState = {
  data: Array.from({ length: MAX_MOSS }, () => ({
    pos: new THREE.Vector3(0, 0, 100),
    normal: new THREE.Vector3(0, 0, 1),
    type: 0,
    time: -10,
  })) as MossData[],
  currentIndex: 0,
  spawnPatch: (point: THREE.Vector3, normal: THREE.Vector3) => {
    // Spawn 3-5 moss instances around the point
    const count = 3 + Math.floor(Math.random() * 3);
    const now = performance.now() / 1000;
    
    // Create tangent vectors to spread along the surface
    const tangent1 = new THREE.Vector3(1, 0, 0).cross(normal).normalize();
    if (tangent1.lengthSq() < 0.1) tangent1.set(0, 1, 0).cross(normal).normalize();
    const tangent2 = new THREE.Vector3().crossVectors(normal, tangent1).normalize();

    for (let i = 0; i < count; i++) {
      // Small random spread (radius ~ 0.5)
      const spreadR = Math.random() * 0.4;
      const spreadAngle = Math.random() * Math.PI * 2;
      const offset = new THREE.Vector3()
        .addScaledVector(tangent1, Math.cos(spreadAngle) * spreadR)
        .addScaledVector(tangent2, Math.sin(spreadAngle) * spreadR);
        
      const finalPos = point.clone().add(offset);
      
      const type = Math.floor(Math.random() * 3);
      
      mossState.data[mossState.currentIndex] = {
        pos: finalPos,
        normal: normal.clone(),
        type,
        time: now,
      };
      mossState.currentIndex = (mossState.currentIndex + 1) % MAX_MOSS;
    }
  }
};

const _color = new THREE.Color();
const _dummy = new THREE.Object3D();

function SurfaceMoss() {
  const meshRefs = [
    useRef<THREE.InstancedMesh>(null),
    useRef<THREE.InstancedMesh>(null),
    useRef<THREE.InstancedMesh>(null),
  ];

  useFrame((state) => {
    const now = state.clock.elapsedTime;
    
    // Reset instance counts
    let counts = [0, 0, 0];
    
    mossState.data.forEach((moss) => {
      const age = now - moss.time;
      if (age > 5 || age < 0) return; // Dead or unborn
      
      const type = moss.type;
      const idx = counts[type];
      counts[type]++;
      
      // Scale lifecycle: grow 0.5s, stay 3.5s, shrink 1s
      let scale = 0.001;
      if (age < 0.5) scale = (age / 0.5);
      else if (age < 4) scale = 1;
      else scale = 1 - ((age - 4) / 1);
      
      scale *= 0.15; // Base size
      
      // Color lifecycle: White(0s) -> Neon Green(0.5s) -> Green(2s) -> Orange(4s)
      if (age < 0.5) _color.lerpColors(new THREE.Color("#ffffff"), new THREE.Color("#39ff14"), age / 0.5);
      else if (age < 2) _color.lerpColors(new THREE.Color("#39ff14"), new THREE.Color("#22c55e"), (age - 0.5) / 1.5);
      else if (age < 4) _color.lerpColors(new THREE.Color("#22c55e"), new THREE.Color("#f97316"), (age - 2) / 2);
      else _color.copy(new THREE.Color("#f97316")); // withered

      _dummy.position.copy(moss.pos);
      // Align with normal
      _dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), moss.normal);
      _dummy.scale.setScalar(Math.max(0.001, scale));
      
      _dummy.updateMatrix();
      
      const mesh = meshRefs[type].current;
      if (mesh) {
        mesh.setMatrixAt(idx, _dummy.matrix);
        mesh.setColorAt(idx, _color);
      }
    });

    // Update the buffers
    meshRefs.forEach((ref, t) => {
      if (ref.current) {
        ref.current.count = counts[t];
        ref.current.instanceMatrix.needsUpdate = true;
        if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
      }
    });
  });

  return (
    <group>
      <instancedMesh ref={meshRefs[0]} args={[undefined, undefined, MAX_MOSS]}>
        <coneGeometry args={[0.5, 2, 4]} />
        <meshStandardMaterial roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={meshRefs[1]} args={[undefined, undefined, MAX_MOSS]}>
        <octahedronGeometry args={[0.8, 0]} />
        <meshStandardMaterial roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={meshRefs[2]} args={[undefined, undefined, MAX_MOSS]}>
        <sphereGeometry args={[0.6, 8, 8]} />
        <meshStandardMaterial roughness={0.8} />
      </instancedMesh>
    </group>
  );
}

function FishSwarm({ count = 50 }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = new THREE.Object3D();
  
  const [fishes] = useState(() => {
    return Array.from({ length: count }, () => ({
      position: new THREE.Vector3(
        Math.random() * 40 - 20,
        Math.random() * 20 - 10,
        Math.random() * 40 - 20
      ),
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 0.1,
        (Math.random() - 0.5) * 0.1,
        (Math.random() - 0.5) * 0.1
      ),
      speed: 0.05 + Math.random() * 0.05,
      group: Math.floor(Math.random() * 3), // 3 schools of fish
    }));
  });

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;

    // 3 Leader targets moving around
    const targets = [
      new THREE.Vector3(Math.sin(t * 0.5) * 15, Math.cos(t * 0.3) * 5, Math.sin(t * 0.2) * 10),
      new THREE.Vector3(Math.cos(t * 0.4) * 10, Math.sin(t * 0.6) * 8, Math.cos(t * 0.7) * 15),
      new THREE.Vector3(Math.sin(t * 0.3) * -12, Math.cos(t * 0.2) * -6, Math.sin(t * 0.5) * -10),
    ];

    fishes.forEach((fish, i) => {
      const target = targets[fish.group];
      
      // Steer towards target (Cohesion/Alignment approx)
      const direction = target.clone().sub(fish.position).normalize();
      fish.velocity.lerp(direction.multiplyScalar(fish.speed), 0.02);

      fish.position.add(fish.velocity);

      dummy.position.copy(fish.position);
      
      // Look at velocity
      const lookTarget = fish.position.clone().add(fish.velocity);
      dummy.lookAt(lookTarget);
      dummy.rotateX(Math.PI / 2);

      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <coneGeometry args={[0.15, 0.6, 4]} />
      <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={2} wireframe={false} />
    </instancedMesh>
  );
}

function NeuralWhale() {
  const group = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    
    group.current.position.x = Math.sin(t * 0.1) * 15;
    group.current.position.y = Math.cos(t * 0.15) * 5;
    group.current.position.z = -25 + Math.sin(t * 0.05) * 10;
    
    const dx = Math.cos(t * 0.1) * 1.5;
    const dz = Math.cos(t * 0.05) * 0.5;
    group.current.rotation.y = Math.atan2(dx, dz) + Math.PI / 2;
    group.current.rotation.z = Math.sin(t * 0.2) * 0.1;
  });

  // Hologram silhouette look
  const material = <meshStandardMaterial color="#8b5cf6" wireframe transparent opacity={0.1} emissive="#6d28d9" emissiveIntensity={0.5} />;

  return (
    <group ref={group}>
      <Float speed={0.5} rotationIntensity={0.1} floatIntensity={0.2}>
        <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[1.5, 6, 8, 16]} />
          {material}
        </mesh>
        
        <mesh position={[3.5, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[1.5, 3, 16]} />
          {material}
        </mesh>

        <mesh position={[-4, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[1, 3, 16]} />
          {material}
        </mesh>

        <mesh position={[-5.5, 0, 0.8]} rotation={[Math.PI/4, 0, 0]}>
          <coneGeometry args={[0.3, 2, 4]} />
          {material}
        </mesh>
        <mesh position={[-5.5, 0, -0.8]} rotation={[-Math.PI/4, 0, 0]}>
          <coneGeometry args={[0.3, 2, 4]} />
          {material}
        </mesh>

        <mesh position={[1, -1, 1.5]} rotation={[Math.PI/2, Math.PI/4, 0]}>
          <coneGeometry args={[0.3, 2, 4]} />
          {material}
        </mesh>
        <mesh position={[1, -1, -1.5]} rotation={[-Math.PI/2, -Math.PI/4, 0]}>
          <coneGeometry args={[0.3, 2, 4]} />
          {material}
        </mesh>

        <mesh position={[-1, 1.5, 0]} rotation={[0, 0, -Math.PI/4]}>
          <coneGeometry args={[0.3, 1.5, 4]} />
          {material}
        </mesh>

        <Sparkles count={30} scale={10} size={2} speed={0.1} opacity={0.3} color="#c084fc" />
      </Float>
    </group>
  );
}

function GeometricLightning() {
  const lightRef = useRef<THREE.PointLight>(null);
  const [points, setPoints] = useState<THREE.Vector3[]>([]);
  const [visible, setVisible] = useState(false);
  
  useFrame((state) => {
    const flash = Math.random() > 0.98 ? Math.random() * 5 : 0;
    if (lightRef.current) lightRef.current.intensity = flash;
    
    if (flash > 2) {
      setVisible(true);
      // Generate jagged line
      const start = new THREE.Vector3(
        (Math.random() - 0.5) * 40,
        15,
        -15 - Math.random() * 20
      );
      const newPoints = [start];
      let current = start.clone();
      for (let i = 0; i < 5; i++) {
        current = current.clone().add(new THREE.Vector3(
          (Math.random() - 0.5) * 5,
          -Math.random() * 5 - 2,
          (Math.random() - 0.5) * 2
        ));
        newPoints.push(current);
      }
      setPoints(newPoints);
      if (lightRef.current) lightRef.current.position.copy(start);
    } else {
      if (Math.random() > 0.8) setVisible(false);
    }
  });

  return (
    <group>
      <pointLight ref={lightRef} color="#e0f2fe" distance={60} decay={2} />
      {visible && points.length > 0 && (
        <Line points={points} color="#ffffff" lineWidth={2} transparent opacity={0.8} />
      )}
    </group>
  );
}

import { Trail, Line } from "@react-three/drei";

function TrailingFish({ startPos, color }: { startPos: THREE.Vector3, color: string }) {
  const ref = useRef<THREE.Group>(null);
  const vel = useRef(new THREE.Vector3(
    (Math.random() - 0.5) * 0.1,
    (Math.random() - 0.5) * 0.1,
    (Math.random() - 0.5) * 0.1
  ));
  const speed = 0.1 + Math.random() * 0.1;

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    
    // Wander
    vel.current.add(new THREE.Vector3(
      (Math.random() - 0.5) * 0.02,
      (Math.random() - 0.5) * 0.02,
      (Math.random() - 0.5) * 0.02
    ));
    vel.current.normalize().multiplyScalar(speed);
    
    ref.current.position.add(vel.current);

    // Bounds
    if (ref.current.position.lengthSq() > 400) {
      ref.current.position.lerp(new THREE.Vector3(0,0,0), 0.05);
    }

    const lookTarget = ref.current.position.clone().add(vel.current);
    ref.current.lookAt(lookTarget);
    ref.current.rotateX(Math.PI / 2);
  });

  return (
    <group ref={ref} position={startPos}>
      <Trail width={0.5} length={8} color={color} attenuation={(t) => t * t}>
        <mesh>
          <coneGeometry args={[0.2, 0.8, 4]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} />
        </mesh>
      </Trail>
    </group>
  );
}

function TrailingFishes({ count = 10 }) {
  const colors = ["#ec4899", "#3b82f6", "#eab308", "#22c55e", "#a855f7"];
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <TrailingFish 
          key={i} 
          startPos={new THREE.Vector3((Math.random()-0.5)*20, (Math.random()-0.5)*10, (Math.random()-0.5)*20)}
          color={colors[i % colors.length]}
        />
      ))}
    </>
  );
}// GlassTextBlock removed
// DraggableText removed

export function OceanSpaceTheme() {
  const { level } = usePerformance();
  const fishCount = level === "high" ? 50 : 20; // Reduced fish count
  const showEffects = level === "high";

  return (
    <group>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      
      {/* Background Space / Ocean elements */}
      <Stars radius={50} depth={50} count={showEffects ? 5000 : 1000} factor={4} saturation={0} fade speed={1} />
      <Sparkles count={showEffects ? 200 : 50} scale={15} size={2} speed={0.4} opacity={0.5} color="#ec4899" />
      
      {showEffects && (
        <>
          <Cloud position={[0, 0, -20]} speed={0.2} opacity={0.5} color="#6366f1" scale={1.5} />
          <Cloud position={[10, 5, -15]} speed={0.2} opacity={0.3} color="#ec4899" />
          <Cloud position={[-15, -5, -25]} speed={0.1} opacity={0.4} color="#8b5cf6" scale={2} />
          <Cloud position={[5, -10, -10]} speed={0.3} opacity={0.2} color="#06b6d4" scale={0.8} />
        </>
      )}

      {/* Geometric Lightning */}
      {showEffects && <GeometricLightning />}
      
      {/* Fish Swarm */}
      <FishSwarm count={fishCount} />
      
      {/* Surface Moss Growth */}
      {/* <SurfaceMoss /> */}
      
      <Float speed={1.5} rotationIntensity={0.5} floatIntensity={1}>
        <mesh position={[0, 0, -8]}>
          <torusKnotGeometry args={[4, 1, 100, 16]} />
          <meshStandardMaterial 
            color="#3b82f6" 
            wireframe 
            transparent 
            opacity={0.15}
          />
        </mesh>
      </Float>
    </group>
  );
}
