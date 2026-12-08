import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router';

// Material 2 AppBar (Flutter 2, dark theme): primaryColor grey[900], height 56, elevation 4.
// Shows the back arrow when there is a page to go back to (Navigator.canPop), unless a leading
// widget is given (e.g. the drawer's menu button). `actions` sit at the right end.
export default function AppBar({
  title,
  centerTitle = false,
  leading,
  actions,
}: {
  title: string;
  centerTitle?: boolean;
  leading?: ReactNode;
  actions?: ReactNode;
}) {
  const navigate = useNavigate();
  const canPop =
    leading == null &&
    typeof window !== 'undefined' &&
    ((window.history.state as { idx?: number } | null)?.idx ?? 0) > 0;

  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center bg-[#212121] text-white shadow-[0_2px_4px_-1px_rgba(0,0,0,0.2),0_4px_5px_0_rgba(0,0,0,0.14),0_1px_10px_0_rgba(0,0,0,0.12)]">
      {leading != null && <div className="ml-1 flex">{leading}</div>}
      {canPop && (
        <button
          type="button"
          aria-label="Back"
          title="Back"
          className="ml-1 flex size-12 items-center justify-center rounded-full transition-colors hover:bg-white/4 focus-visible:bg-white/12 focus-visible:outline-none active:bg-white/16"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={24} strokeWidth={2.25} />
        </button>
      )}
      <h1
        className={`${centerTitle ? 'absolute inset-x-16 text-center' : `${canPop || leading != null ? 'pl-5' : 'pl-4'} pr-4`} truncate text-[24px] leading-[normal] font-bold`}
      >
        {title}
      </h1>
      {actions != null && <div className="ml-auto flex">{actions}</div>}
    </header>
  );
}
