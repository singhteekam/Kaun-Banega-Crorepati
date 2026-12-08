// Static files from /assets, imported so Vite fingerprints and ships them with the build.
import logo from '../../assets/BRAINQUIZ.png';
import guestAvatar from '../../assets/guest_user.png';
import themeSound from '../../assets/KbcTheme.mp3';
import newQuestionSound from '../../assets/KbcNewQues.mp3';
import timerSound from '../../assets/timer.mp3';

export const ASSETS = { logo, guestAvatar } as const;

export const SOUNDS = {
  theme: themeSound,
  newQuestion: newQuestionSound,
  timer: timerSound,
} as const;

export type SoundName = keyof typeof SOUNDS;
