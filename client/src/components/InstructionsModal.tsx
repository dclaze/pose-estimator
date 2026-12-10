interface InstructionsModalProps {
  onClose: () => void;
  currentInstrument: 'drums' | 'piano' | 'guitar';
}

export default function InstructionsModal({ onClose, currentInstrument }: InstructionsModalProps) {
  const getInstructions = () => {
    return {
      title: "🎵 Spatial AR Music Game",
      instructions: [
        "🥁 DRUMS: Touch the WHITE ZONES at the TOP of the screen",
        "🎹 PIANO: Touch the WHITE ZONES on the LEFT side", 
        "🎸 GUITAR: Touch the WHITE ZONE on the RIGHT side",
        "Move your hands to the glowing zones to play music!",
        "Each zone plays a different sound - explore them all!"
      ]
    };
  };

  const { title, instructions } = getInstructions();

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl p-8 max-w-lg w-full">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{title}</h2>
          <p className="text-gray-600">Follow these simple gestures to make music!</p>
        </div>

        <div className="space-y-4 mb-8">
          {instructions.map((instruction, index) => (
            <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
              <div className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">
                {index + 1}
              </div>
              <p className="text-gray-800">{instruction}</p>
            </div>
          ))}
        </div>

        <div className="bg-yellow-100 border border-yellow-300 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-yellow-600">⚠️</span>
            <span className="font-bold text-yellow-800">Important Tips:</span>
          </div>
          <ul className="text-sm text-yellow-800 space-y-1">
            <li>• Make sure you're in good lighting</li>
            <li>• Keep your hands visible to the camera</li>
            <li>• Stand about 3-4 feet from your device</li>
            <li>• Have fun and experiment with different gestures!</li>
          </ul>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-3 px-6 rounded-lg font-bold transition-colors"
          >
            Start Playing! 🎵
          </button>
        </div>
      </div>
    </div>
  );
}
