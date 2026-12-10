import { useState, useRef, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import CameraFeed from "./CameraFeed";
import PoseDetection from "./PoseDetection";
import Instruments from "./Instruments";
import GameUI from "./GameUI";
import { useMediaPipe } from "../lib/stores/useMediaPipe";
import { useInstruments } from "../lib/stores/useInstruments";

export default function ARMusicGame() {
  const [currentInstrument, setCurrentInstrument] = useState<'drums' | 'piano' | 'guitar'>('drums');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const { isInitialized, hands, pose } = useMediaPipe();
  const { playSound } = useInstruments();

  useEffect(() => {
    console.log("AR Music Game initialized");
    console.log("MediaPipe initialized:", isInitialized);
  }, [isInitialized]);

  return (
    <div className="relative w-full h-screen">
      {/* Camera Feed Background */}
      <CameraFeed />
      
      {/* Pose Detection Overlay */}
      <PoseDetection />
      
      {/* 3D Scene Overlay */}
      <div className="absolute inset-0 pointer-events-none">
        <Canvas
          ref={canvasRef}
          camera={{
            position: [0, 0, 5],
            fov: 45,
            near: 0.1,
            far: 1000
          }}
          gl={{
            alpha: true,
            antialias: true,
            preserveDrawingBuffer: true
          }}
          style={{ background: 'transparent' }}
        >
          {/* Lighting */}
          <ambientLight intensity={0.6} />
          <directionalLight 
            position={[10, 10, 5]} 
            intensity={1}
            castShadow
          />
          <pointLight position={[-10, -10, -5]} intensity={0.5} />
          
          {/* 3D Instruments */}
          <Instruments currentInstrument={currentInstrument} />
          
          {/* Camera Controls for debug (can be removed) */}
          {/* <OrbitControls enablePan={false} enableZoom={false} enableRotate={false} /> */}
        </Canvas>
      </div>
      
      {/* UI Overlay */}
      <GameUI 
        currentInstrument={currentInstrument}
        onInstrumentChange={setCurrentInstrument}
        onShowInstructions={() => {}}
      />
    </div>
  );
}
