import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { auth } from '@/lib/firebase';
import { useAuthController } from '@/services/auth_controller';

const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;

// `static AudioPlayer audioPlayer` + AudioCache(fixedPlayer): one shared <audio> element. It is never stopped,
// so the theme keeps playing after the splash screen is replaced.
let audioPlayer: HTMLAudioElement | null = null;
function audioCachePlay(file: string, volume: number) {
  if (typeof Audio === 'undefined') return;
  audioPlayer ??= new Audio();
  try {
    audioPlayer.src = asset(`assets/${file}`);
    audioPlayer.volume = volume;
    // Browsers may block autoplay before the first user gesture; the splash then stays silent.
    void Promise.resolve(audioPlayer.play()).catch(() => {});
  } catch {
    // Playback not available (e.g. no media support).
  }
}

// FirstScreen: the app's `home` (route "/").
export default function FirstScreen() {
  const navigate = useNavigate();
  const started = useRef(false);

  // initState: play the theme, then after 4 seconds Get.off(HomePage()) or Get.off(SignInPage()).
  // The Dart Timer is never cancelled, so neither is this one (the ref only stops StrictMode from running it twice).
  useEffect(() => {
    if (started.current) return;
    started.current = true;

    audioCachePlay('KbcTheme.mp3', useAuthController.getState().isStartupSound ? 1 : 0);
    setTimeout(() => {
      // FirebaseAuth.instance.currentUser is restored asynchronously on the web: wait for it first.
      void Promise.resolve(auth.authStateReady?.()).then(() => {
        const user = auth.currentUser ?? useAuthController.getState().user;
        void navigate(user != null ? '/HomePage' : '/SignInPage', { replace: true });
      });
    }, 4000);
  }, [navigate]);

  return (
    // Scaffold > Center > Container(DecorationImage(BoxFit.contain, "assets/BRAINQUIZ.png")) filling the screen.
    <div className="flex min-h-dvh items-center justify-center bg-[#303030]">
      <div
        role="img"
        aria-label="Brain Quiz"
        className="h-dvh w-full bg-contain bg-center bg-no-repeat"
        style={{ backgroundImage: `url("${asset('assets/BRAINQUIZ.png')}")` }}
      />
    </div>
  );
}
