import type { CSSProperties } from 'react';

// Material elevation 16 (kElevationToShadow[16]).
const elevation16 =
  'shadow-[0_8px_10px_-5px_rgba(0,0,0,0.2),0_16px_24px_2px_rgba(0,0,0,0.14),0_6px_30px_5px_rgba(0,0,0,0.12)]';

// MaterialButton ink in the dark theme: hover white 4%, focus white 12%, highlight/splash 0x40CCCCCC (radius 2 shape).
const materialButtonInk =
  'transition-colors duration-200 group-hover:bg-white/4 group-focus-visible:bg-white/12 group-active:bg-[#cccccc]/25 group-disabled:bg-transparent';

interface ButtonsProps {
  callback?: () => void;
  optColor?: CSSProperties['backgroundColor'];
  llType?: boolean;
  fOp1?: string;
  option?: string;
}

export function Buttons({ callback, fOp1, llType, optColor, option }: ButtonsProps) {
  return (
    <div className="p-2">
      <div
        role="button"
        tabIndex={callback ? 0 : undefined}
        onClick={callback}
        onKeyDown={(e) => {
          if (callback && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            callback();
          }
        }}
        className="rounded-[5px] p-[5px] text-[16.8px] leading-[normal] text-white shadow-[0_1px_5px_0_#000] focus-visible:outline-none"
        style={{ backgroundColor: optColor }}
      >
        {llType ? fOp1 : option}
      </div>
    </div>
  );
}

interface CategoryTypeProps {
  categoryType?: string;
  selectedCategoryColor?: CSSProperties['backgroundColor'];
  callback?: () => void;
}

export function CategoryType({ categoryType, selectedCategoryColor, callback }: CategoryTypeProps) {
  return (
    <div className="max-w-full p-2">
      <div
        className={`rounded-[8px] transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] ${elevation16}`}
        style={{ backgroundColor: selectedCategoryColor }}
      >
        <button
          type="button"
          onClick={callback}
          disabled={!callback}
          className="group flex min-h-12 max-w-full min-w-[88px] cursor-pointer items-center justify-center rounded-[8px] focus-visible:outline-none disabled:cursor-default"
        >
          <span
            className={`flex min-h-9 w-full items-center justify-center rounded-[2px] px-4 text-left text-[18.2px] leading-[normal] font-medium tracking-[1.25px] text-white ${materialButtonInk}`}
          >
            {categoryType}
          </span>
        </button>
      </div>
    </div>
  );
}
