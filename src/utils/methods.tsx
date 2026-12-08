import { back, defaultDialog } from '@/stores/dialog';
import { privacyPolicy, termsAndConditions } from './privacy_policy_and _terms_and_conditions';

const lifelines: [string, string][] = [
  ['i. Audience: ', 'You can take help of Audience.'],
  ['ii. 50:50: ', 'Two incorrect options will be ommited.'],
  ['iii. Phone Help: ', 'You can take phone help.'],
  ['iv. Skip question: ', 'You can skip the current question.'],
];

// MediaQuery width*0.7 / height*0.6 -> 70vw / 60vh. The BuildContext is not needed on the web.
export const showInstruction = () =>
  defaultDialog({
    title: 'Instructions',
    content: (
      <div className="h-[60vh] w-[70vw] overflow-y-auto whitespace-pre-wrap">
        <div>• There are 16 Questions </div>
        <div>• Amount of each question can be seen by opening drawer.</div>
        <div>• There are 4 lifelines.</div>
        <div className="text-[19.2px] font-bold text-[var(--color-md-teal)]">{'\nLifelines'}</div>
        <table className="w-full table-fixed border-collapse">
          <tbody>
            {lifelines.map(([name, text]) => (
              <tr key={name}>
                <td className="p-0 align-top font-bold">{name}</td>
                <td className="p-0 align-top">{text}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div>{'\n• Each lifeline can be used only once.'}</div>
        <div>• User can quit the game anytime. </div>
        <div>• For first 4 questions, there is a timer of 45 seconds. </div>
        <div>• There are two stages. First is at ₹ 10000 and second at ₹ 320000. </div>
        <div>• Amount will be given according to the stage cleared if given wrong answer. </div>
        <div>• If user wants to quit then current winning amount will be given. </div>
      </div>
    ),
    actions: [
      <button
        key="ok"
        type="button"
        className="min-h-9 min-w-16 rounded-[4px] bg-[var(--color-md-teal)] px-4 text-[14px] leading-[normal] font-medium text-white shadow-[0_3px_1px_-2px_rgba(0,0,0,0.2),0_2px_2px_0_rgba(0,0,0,0.14),0_1px_5px_0_rgba(0,0,0,0.12)] transition-[filter,box-shadow] hover:brightness-110 hover:shadow-[0_2px_4px_-1px_rgba(0,0,0,0.2),0_4px_5px_0_rgba(0,0,0,0.14),0_1px_10px_0_rgba(0,0,0,0.12)] focus-visible:brightness-125 focus-visible:outline-none"
        onClick={() => back()}
      >
        OK
      </button>,
    ],
  });

const linkClass =
  'cursor-pointer text-[21px] leading-[normal] text-white underline transition-opacity hover:opacity-80 focus-visible:opacity-80 focus-visible:outline-none';

export function BottomNavBar() {
  return (
    <div className="flex flex-wrap justify-evenly bg-[var(--color-md-indigo)] p-2">
      <button type="button" className={linkClass} onClick={() => void privacyPolicy()}>
        Privacy policy
      </button>
      <button type="button" className={linkClass} onClick={() => void termsAndConditions()}>
        Terms and Conditions
      </button>
    </div>
  );
}

export const bottomNavBar = () => <BottomNavBar />;
