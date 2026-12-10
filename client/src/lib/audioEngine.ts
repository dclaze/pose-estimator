// Simple audio engine for generating instrument sounds
export class AudioEngine {
  private audioContext: AudioContext | null = null;

  constructor() {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (error) {
      console.warn("Web Audio API not supported:", error);
    }
  }

  private getFrequency(instrument: string, note: string): number {
    if (instrument === 'drums') {
      switch (note) {
        case 'kick': return 60;
        case 'snare': return 200;
        case 'cymbal': return 800;
        default: return 100;
      }
    } else if (instrument === 'piano') {
      const noteFrequencies: { [key: string]: number } = {
        'C': 261.63, 'C#': 277.18, 'D': 293.66, 'D#': 311.13,
        'E': 329.63, 'F': 349.23, 'F#': 369.99, 'G': 392.00,
        'G#': 415.30, 'A': 440.00, 'A#': 466.16, 'B': 493.88
      };
      return noteFrequencies[note] || 440;
    } else if (instrument === 'guitar') {
      return 220; // Guitar strum base frequency
    }
    return 440;
  }

  playSound(instrument: string, note: string, duration: number = 0.5): void {
    if (!this.audioContext) {
      console.warn("AudioContext not available");
      return;
    }

    try {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      oscillator.frequency.value = this.getFrequency(instrument, note);
      
      // Set waveform based on instrument
      if (instrument === 'drums') {
        oscillator.type = note === 'cymbal' ? 'sawtooth' : 'square';
      } else if (instrument === 'piano') {
        oscillator.type = 'sine';
      } else if (instrument === 'guitar') {
        oscillator.type = 'sawtooth';
      }
      
      // Envelope for more realistic sound
      const now = this.audioContext.currentTime;
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.3, now + 0.01);
      
      if (instrument === 'drums') {
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration * 0.3);
      } else {
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration);
      }
      
      oscillator.start(now);
      oscillator.stop(now + duration);
      
    } catch (error) {
      console.error("Failed to play sound:", error);
    }
  }

  // Create drum-like noise burst
  playDrumSound(type: 'kick' | 'snare' | 'cymbal'): void {
    if (!this.audioContext) return;

    try {
      const bufferSize = this.audioContext.sampleRate * 0.1; // 100ms
      const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
      const data = buffer.getChannelData(0);

      // Generate noise
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.1));
      }

      const source = this.audioContext.createBufferSource();
      const filter = this.audioContext.createBiquadFilter();
      const gainNode = this.audioContext.createGain();

      source.buffer = buffer;
      source.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      // Configure filter based on drum type
      if (type === 'kick') {
        filter.type = 'lowpass';
        filter.frequency.value = 100;
        gainNode.gain.value = 0.8;
      } else if (type === 'snare') {
        filter.type = 'highpass';
        filter.frequency.value = 200;
        gainNode.gain.value = 0.4;
      } else if (type === 'cymbal') {
        filter.type = 'highpass';
        filter.frequency.value = 800;
        gainNode.gain.value = 0.2;
      }

      source.start();
    } catch (error) {
      console.error("Failed to play drum sound:", error);
    }
  }
}

export const audioEngine = new AudioEngine();
