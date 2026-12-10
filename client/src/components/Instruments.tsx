import { useMemo } from "react";
import DrumKit from "./DrumKit";
import Piano from "./Piano";
import Guitar from "./Guitar";

interface InstrumentsProps {
  currentInstrument: 'drums' | 'piano' | 'guitar';
}

export default function Instruments({ currentInstrument }: InstrumentsProps) {
  return (
    <group>
      {/* Position all instruments around the frame edges */}
      
      {/* Drums positioned at top */}
      <group position={[0, 3, -2]}>
        <DrumKit />
      </group>
      
      {/* Piano positioned at left */}
      <group position={[-4, 0, -2]} rotation={[0, Math.PI / 4, 0]}>
        <Piano />
      </group>
      
      {/* Guitar positioned at right */}
      <group position={[4, 0, -2]} rotation={[0, -Math.PI / 4, 0]}>
        <Guitar />
      </group>
    </group>
  );
}
