// Material 2 Switch (Flutter 2, dark theme, padded tap target): 59x48 box, 33x14 track (radius 7),
// 20px thumb with elevation 1, 200ms toggle, 20px radial reaction on hover/focus/press.
// Inactive (dark): thumb grey[400], track white30.
export default function Switch({
  value,
  onChanged,
  activeColor,
  activeTrackColor,
  'aria-labelledby': labelledBy,
}: {
  value: boolean;
  onChanged: (value: boolean) => void;
  activeColor: string;
  activeTrackColor: string;
  'aria-labelledby'?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      aria-labelledby={labelledBy}
      onClick={() => onChanged(!value)}
      className="group relative h-12 w-[59px] shrink-0 cursor-pointer focus-visible:outline-none"
    >
      <span
        className="absolute top-[17px] left-[13px] h-[14px] w-[33px] rounded-[7px] transition-colors duration-200"
        style={{ backgroundColor: value ? activeTrackColor : 'rgba(255,255,255,0.3)' }}
      />
      <span
        className="absolute top-1 left-0 size-10 transition-transform duration-200"
        style={{ transform: `translateX(${value ? 19 : 0}px)` }}
      >
        <span
          className="absolute inset-0 rounded-full bg-white opacity-0 transition-opacity group-hover:opacity-[0.04] group-focus-visible:opacity-[0.12] group-active:opacity-[0.12]"
          style={value ? { backgroundColor: activeColor } : undefined}
        />
        <span
          className="absolute top-[10px] left-[10px] size-5 rounded-full shadow-[0_2px_1px_-1px_rgba(0,0,0,0.2),0_1px_1px_0_rgba(0,0,0,0.14),0_1px_3px_0_rgba(0,0,0,0.12)] transition-colors duration-200"
          style={{ backgroundColor: value ? activeColor : '#BDBDBD' }}
        />
      </span>
    </button>
  );
}
