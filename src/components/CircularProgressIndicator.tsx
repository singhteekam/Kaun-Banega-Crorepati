// CircularProgressIndicator (indeterminate, 36px, stroke 4, colorScheme.primary).
export default function CircularProgressIndicator() {
  return (
    <svg
      role="progressbar"
      aria-label="Loading"
      viewBox="0 0 36 36"
      width={36}
      height={36}
      className="animate-spin [animation-duration:1.4s]"
    >
      <circle
        cx={18}
        cy={18}
        r={16}
        fill="none"
        stroke="var(--color-md-teal)"
        strokeWidth={4}
        strokeDasharray="75 101"
      />
    </svg>
  );
}
