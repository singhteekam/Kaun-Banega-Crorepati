// Shown instead of a blank page when Firebase cannot start (missing / invalid web config).
export default function FirebaseConfigMissing({ missing, error }: { missing: string[]; error?: string }) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#303030] p-6 text-white">
      <div className="w-full max-w-lg rounded-lg bg-[#424242] p-6 shadow-lg sm:p-8">
        <h1 className="text-xl font-bold">Brain Quiz can't connect to Firebase</h1>
        <p className="mt-3 text-sm leading-relaxed text-white/80">
          The Firebase web config is missing or invalid. Copy the values from Firebase console → Project settings →
          Your apps into <code className="rounded bg-black/30 px-1.5 py-0.5">.env.local</code> in the project root, then
          restart the dev server.
        </p>
        {missing.length > 0 && (
          <div className="mt-5">
            <p className="text-sm font-semibold">Missing variables:</p>
            <ul className="mt-2 space-y-1">
              {missing.map((key) => (
                <li key={key}>
                  <code className="rounded bg-black/30 px-1.5 py-0.5 text-sm text-[#80CBC4]">{key}</code>
                </li>
              ))}
            </ul>
          </div>
        )}
        {error && (
          <p className="mt-5 rounded bg-black/30 p-3 font-mono text-xs break-words text-[#EF9A9A]">{error}</p>
        )}
      </div>
    </div>
  );
}
