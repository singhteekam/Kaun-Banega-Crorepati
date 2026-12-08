import type { CSSProperties } from 'react';

// Material elevation 16 (kElevationToShadow[16]).
const elevation16 =
  'shadow-[0_8px_10px_-5px_rgba(0,0,0,0.2),0_16px_24px_2px_rgba(0,0,0,0.14),0_6px_30px_5px_rgba(0,0,0,0.12)]';

// MaterialButton ink in the dark theme: hover white 4%, focus white 12%, highlight/splash 0x40CCCCCC (radius 2 shape).
const materialButtonInk =
  'transition-colors duration-200 group-hover:bg-white/4 group-focus-visible:bg-white/12 group-active:bg-[#cccccc]/25 group-disabled:bg-transparent';

interface CustomButtonProps {
  callback?: () => void;
  text?: string;
}

// Teal-outlined MaterialButton: minWidth 200, height 45 (48px tap target), text 14 × 1.7.
export function CustomButton({ callback, text }: CustomButtonProps) {
  return (
    <div className="p-2">
      <div className="rounded-[10px] border-[2.5px] border-[var(--color-md-teal)]">
        <button
          type="button"
          onClick={callback}
          disabled={!callback}
          className="group flex min-h-12 min-w-[200px] cursor-pointer items-center justify-center rounded-[7.5px] focus-visible:outline-none disabled:cursor-default"
        >
          <span
            className={`flex min-h-[45px] w-full items-center justify-center rounded-[2px] px-4 text-[23.8px] leading-[normal] font-medium tracking-[1.25px] text-[var(--color-md-teal)] ${materialButtonInk}`}
          >
            {text}
          </span>
        </button>
      </div>
    </div>
  );
}

interface CustomButtonOptProps {
  opt?: string;
  color?: CSSProperties['backgroundColor'];
  textColor?: CSSProperties['color'];
  borderColor: CSSProperties['borderColor'];
}

export function CustomButtonOpt({ opt, borderColor, textColor, color }: CustomButtonOptProps) {
  return (
    <div className="p-2">
      <div
        className="w-[85vw] rounded-[5px] border-[2.5px] p-[5px] text-[16.8px] leading-[normal] text-white shadow-[0_1px_5px_0_#000]"
        style={{ borderColor, backgroundColor: color, color: textColor }}
      >
        {opt}
      </div>
    </div>
  );
}

interface OptionsButtonProps {
  optNo?: string;
  option?: string;
}

// MaterialButton with onPressed: null (disabled, no ink) on a teal elevation-16 Material.
export function OptionsButton({ optNo, option }: OptionsButtonProps) {
  return (
    <div className={`inline-flex max-w-full rounded-[8px] bg-[var(--color-md-teal)] ${elevation16}`}>
      <button
        type="button"
        disabled
        className="flex min-h-12 max-w-full min-w-[88px] items-center justify-center"
      >
        <span className="flex min-h-9 w-full items-center justify-center px-4 text-left text-[26.6px] leading-[normal] font-medium tracking-[1.25px] text-white">
          {(optNo ?? '') + (option ?? '')}
        </span>
      </button>
    </div>
  );
}
