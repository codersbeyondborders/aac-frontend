import { describe, it, expect, jest } from '@jest/globals';
import { decode, decodeAudioData } from './audio';

// Mock AudioContext for Node.js environment
// FIX: Replace `global` with `window` to fix "Cannot find name 'global'" error. `AudioContext` is a browser API.
if (typeof window.AudioContext === 'undefined') {
  (window as any).AudioContext = jest.fn(() => ({
    // FIX: Add types to mock function parameters to resolve type inference errors.
    createBuffer: jest.fn((numOfChannels: number, frameCount: number, sampleRate: number) => ({
      getChannelData: jest.fn(() => new Float32Array(frameCount)),
      numberOfChannels: numOfChannels,
      length: frameCount,
      sampleRate: sampleRate,
      duration: frameCount / sampleRate
    })),
  })) as any;
}

describe('audio utils', () => {
  describe('decode', () => {
    it('should decode a base64 string to a Uint8Array', () => {
      const base64 = 'SGVsbG8gV29ybGQ='; // "Hello World"
      const expected = new Uint8Array([72, 101, 108, 108, 111, 32, 87, 111, 114, 108, 100]);
      const result = decode(base64);
      expect(result).toEqual(expected);
    });
  });

  describe('decodeAudioData', () => {
    it('should decode Uint8Array to an AudioBuffer', async () => {
      // Sample 16-bit PCM data
      const sampleData = new Int16Array([0, 8192, 16384, 8192, 0, -8192, -16384, -8192]);
      const data = new Uint8Array(sampleData.buffer);
      const ctx = new AudioContext();
      const numChannels = 1;
      const sampleRate = 24000;
      
      const audioBuffer = await decodeAudioData(data, ctx, sampleRate, numChannels);

      expect(ctx.createBuffer).toHaveBeenCalledWith(numChannels, sampleData.length / numChannels, sampleRate);
      expect(audioBuffer.length).toBe(sampleData.length);
      expect(audioBuffer.numberOfChannels).toBe(numChannels);
      expect(audioBuffer.sampleRate).toBe(sampleRate);
    });
  });
});