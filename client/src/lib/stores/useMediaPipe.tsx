import { create } from "zustand";
import { Hands } from "@mediapipe/hands";
import { Pose } from "@mediapipe/pose";
import { Camera } from "@mediapipe/camera_utils";

// MediaPipe types
interface Landmark {
  x: number;
  y: number;
  z?: number;
  visibility?: number;
}

interface LandmarksData {
  hands: Landmark[][];
  pose: Landmark[];
}

interface MediaPipeState {
  isInitialized: boolean;
  cameraStream: MediaStream | null;
  cameraVideo: HTMLVideoElement | null;
  cameraError: string | null;
  hands: any;
  pose: any;
  landmarks: LandmarksData;
  camera: any;
  
  initializeMediaPipe: () => Promise<void>;
  updateLandmarks: (landmarks: LandmarksData) => void;
  cleanup: () => void;
}

export const useMediaPipe = create<MediaPipeState>((set, get) => ({
  isInitialized: false,
  cameraStream: null,
  cameraVideo: null,
  cameraError: null,
  hands: null,
  pose: null,
  camera: null,
  landmarks: {
    hands: [],
    pose: []
  },

  initializeMediaPipe: async () => {
    get().cleanup();
    set({
      isInitialized: false,
      cameraStream: null,
      cameraVideo: null,
      cameraError: null,
      hands: null,
      pose: null,
      camera: null,
      landmarks: { hands: [], pose: [] }
    });

    let cameraForCleanup: any = null;
    let videoForCleanup: HTMLVideoElement | null = null;

    try {
      console.log("Initializing MediaPipe with full body pose...");
      set({ cameraError: null });
      
      // Initialize Pose detection
      const pose = new Pose({
        locateFile: (file) => {
          return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
        }
      });

      pose.setOptions({
        modelComplexity: 1,
        smoothLandmarks: true,
        enableSegmentation: false,
        smoothSegmentation: false,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
      });

      pose.onResults((results) => {
        const landmarks = {
          hands: [], // We'll focus on pose for now
          pose: results.poseLandmarks || []
        };
        
        get().updateLandmarks(landmarks);
      });

      // Initialize Hands detection
      const hands = new Hands({
        locateFile: (file) => {
          return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
        }
      });

      hands.setOptions({
        maxNumHands: 2,
        modelComplexity: 1,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
      });

      hands.onResults((results) => {
        const currentLandmarks = get().landmarks;
        const landmarks = {
          hands: results.multiHandLandmarks || [],
          pose: currentLandmarks.pose
        };
        
        get().updateLandmarks(landmarks);
      });

      // Set up camera
      const videoElement = document.createElement('video');
      videoForCleanup = videoElement;
      videoElement.style.display = 'none';
      videoElement.playsInline = true;
      document.body.appendChild(videoElement);

      const camera = new Camera(videoElement, {
        onFrame: async () => {
          await pose.send({image: videoElement});
          await hands.send({image: videoElement});
        },
        width: 1280,
        height: 720,
        facingMode: 'user'
      });
      cameraForCleanup = camera;

      await camera.start();
      const cameraStream = videoElement.srcObject as MediaStream | null;
      if (!cameraStream) {
        throw new Error("Camera started without providing a video stream");
      }
      
      set({ 
        pose, 
        hands, 
        camera,
        cameraStream,
        cameraVideo: videoElement,
        cameraError: null,
        isInitialized: true 
      });
      console.log("MediaPipe with full body pose initialized successfully");
      
    } catch (error) {
      cameraForCleanup?.stop();
      if (videoForCleanup) {
        const stream = videoForCleanup.srcObject as MediaStream | null;
        stream?.getTracks().forEach((track) => track.stop());
        videoForCleanup.remove();
      }
      console.error("Failed to initialize MediaPipe:", error);
      const cameraError = error instanceof Error
        ? `${error.name}: ${error.message}`
        : "Camera unavailable";
      console.log("Using pose-only demo data; hand sounds are disabled without a camera");
      
      const generateMockPose = () => {
        const pose: Landmark[] = [];
        const time = Date.now() * 0.001;
        
        // Generate 33 pose landmarks (MediaPipe Pose standard)
        const poseConnections = [
          // Face (0-10)
          {x: 0.5, y: 0.1}, {x: 0.48, y: 0.12}, {x: 0.52, y: 0.12}, 
          {x: 0.46, y: 0.14}, {x: 0.54, y: 0.14}, {x: 0.44, y: 0.16}, 
          {x: 0.56, y: 0.16}, {x: 0.42, y: 0.18}, {x: 0.58, y: 0.18},
          {x: 0.4, y: 0.2}, {x: 0.6, y: 0.2},
          
          // Shoulders and arms (11-22)
          {x: 0.4, y: 0.25}, {x: 0.6, y: 0.25}, // shoulders
          {x: 0.35, y: 0.35}, {x: 0.65, y: 0.35}, // elbows
          {x: 0.3, y: 0.45}, {x: 0.7, y: 0.45}, // wrists
          {x: 0.28, y: 0.47}, {x: 0.72, y: 0.47}, // pinkies
          {x: 0.27, y: 0.46}, {x: 0.73, y: 0.46}, // index fingers
          {x: 0.29, y: 0.48}, {x: 0.71, y: 0.48}, // thumbs
          
          // Hips and legs (23-32)
          {x: 0.45, y: 0.55}, {x: 0.55, y: 0.55}, // hips
          {x: 0.42, y: 0.7}, {x: 0.58, y: 0.7}, // knees
          {x: 0.4, y: 0.85}, {x: 0.6, y: 0.85}, // ankles
          {x: 0.38, y: 0.88}, {x: 0.62, y: 0.88}, // heels
          {x: 0.35, y: 0.9}, {x: 0.65, y: 0.9}, // foot indexes
        ];
        
        poseConnections.forEach((point, index) => {
          pose.push({
            x: point.x + Math.sin(time + index * 0.1) * 0.02,
            y: point.y + Math.cos(time + index * 0.1) * 0.02,
            z: Math.sin(time + index * 0.2) * 0.01,
            visibility: 0.8 + Math.random() * 0.2
          });
        });
        
        return pose;
      };

      // Keep the visual pose demo, but never synthesize hands that could trigger sounds.
      const updateInterval = setInterval(() => {
        const mockPose = generateMockPose();
        
        get().updateLandmarks({
          hands: [],
          pose: mockPose
        });
      }, 33); // 30 FPS

      set({ 
        isInitialized: true,
        cameraStream: null,
        cameraVideo: null,
        cameraError,
        pose: { cleanup: () => clearInterval(updateInterval) }
      });
    }
  },

  updateLandmarks: (landmarks) => {
    set({ landmarks });
  },

  cleanup: () => {
    const { camera, cameraVideo, pose, hands } = get();
    
    if (camera) {
      camera.stop();
    }

    if (cameraVideo) {
      const stream = cameraVideo.srcObject as MediaStream | null;
      stream?.getTracks().forEach((track) => track.stop());
      cameraVideo.remove();
    }
    
    if (pose?.cleanup) {
      pose.cleanup();
    }
    
    if (hands?.cleanup) {
      hands.cleanup();
    }

    set({
      camera: null,
      cameraStream: null,
      cameraVideo: null,
      hands: null,
      pose: null
    });
  }
}));
