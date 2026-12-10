import { useState } from "react";
import { enableAudio, useInstruments } from "../lib/stores/useInstruments";
import { useMediaPipe } from "../lib/stores/useMediaPipe";

interface GameUIProps {
  currentInstrument: 'drums' | 'piano' | 'guitar';
  onInstrumentChange: (instrument: 'drums' | 'piano' | 'guitar') => void;
  onShowInstructions: () => void;
}

export default function GameUI({ currentInstrument, onInstrumentChange, onShowInstructions }: GameUIProps) {
  const [soundEnabled, setSoundEnabled] = useState(false);
  const { score } = useInstruments();
  const { isInitialized, cameraError } = useMediaPipe();

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Top UI Bar */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-auto">
        {/* Score and Status */}
        <div className="bg-black/70 text-white p-4 rounded-lg">
          <div className="text-lg font-bold">🎵 AR Music Game</div>
          <div className="text-sm">Score: {score}</div>
          <div className="text-xs">
            Status: {cameraError ? '⚠️ Camera unavailable' : isInitialized ? '✅ Ready' : '⚠️ Loading...'}
          </div>
          <button
            type="button"
            onClick={() => {
              void enableAudio()
                .then(setSoundEnabled)
                .catch((error) => console.error("Could not enable sound:", error));
            }}
            className="mt-2 rounded bg-white/15 px-2 py-1 text-xs hover:bg-white/25"
          >
            {soundEnabled ? "✓ Sound enabled" : "Enable sound"}
          </button>
        </div>

        {/* Help Button */}
        <button
          onClick={onShowInstructions}
          className="bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-full transition-colors shadow-lg"
          title="Show Instructions"
        >
          ❓
        </button>
      </div>

      {/* Instrument Selector */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 pointer-events-auto">
        <div className="bg-black/80 text-white p-4 rounded-lg">
          <div className="text-center mb-3 font-bold">Choose Your Instrument</div>
          <div className="flex gap-3">
            <button
              onClick={() => onInstrumentChange('drums')}
              className={`px-6 py-3 rounded-lg transition-all ${
                currentInstrument === 'drums'
                  ? 'bg-red-500 text-white scale-110'
                  : 'bg-gray-600 text-gray-200 hover:bg-gray-500'
              }`}
            >
              🥁 Drums
            </button>
            <button
              onClick={() => onInstrumentChange('piano')}
              className={`px-6 py-3 rounded-lg transition-all ${
                currentInstrument === 'piano'
                  ? 'bg-blue-500 text-white scale-110'
                  : 'bg-gray-600 text-gray-200 hover:bg-gray-500'
              }`}
            >
              🎹 Piano
            </button>
            <button
              onClick={() => onInstrumentChange('guitar')}
              className={`px-6 py-3 rounded-lg transition-all ${
                currentInstrument === 'guitar'
                  ? 'bg-green-500 text-white scale-110'
                  : 'bg-gray-600 text-gray-200 hover:bg-gray-500'
              }`}
            >
              🎸 Guitar
            </button>
          </div>
        </div>
      </div>

      {/* Spatial Interaction Guide */}
      <div className="absolute bottom-8 right-4 pointer-events-none">
        <div className="bg-black/70 text-white p-4 rounded-lg max-w-xs">
          <div className="text-sm font-bold mb-2">🎵 Spatial Music</div>
          <div className="text-xs text-gray-300 space-y-1">
            <div>🥁 Drums: Top edge</div>
            <div>🎹 Piano: Left edge</div>
            <div>🎸 Guitar: Right edge</div>
            <div className="mt-2 text-yellow-300">Touch zones with your hands!</div>
            <div className="text-yellow-300">Hold STRUM to keep playing.</div>
          </div>
        </div>
      </div>

      {/* MediaPipe Status Indicator */}
      {!isInitialized && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <div className="bg-yellow-500 text-black p-6 rounded-lg text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black mx-auto mb-2"></div>
            <div className="font-bold">Initializing Hand Tracking...</div>
            <div className="text-sm">Please wait while we set up your virtual instruments</div>
          </div>
        </div>
      )}
    </div>
  );
}
