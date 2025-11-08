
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

export async function playAudioSource(audioSource: string): Promise<void> {
  if (!audioSource) return;

  const AudioCtx = (window.AudioContext || (window as any).webkitAudioContext);
  const ctx = new AudioCtx();

  try {
    let audioBuffer: AudioBuffer;

    if (isHttpUrl(audioSource)) {
      const response = await fetch(audioSource, { cache: 'no-cache' });
      if (!response.ok) {
        throw new Error(`Failed to fetch audio: ${response.status}`);
      }
      const arrayBuffer = await response.arrayBuffer();
      audioBuffer = await ctx.decodeAudioData(arrayBuffer.slice(0));
    } else {
      const base64Payload = extractBase64Payload(audioSource.trim());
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
