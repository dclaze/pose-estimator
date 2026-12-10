import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useInstruments } from "../lib/stores/useInstruments";
import * as THREE from "three";

export default function Piano() {
  const whiteKeysRefs = useRef<(THREE.Mesh | null)[]>([]);
  const blackKeysRefs = useRef<(THREE.Mesh | null)[]>([]);
  
  const { lastPlayed } = useInstruments();

  // White keys layout (C, D, E, F, G, A, B)
  const whiteKeys = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const blackKeys = ['C#', 'D#', 'F#', 'G#', 'A#'];
  const blackKeyPositions = [0.5, 1.5, 3.5, 4.5, 5.5]; // Relative to white keys

  useFrame(() => {
    const now = Date.now();
    
    // Animate white keys
    whiteKeysRefs.current.forEach((keyRef, index) => {
      if (keyRef && lastPlayed.piano?.[whiteKeys[index]] && (now - lastPlayed.piano[whiteKeys[index]]! < 300)) {
        keyRef.position.y = -0.05; // Press down
        (keyRef.material as any).color.setHex(0xFFFF99); // Highlight
      } else if (keyRef) {
        keyRef.position.y = 0;
        (keyRef.material as any).color.setHex(0xFFFFFF); // White
      }
    });

    // Animate black keys
    blackKeysRefs.current.forEach((keyRef, index) => {
      if (keyRef && lastPlayed.piano?.[blackKeys[index]] && (now - lastPlayed.piano[blackKeys[index]]! < 300)) {
        keyRef.position.y = 0.05; // Press down
        (keyRef.material as any).color.setHex(0x444444); // Dark highlight
      } else if (keyRef) {
        keyRef.position.y = 0.1;
        (keyRef.material as any).color.setHex(0x000000); // Black
      }
    });
  });

  return (
    <group position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.4, 0.4, 0.4]}>
      {/* Piano Body */}
      <mesh position={[0, -0.2, 0]}>
        <boxGeometry args={[6, 0.3, 1.2]} />
        <meshStandardMaterial color="#4A4A4A" />
      </mesh>

      {/* White Keys - arranged vertically for left edge */}
      {whiteKeys.map((note, index) => (
        <mesh
          key={note}
          ref={(el) => (whiteKeysRefs.current[index] = el)}
          position={[(index - 3) * 0.8, 0, 0.15]}
        >
          <boxGeometry args={[0.7, 0.08, 0.8]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
      ))}

      {/* Black Keys */}
      {blackKeys.map((note, index) => (
        <mesh
          key={note}
          ref={(el) => (blackKeysRefs.current[index] = el)}
          position={[(blackKeyPositions[index] - 3) * 0.8, 0.05, 0.3]}
        >
          <boxGeometry args={[0.4, 0.1, 0.5]} />
          <meshStandardMaterial color="#000000" />
        </mesh>
      ))}
    </group>
  );
}
