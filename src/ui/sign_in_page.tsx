import { useNavigate } from 'react-router';
import ElevatedButton from '@/components/ElevatedButton';
import { useAuthController } from '@/services/auth_controller';
import { useDBController } from '@/services/db_controller';
import { showSnackbar } from '@/stores/snackbar';

const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;

// flutter_signin_button SignInButton(Buttons.GoogleDark): MaterialButton (#4285F4, height 36 in a 48px tap
// target, radius 2, elevation 2/4/8), content max 220 wide and centred, 36px Google logo (radius 8) with no
// inner padding, then white 14px button text.
function GoogleDarkSignInButton({ onPressed }: { onPressed: () => void }) {
  return (
    <span className="inline-flex h-12 items-center">
      <button
        type="button"
        onClick={onPressed}
        className="group relative h-9 cursor-pointer overflow-hidden rounded-[2px] bg-[#4285F4] shadow-[0_3px_1px_-2px_rgba(0,0,0,0.2),0_2px_2px_0_rgba(0,0,0,0.14),0_1px_5px_0_rgba(0,0,0,0.12)] transition-shadow duration-200 hover:shadow-[0_2px_4px_-1px_rgba(0,0,0,0.2),0_4px_5px_0_rgba(0,0,0,0.14),0_1px_10px_0_rgba(0,0,0,0.12)] focus-visible:outline-none active:shadow-[0_5px_5px_-3px_rgba(0,0,0,0.2),0_8px_10px_1px_rgba(0,0,0,0.14),0_3px_14px_2px_rgba(0,0,0,0.12)]"
      >
        <span className="pointer-events-none absolute inset-0 transition-colors duration-200 group-hover:bg-white/4 group-focus-visible:bg-white/12 group-active:bg-[#cccccc]/25" />
        <span className="relative flex h-full w-[220px] max-w-full items-center justify-center">
          <span className="shrink-0 overflow-hidden rounded-[8px]">
            {/* assets/logos/google_dark.png: white tile with a 1px blue margin and the Google "G". */}
            <svg viewBox="0 0 36 36" width={36} height={36} aria-hidden="true">
              <rect x="1" y="1" width="34" height="34" rx="2" fill="#fff" />
              <g transform="translate(9 9) scale(0.375)">
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                />
              </g>
            </svg>
          </span>
          <span className="text-[14px] leading-[normal] font-medium tracking-[1.25px] text-white">Sign in with Google</span>
        </span>
      </button>
    </span>
  );
}

export default function SignInPage() {
  const navigate = useNavigate();

  const signIn = async () => {
    const result = await useAuthController.getState().signInWithGoogle();
    if (result != null) {
      console.log(result.displayName);
      void navigate('/HomePage', { replace: true });
      await useDBController.getState().saveNewUserToDB();

      showSnackbar('Hi,' + String(result.displayName), `Signed in as: ${String(result.email)}`);
    } else {
      showSnackbar('Hi,', 'Sign in failed');
    }
  };

  return (
    // Scaffold > Center > Stack(alignment: center). The first Stack child is a full-size Container whose
    // DecorationImage is NetworkImage("") — it never loads, so it paints nothing.
    <div className="relative flex min-h-dvh flex-col bg-[#303030] text-[14px] leading-[normal] text-white">
      <div className="absolute inset-0" aria-hidden="true" />

      <main className="relative flex flex-1 flex-col items-center justify-center">
        <div className="size-[50vw]">
          <img src={asset('assets/BRAINQUIZ.png')} alt="Brain Quiz" className="block size-full rounded-full object-fill" />
        </div>

        <div className="h-5" />

        <p className="text-[19.6px] font-bold">To continue</p>

        {/* <p className="text-[28px]">To continue, Sign in is needed</p> */}
        <GoogleDarkSignInButton onPressed={() => void signIn()} />

        <p>Or</p>

        <ElevatedButton onClick={() => void navigate('/HomePage', { replace: true })}>Play as Guest</ElevatedButton>
      </main>
    </div>
  );
}
