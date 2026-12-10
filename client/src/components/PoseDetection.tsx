import { useEffect, useRef } from "react";
import { useMediaPipe } from "../lib/stores/useMediaPipe";
import { useInstruments } from "../lib/stores/useInstruments";
import { COLLISION_PADDING, detectGestures, instrumentZones } from "../lib/gestureRecognition";

export default function PoseDetection() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { initializeMediaPipe, landmarks } = useMediaPipe();
  const { playSound } = useInstruments();
  const landmarksRef = useRef(landmarks);
  const activeZonesRef = useRef<Set<string>>(new Set());
  const lastTriggerTimesRef = useRef<Map<string, number>>(new Map());
  landmarksRef.current = landmarks;

  useEffect(() => {
    initializeMediaPipe();
  }, [initializeMediaPipe]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    function drawLandmarks() {
      if (!ctx || !canvas) return;
      const currentLandmarks = landmarksRef.current;
      
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw full body pose landmarks
      if (currentLandmarks.pose && currentLandmarks.pose.length > 0) {
        const pose = currentLandmarks.pose;
        
        // Define pose connections for full body skeleton
        const poseConnections = [
          // Face outline
          [0, 1], [1, 2], [2, 3], [3, 7], [0, 4], [4, 5], [5, 6], [6, 8],
          
          // Body core
          [9, 10], // mouth
          [11, 12], // shoulders
          [11, 13], [13, 15], [15, 17], [15, 19], [15, 21], // left arm
          [12, 14], [14, 16], [16, 18], [16, 20], [16, 22], // right arm
          [11, 23], [12, 24], // shoulder to hip
          [23, 24], // hips
          [23, 25], [25, 27], [27, 29], [27, 31], // left leg
          [24, 26], [26, 28], [28, 30], [28, 32], // right leg
        ];
        
        // Draw pose connections
        ctx.strokeStyle = '#00FF00';
        ctx.lineWidth = 4;
        
        poseConnections.forEach(([start, end]) => {
          if (pose[start] && pose[end]) {
            const startPoint = pose[start];
            const endPoint = pose[end];
            
            // Only draw if both points are visible
            if ((startPoint.visibility || 1) > 0.5 && (endPoint.visibility || 1) > 0.5) {
              ctx.beginPath();
              // Mirror the x coordinates to match camera feed
              ctx.moveTo((1 - startPoint.x) * canvas.width, startPoint.y * canvas.height);
              ctx.lineTo((1 - endPoint.x) * canvas.width, endPoint.y * canvas.height);
              ctx.stroke();
            }
          }
        });
        
        // Draw pose landmarks with different colors for different body parts
        pose.forEach((landmark: any, index: number) => {
          if ((landmark.visibility || 1) > 0.5) {
            let color = '#00FF00'; // Default green
            let size = 6;
            
            // Color code different body parts
            if (index <= 10) {
              color = '#FFD700'; // Face - gold
              size = 4;
            } else if (index >= 11 && index <= 22) {
              color = '#FF6B6B'; // Arms - red
              size = 8;
            } else if (index >= 23 && index <= 24) {
              color = '#4ECDC4'; // Hips - cyan
              size = 10;
            } else if (index >= 25 && index <= 32) {
              color = '#9B59B6'; // Legs - purple
              size = 8;
            }
            
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(
              // Mirror the x coordinate to match camera feed
              (1 - landmark.x) * canvas.width,
              landmark.y * canvas.height,
              size,
              0,
              2 * Math.PI
            );
            ctx.fill();
            
            // Add glow effect
            ctx.shadowColor = color;
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        });
      }
      
      // Draw hand landmarks on top of pose
      if (currentLandmarks.hands && currentLandmarks.hands.length > 0) {
        currentLandmarks.hands.forEach((hand: any, handIndex: number) => {
          // Draw hand connections
          ctx.strokeStyle = handIndex === 0 ? '#FF1493' : '#00BFFF'; // Hot pink and deep sky blue
          ctx.lineWidth = 3;
          
          // Hand connection patterns
          const handConnections = [
            [0, 1], [1, 2], [2, 3], [3, 4], // thumb
            [0, 5], [5, 6], [6, 7], [7, 8], // index
            [0, 9], [9, 10], [10, 11], [11, 12], // middle
            [0, 13], [13, 14], [14, 15], [15, 16], // ring
            [0, 17], [17, 18], [18, 19], [19, 20], // pinky
            [5, 9], [9, 13], [13, 17], // knuckles
          ];
          
          handConnections.forEach(([start, end]) => {
            if (hand[start] && hand[end]) {
              ctx.beginPath();
              // Mirror the x coordinates to match camera feed
              ctx.moveTo((1 - hand[start].x) * canvas.width, hand[start].y * canvas.height);
              ctx.lineTo((1 - hand[end].x) * canvas.width, hand[end].y * canvas.height);
              ctx.stroke();
            }
          });
          
          // Draw hand landmarks
          hand.forEach((landmark: any, index: number) => {
            ctx.fillStyle = handIndex === 0 ? '#FF1493' : '#00BFFF';
            const size = index === 8 || index === 4 ? 10 : 6; // Larger for fingertips
            
            ctx.beginPath();
            ctx.arc(
              // Mirror the x coordinate to match camera feed
              (1 - landmark.x) * canvas.width,
              landmark.y * canvas.height,
              size,
              0,
              2 * Math.PI
            );
            ctx.fill();
            
            // Add glow effect for fingertips
            if (index === 8 || index === 4) {
              ctx.shadowColor = handIndex === 0 ? '#FF1493' : '#00BFFF';
              ctx.shadowBlur = 15;
              ctx.fill();
              ctx.shadowBlur = 0;
            }
          });
        });
      }

      // Instrument hit areas use a quiet, instrument-tinted HUD treatment so
      // the camera image and pose landmarks remain the visual focus.
      instrumentZones.forEach((zone) => {
        const x = zone.x * canvas.width;
        const y = zone.y * canvas.height;
        const width = zone.width * canvas.width;
        const height = zone.height * canvas.height;

        const accent =
          zone.instrument === 'drums' ? '#F2A58F' :
          zone.instrument === 'piano' ? '#8FD9D0' :
          '#EBCB83';

        ctx.save();
        // A restrained dark wash keeps labels legible against moving video.
        ctx.fillStyle = 'rgba(8, 17, 24, 0.18)';
        ctx.fillRect(x, y, width, height);

        // Fine neutral perimeter with a colored inset keeps every hit target
        // readable without becoming a solid overlay.
        ctx.strokeStyle = 'rgba(239, 245, 245, 0.68)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);

        // Keep the visible active area aligned with the collision tolerance.
        const buffer = COLLISION_PADDING;
        const innerX = x + (buffer * canvas.width);
        const innerY = y + (buffer * canvas.height);
        const innerWidth = width - (2 * buffer * canvas.width);
        const innerHeight = height - (2 * buffer * canvas.height);

        ctx.fillStyle = `${accent}18`;
        ctx.fillRect(innerX, innerY, innerWidth, innerHeight);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.25;
        ctx.strokeRect(innerX + 0.5, innerY + 0.5, innerWidth - 1, innerHeight - 1);

        // Short corner ticks give the zones a precise, instrument-panel feel.
        const tick = Math.min(width, height) * 0.16;
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 1, y + tick);
        ctx.lineTo(x + 1, y + 1);
        ctx.lineTo(x + tick, y + 1);
        ctx.moveTo(x + width - tick, y + 1);
        ctx.lineTo(x + width - 1, y + 1);
        ctx.lineTo(x + width - 1, y + tick);
        ctx.moveTo(x + 1, y + height - tick);
        ctx.lineTo(x + 1, y + height - 1);
        ctx.lineTo(x + tick, y + height - 1);
        ctx.moveTo(x + width - tick, y + height - 1);
        ctx.lineTo(x + width - 1, y + height - 1);
        ctx.lineTo(x + width - 1, y + height - tick);
        ctx.stroke();

        // Compact backplates preserve both existing labels over bright scenes.
        ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const activeText = 'ACTIVE';
        const activeWidth = ctx.measureText(activeText).width + 12;
        const activeX = innerX + innerWidth / 2;
        const activeY = innerY + innerHeight - 9;
        ctx.fillStyle = 'rgba(8, 17, 24, 0.68)';
        ctx.fillRect(activeX - activeWidth / 2, activeY - 8, activeWidth, 16);
        ctx.fillStyle = accent;
        ctx.fillText(
          activeText,
          activeX,
          activeY
        );

        const noteText = `${zone.note.toUpperCase()}`;
        ctx.font = '700 12px ui-monospace, SFMono-Regular, Menlo, monospace';
        const noteWidth = ctx.measureText(noteText).width + 14;
        const noteX = x + width / 2;
        const noteY = y + height / 2;
        ctx.fillStyle = 'rgba(8, 17, 24, 0.76)';
        ctx.fillRect(noteX - noteWidth / 2, noteY - 10, noteWidth, 20);
        ctx.fillStyle = '#F4F6F3';
        ctx.fillText(
          noteText,
          noteX,
          noteY
        );
        ctx.restore();
      });

      const now = Date.now();
      const collisions = detectGestures(currentLandmarks);
      const currentZones = new Set<string>();

      for (const collision of collisions) {
        const key = `${collision.instrument}:${collision.note}`;
        currentZones.add(key);

        const isContinuousStrum =
          collision.instrument === 'guitar' && collision.note === 'strum';
        const triggerInterval = isContinuousStrum ? 350 : 250;
        const lastTriggeredAt = lastTriggerTimesRef.current.get(key) ?? 0;
        const enteredZone = !activeZonesRef.current.has(key);
        if (
          (isContinuousStrum || enteredZone) &&
          now - lastTriggeredAt >= triggerInterval
        ) {
          playSound(collision.instrument, collision.note);
          lastTriggerTimesRef.current.set(key, now);
        }

        const activeZone = instrumentZones.find(
          (zone) => zone.instrument === collision.instrument && zone.note === collision.note
        );
        if (!activeZone) continue;

        const x = activeZone.x * canvas.width;
        const y = activeZone.y * canvas.height;
        const width = activeZone.width * canvas.width;
        const height = activeZone.height * canvas.height;
        const accent =
          activeZone.instrument === 'drums' ? '#F2A58F' :
          activeZone.instrument === 'piano' ? '#8FD9D0' :
          '#EBCB83';
        ctx.save();
        ctx.fillStyle =
          activeZone.instrument === 'drums' ? 'rgba(242, 165, 143, 0.22)' :
          activeZone.instrument === 'piano' ? 'rgba(143, 217, 208, 0.22)' :
          'rgba(235, 203, 131, 0.22)';
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2.5;
        ctx.fillRect(x, y, width, height);
        ctx.strokeRect(x, y, width, height);
        ctx.fillStyle = 'rgba(8, 17, 24, 0.82)';
        ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const playingText = 'PLAYING!';
        const playingWidth = ctx.measureText(playingText).width + 18;
        const centerX = x + width / 2;
        const centerY = y + height / 2;
        ctx.fillRect(centerX - playingWidth / 2, centerY - 12, playingWidth, 24);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1;
        ctx.strokeRect(centerX - playingWidth / 2, centerY - 12, playingWidth, 24);
        ctx.fillStyle = accent;
        ctx.fillText(playingText, centerX, centerY);
        ctx.restore();
      }
      activeZonesRef.current = currentZones;
    }

    // Animation loop
    let animationFrameId = 0;
    const animate = () => {
      drawLandmarks();
      animationFrameId = requestAnimationFrame(animate);
    };
    animate();

    return () => cancelAnimationFrame(animationFrameId);
  }, [playSound]);

  // Update canvas size
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const updateSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-10"
      style={{ mixBlendMode: 'screen' }}
    />
  );
}
