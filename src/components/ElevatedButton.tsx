import type { ReactNode } from 'react';

// Material 2 ElevatedButton (Flutter 2, dark theme, primarySwatch teal): colorScheme.primary background,
// white 14px/500 label with 1.25 letter spacing, min 64x36, radius 4, elevation 2 (4 hover, 8 pressed),
// inside a 48px tap target. `stretch` fills a tight parent height instead (e.g. AppBar actions).
export default function ElevatedButton({
  children,
  onClick,
  stretch = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  stretch?: boolean;
}) {
  return (
    <span className={`inline-flex items-center ${stretch ? 'h-full' : 'h-12'}`}>
      <button
        type="button"
        onClick={onClick}
        disabled={!onClick}
        className={`${stretch ? 'h-full' : 'min-h-9'} min-w-16 cursor-pointer rounded-[4px] bg-[var(--color-md-teal)] px-4 text-[14px] leading-[normal] font-medium tracking-[1.25px] text-white shadow-[0_3px_1px_-2px_rgba(0,0,0,0.2),0_2px_2px_0_rgba(0,0,0,0.14),0_1px_5px_0_rgba(0,0,0,0.12)] transition-[filter,box-shadow] duration-200 hover:brightness-110 hover:shadow-[0_2px_4px_-1px_rgba(0,0,0,0.2),0_4px_5px_0_rgba(0,0,0,0.14),0_1px_10px_0_rgba(0,0,0,0.12)] focus-visible:brightness-125 focus-visible:outline-none active:shadow-[0_5px_5px_-3px_rgba(0,0,0,0.2),0_8px_10px_1px_rgba(0,0,0,0.14),0_3px_14px_2px_rgba(0,0,0,0.12)] disabled:cursor-default disabled:bg-white/12 disabled:text-white/38 disabled:shadow-none disabled:brightness-100`}
      >
        {children}
      </button>
    </span>
  );
}
