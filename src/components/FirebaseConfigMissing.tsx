import { useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { Check, ClipboardCopy, TriangleAlert } from 'lucide-react';

const code = 'rounded bg-black/30 px-1.5 py-0.5 font-mono';

const FIX_STEPS = [
  <>
    Create <code className={code}>.env.local</code> in the project root, next to{' '}
    <code className={code}>vite.config.ts</code> (not inside <code className={code}>src/</code>).
  </>,
  <>
    Keep the <code className={code}>VITE_</code> prefix on every name and write values without quotes or spaces.
  </>,
  <>Stop and restart the dev server so Vite picks up the change.</>,
];

// Shown instead of a blank page when Firebase cannot start (missing / invalid web config).
export default function FirebaseConfigMissing({ missing, error }: { missing: string[]; error?: string }) {
  const [copied, setCopied] = useState(false);

  async function copyTemplate() {
    try {
      await navigator.clipboard.writeText(missing.map((key) => `${key}=`).join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="flex min-h-dvh items-center justify-center bg-md-scaffold p-4 text-white sm:p-6">
        <motion.section
          role="alert"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="w-full max-w-lg rounded-xl bg-md-dialog p-6 shadow-xl shadow-black/30 sm:p-8"
        >
          <div className="flex items-start gap-3">
            <TriangleAlert aria-hidden className="mt-0.5 size-6 shrink-0 text-md-error" />
            <h1 className="text-xl font-bold leading-tight">Brain Quiz can't connect to Firebase</h1>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-white/80">
            The Firebase web config is missing or invalid. Copy the values from Firebase console → Project settings →
            Your apps into <code className={code}>.env.local</code> in the project root, then restart the dev server.
          </p>

          {missing.length > 0 && (
            <div className="mt-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold">Missing variables:</h2>
                <button
                  type="button"
                  onClick={copyTemplate}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-md-code transition duration-150 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-md-code active:scale-95"
                >
                  {copied ? <Check aria-hidden className="size-4" /> : <ClipboardCopy aria-hidden className="size-4" />}
                  {copied ? 'Copied' : 'Copy names'}
                </button>
              </div>
              <ul className="mt-2 space-y-1.5">
                {missing.map((key) => (
                  <li key={key}>
                    <code className={`${code} text-sm text-md-code`}>{key}</code>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {error && (
            <p className="mt-6 rounded-lg bg-black/30 p-3 font-mono text-xs break-words text-md-error">{error}</p>
          )}

          <div className="mt-6 rounded-lg bg-black/20 p-4">
            <h2 className="text-sm font-semibold">Already filled them in?</h2>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-white/80">
              {FIX_STEPS.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ol>
          </div>
        </motion.section>
      </main>
    </MotionConfig>
  );
}
