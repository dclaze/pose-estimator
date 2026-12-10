import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useInstruments } from "../lib/stores/useInstruments";
import * as THREE from "three";

export default function Guitar() {
  const guitarRef = useRef<THREE.Group>(null);
  const stringsRefs = useRef<(THREE.Mesh | null)[]>([]);
  
  const { lastPlayed } = useInstruments();

  useFrame(() => {
    const now = Date.now();
    const strumTime = lastPlayed.guitar?.strum;
    
    // Animate guitar when strummed
    if (guitarRef.current && strumTime !== undefined && (now - strumTime < 500)) {
      const wobble = Math.sin((now - strumTime) * 0.02) * 0.1;
      guitarRef.current.rotation.z = wobble;
      
      // Animate strings
      stringsRefs.current.forEach((stringRef) => {
        if (stringRef) {
          stringRef.scale.x = 1 + Math.sin((now - strumTime) * 0.05) * 0.2;
        }
      });
    } else if (guitarRef.current) {
      guitarRef.current.rotation.z = 0;
      stringsRefs.current.forEach((stringRef) => {
        if (stringRef) {
          stringRef.scale.x = 1;
        }
      });
    }
  });

  return (
    <group ref={guitarRef} position={[0, 0, 0]} rotation={[0, 0, Math.PI / 6]} scale={[0.3, 0.3, 0.3]}>
      {/* Guitar Body */}
      <mesh position={[0, -1, 0]}>
        <cylinderGeometry args={[1.0, 1.0, 0.15, 32]} />
        <meshStandardMaterial color="#8B4513" />
      </mesh>

      {/* Guitar Neck */}
      <mesh position={[0, 1, 0]}>
        <boxGeometry args={[0.25, 3, 0.08]} />
        <meshStandardMaterial color="#D2691E" />
      </mesh>

      {/* Guitar Head */}
      <mesh position={[0, 2.7, 0]}>
        <boxGeometry args={[0.3, 0.6, 0.12]} />
        <meshStandardMaterial color="#8B4513" />
      </mesh>

      {/* Strings */}
      {[...Array(6)].map((_, index) => (
        <mesh
          key={index}
          ref={(el) => (stringsRefs.current[index] = el)}
          position={[(index - 2.5) * 0.04, 1, 0.05]}
        >
          <boxGeometry args={[0.004, 3, 0.004]} />
          <meshStandardMaterial color="#C0C0C0" />
        </mesh>
      ))}

      {/* Sound Hole */}
      <mesh position={[0, -0.2, 0.08]}>
        <cylinderGeometry args={[0.2, 0.2, 0.01, 32]} />
        <meshStandardMaterial color="#000000" />
      </mesh>

      {/* Frets */}
      {[...Array(8)].map((_, index) => (
        <mesh
          key={index}
          position={[0, 2.3 - (index * 0.2), 0.05]}
        >
          <boxGeometry args={[0.27, 0.008, 0.008]} />
          <meshStandardMaterial color="#C0C0C0" />
        </mesh>
      ))}
    </group>
  );
}
