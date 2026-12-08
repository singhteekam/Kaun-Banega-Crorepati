import { amount } from './data';

// Icons.chevron_right (Material icon path).
const CHEVRON_RIGHT = 'M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z';

function rowColor(drawerQues: number, index: number): string {
  if (drawerQues == index + 1) return '#4CAF50'; // Colors.green
  if (index == 3 || index == 8) return '#004D40'; // Colors.teal[900]
  if (index == 15) return '#0D47A1'; // Colors.blue[900]
  return '#4DB6AC'; // Colors.teal[300]
}

function trailingText(index: number): string {
  if (index == 13) return '₹ 1 Crore';
  if (index == 14) return '₹ 10 Crores';
  if (index == 15) return '₹ 50 Crores';
  return `₹ ${amount[index]}`;
}

// Prize ladder shown in the GameScreen drawer; the current question is green with a chevron.
// Each row: Padding(4) > coloured Container > one-line ListTile (56px, 16px side padding, 40px min leading, 16px gaps).
export function AmountDrawer({ drawerQues }: { drawerQues: number }) {
  return (
    <ul className="flex flex-col py-0">
      {Array.from({ length: 16 }, (_, index) => {
        const q = index + 1;
        const current = drawerQues == index + 1;
        return (
          <li key={index} className="p-1" aria-current={current ? 'step' : undefined}>
            <div
              className="flex min-h-14 items-center px-4 text-[28px] leading-[normal] text-white"
              style={{ backgroundColor: rowColor(drawerQues, index) }}
            >
              <span className="min-w-10 shrink-0 font-bold">{q}</span>
              <span className="flex min-w-0 flex-1 items-center px-4 text-[16px]">
                {current ? (
                  <svg viewBox="0 0 24 24" width={24} height={24} fill="currentColor" aria-hidden="true">
                    <path d={CHEVRON_RIGHT} />
                  </svg>
                ) : (
                  ' '
                )}
              </span>
              <span className="shrink-0">{trailingText(index)}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default AmountDrawer;
