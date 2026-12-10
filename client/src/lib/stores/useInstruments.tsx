import { create } from "zustand";

let sharedAudioContext: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!sharedAudioContext) {
    const AudioContextConstructor = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextConstructor) {
      throw new Error("Web Audio is not supported in this browser");
    }
    sharedAudioContext = new AudioContextConstructor();
  }
  return sharedAudioContext;
}

export async function enableAudio(): Promise<boolean> {
  const audioContext = getAudioContext();
  if (audioContext.state !== "running") {
    await audioContext.resume();
  }
  return audioContext.state === "running";
}

interface InstrumentState {
  currentInstrument: 'drums' | 'piano' | 'guitar';
  score: number;
  lastPlayed: {
    drums?: {
      kick?: number;
      snare?: number;
      cymbal?: number;
    };
    piano?: {
      [key: string]: number;
    };
    guitar?: {
      strum?: number;
    };
  };
  
  setCurrentInstrument: (instrument: 'drums' | 'piano' | 'guitar') => void;
  playSound: (instrument: string, note: string) => void;
  addScore: (points: number) => void;
}

export const useInstruments = create<InstrumentState>((set, get) => ({
  currentInstrument: 'drums',
  score: 0,
  lastPlayed: {},

  setCurrentInstrument: (instrument) => {
    set({ currentInstrument: instrument });
  },

  playSound: (instrument, note) => {
    const now = Date.now();
    const { lastPlayed } = get();
    
    // Update last played timestamp
    const newLastPlayed = { ...lastPlayed };
    
    if (instrument === 'drums') {
      if (!newLastPlayed.drums) newLastPlayed.drums = {};
      newLastPlayed.drums[note as keyof typeof newLastPlayed.drums] = now;
    } else if (instrument === 'piano') {
      if (!newLastPlayed.piano) newLastPlayed.piano = {};
      newLastPlayed.piano[note] = now;
    } else if (instrument === 'guitar') {
      if (!newLastPlayed.guitar) newLastPlayed.guitar = {};
      newLastPlayed.guitar[note as keyof typeof newLastPlayed.guitar] = now;
    }
    
    set({ lastPlayed: newLastPlayed });
    
    // Play audio using Web Audio API
    try {
      const audioContext = getAudioContext();
      if (audioContext.state === "suspended") {
        void audioContext.resume().catch((error) => {
          console.warn("Audio playback is blocked until sound is enabled:", error);
        });
      }
      
      // Generate different tones for different instruments/notes
      const getFrequency = (inst: string, nt: string) => {
        if (inst === 'drums') {
          switch (nt) {
            case 'kick': return 60;
            case 'snare': return 200;
            case 'cymbal': return 800;
            default: return 100;
          }
        } else if (inst === 'piano') {
          const noteFrequencies: { [key: string]: number } = {
            'C': 261.63, 'C#': 277.18, 'D': 293.66, 'D#': 311.13,
            'E': 329.63, 'F': 349.23, 'F#': 369.99, 'G': 392.00,
            'G#': 415.30, 'A': 440.00, 'A#': 466.16, 'B': 493.88
          };
          return noteFrequencies[nt] || 440;
        } else if (inst === 'guitar') {
          return 220; // Guitar strum
        }
        return 440;
      };
      
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = getFrequency(instrument, note);
      oscillator.type = instrument === 'drums' ? 'square' : 'sine';
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
      
      console.log(`Playing ${instrument} - ${note}`);
      
      // Add score
      get().addScore(10);
      
    } catch (error) {
      console.log("Audio playback failed:", error);
    }
  },

  addScore: (points) => {
    set((state) => ({ score: state.score + points }));
  }
}));
