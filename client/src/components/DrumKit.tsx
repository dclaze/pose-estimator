import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useInstruments } from "../lib/stores/useInstruments";
import * as THREE from "three";

export default function DrumKit() {
  const kickDrumRef = useRef<THREE.Mesh>(null);
  const snareRef = useRef<THREE.Mesh>(null);
  const cymbalRef = useRef<THREE.Mesh>(null);
  
  const { lastPlayed } = useInstruments();

  // Animate drums when played
  useFrame(() => {
    const now = Date.now();
    
    // Animate kick drum
    if (kickDrumRef.current && lastPlayed.drums?.kick && (now - lastPlayed.drums.kick < 200)) {
      const scale = 1 + Math.sin((now - lastPlayed.drums.kick) * 0.05) * 0.1;
      kickDrumRef.current.scale.setScalar(scale);
    } else if (kickDrumRef.current) {
      kickDrumRef.current.scale.setScalar(1);
    }

    // Animate snare drum
    if (snareRef.current && lastPlayed.drums?.snare && (now - lastPlayed.drums.snare < 200)) {
      const scale = 1 + Math.sin((now - lastPlayed.drums.snare) * 0.05) * 0.15;
      snareRef.current.scale.setScalar(scale);
    } else if (snareRef.current) {
      snareRef.current.scale.setScalar(1);
    }
  });

  return (
    <group position={[0, 0, 0]} scale={[0.5, 0.5, 0.5]}>
      {/* Kick Drum - positioned for top zone */}
      <mesh ref={kickDrumRef} position={[-2, 0, 0]}>
        <cylinderGeometry args={[0.6, 0.6, 0.4, 32]} />
        <meshStandardMaterial color="#8B4513" />
      </mesh>
      
      {/* Kick Drum Head */}
      <mesh position={[-2, 0.2, 0]}>
        <cylinderGeometry args={[0.55, 0.55, 0.03, 32]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>

      {/* Snare Drum - center */}
      <mesh ref={snareRef} position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.2, 32]} />
        <meshStandardMaterial color="#C0C0C0" />
      </mesh>
      
      {/* Snare Head */}
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.28, 0.28, 0.02, 32]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>

      {/* Hi-Hat Cymbals - right side */}
      <mesh ref={cymbalRef} position={[2, 0.5, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.02, 32]} />
        <meshStandardMaterial color="#FFD700" metalness={0.8} roughness={0.2} />
      </mesh>
      
      <mesh position={[2, 0.45, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.02, 32]} />
        <meshStandardMaterial color="#FFD700" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Hi-Hat Stand */}
      <mesh position={[2, 0, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.8, 8]} />
        <meshStandardMaterial color="#333333" />
      </mesh>
    </group>
  );
}
