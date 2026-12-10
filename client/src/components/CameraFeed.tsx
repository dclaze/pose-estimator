import { useEffect, useRef, useState } from "react";
import { useMediaPipe } from "../lib/stores/useMediaPipe";

export default function CameraFeed() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [retrying, setRetrying] = useState(false);
  const { cameraStream, cameraError, initializeMediaPipe } = useMediaPipe();

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !cameraStream) return;

    video.srcObject = cameraStream;
    void video.play().catch((error) => {
      console.error("Camera preview playback failed:", error);
    });
    return () => {
      video.srcObject = null;
    };
  }, [cameraStream]);

  if (cameraError) {
    const normalizedError = cameraError.toLowerCase();
    const message = normalizedError.includes("notfounderror")
      ? "This browser cannot find a camera. Check that your device has a camera, then open the game in a browser that can access it."
      : normalizedError.includes("notallowederror") || normalizedError.includes("securityerror")
        ? "Camera permission is blocked. Allow camera access for this site, then try again."
        : normalizedError.includes("notreadableerror")
          ? "The camera is busy or unavailable. Close other apps using it, then try again."
          : "Camera setup failed. Check browser permissions and try again.";

    return (
      <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
        <div className="text-center p-8 bg-white rounded-lg max-w-md">
          <div className="text-6xl mb-4">📷</div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Camera Access Required</h2>
          <p className="text-gray-600 mb-4">
            {message} No sounds will play until a real hand is detected.
          </p>
          <button 
            onClick={async () => {
              setRetrying(true);
              try {
                await initializeMediaPipe();
              } finally {
                setRetrying(false);
              }
            }}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
            disabled={retrying}
          >
            {retrying ? "Starting camera..." : "Try camera again"}
          </button>
        </div>
      </div>
    );
  }

  if (!cameraStream) {
    return (
      <div className="absolute inset-0 bg-gradient-to-b from-purple-500 to-pink-500 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-lg">Starting camera...</p>
        </div>
      </div>
    );
  }

  return (
    <video
      ref={videoRef}
      className="absolute inset-0 w-full h-full object-cover"
      autoPlay
      playsInline
      muted
      style={{ transform: 'scaleX(-1)' }} // Mirror the video
    />
  );
}
