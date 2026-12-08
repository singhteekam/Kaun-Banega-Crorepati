import { SOUNDS, type SoundName } from '@/lib/assets';

// One shared <audio> element per channel: play() replaces what the channel was playing.
const players = new Map<string, HTMLAudioElement>();

export function playSound(channel: string, sound: SoundName, enabled: boolean) {
  if (typeof Audio === 'undefined') return;
  let player = players.get(channel);
  if (!player) {
    player = new Audio();
    players.set(channel, player);
  }
  try {
    player.src = SOUNDS[sound];
    player.volume = enabled ? 1 : 0;
    // Browsers may block playback before the first user gesture; the game goes on silently then.
    void Promise.resolve(player.play()).catch(() => undefined);
  } catch {
    // No media support: stay silent.
  }
}

export function stopSound(channel: string) {
  const player = players.get(channel);
  if (!player) return;
  player.pause();
  player.currentTime = 0;
}
