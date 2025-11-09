
import { TileAudioAsset } from '../types';

export function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const extractBase64Payload = (input: string): string => {
  if (!input) return '';
  const parts = input.split(',');
  return parts.length > 1 ? parts[1] : input;
};

const isHttpUrl = (value: string) => /^https?:\/\//i.test(value);
const isDataUri = (value: string) => /^data:/i.test(value);

type AudioSourceInput = string | TileAudioAsset | null | undefined;

type ResolvedAudioSource =
  | { kind: 'url'; value: string }
  | { kind: 'data'; value: string };

const resolveAudioSource = (input: AudioSourceInput): ResolvedAudioSource | null => {
  if (!input) {
    return null;
  }

  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) {
      return null;
    }
    if (isHttpUrl(trimmed)) {
      return { kind: 'url', value: trimmed };
    }
    if (isDataUri(trimmed)) {
      return { kind: 'data', value: trimmed };
    }
    return { kind: 'data', value: trimmed };
  }

  if (input.publicUrl) {
    return { kind: 'url', value: input.publicUrl };
  }

  if (input.dataUri) {
    return { kind: 'data', value: input.dataUri };
  }

  return null;
};

export async function playAudioSource(audioSource: AudioSourceInput): Promise<void> {
  if (!audioSource) return;

  const AudioCtx = (window.AudioContext || (window as any).webkitAudioContext);
  const ctx = new AudioCtx();

  try {
    let audioBuffer: AudioBuffer;
    const resolved = resolveAudioSource(audioSource);

    if (!resolved) {
      throw new Error('No playable audio source available');
    }

    if (resolved.kind === 'url') {
      const response = await fetch(resolved.value, { cache: 'no-cache' });
      if (!response.ok) {
        throw new Error(`Failed to fetch audio: ${response.status}`);
      }
      const arrayBuffer = await response.arrayBuffer();
      audioBuffer = await ctx.decodeAudioData(arrayBuffer.slice(0));
    } else {
      const base64Payload = extractBase64Payload(resolved.value.trim());
      const decodedBytes = decode(base64Payload);
      try {
        const arrayBuffer = decodedBytes.buffer.slice(decodedBytes.byteOffset, decodedBytes.byteOffset + decodedBytes.byteLength);
        audioBuffer = await ctx.decodeAudioData(arrayBuffer);
      } catch (err) {
        audioBuffer = await decodeAudioData(decodedBytes, ctx, 24000, 1);
      }
    }

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);
    source.start();
    source.onended = () => {
      if (typeof ctx.close === 'function') {
        ctx.close().catch(() => {});
      }
    };
  } catch (error) {
    console.error('Unable to play audio source', error);
    try {
      if (typeof ctx.close === 'function') {
        await ctx.close();
      }
    } catch (closeError) {
      console.error('Failed to close audio context', closeError);
    }
    throw error;
  }
}
