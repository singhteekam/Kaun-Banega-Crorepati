import { addDoc, collection } from 'firebase/firestore';
import { useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import AppBar from '@/components/AppBar';
import { auth, db } from '@/lib/firebase';
import { CustomButton, CustomButtonOpt } from '@/utils/custom_button';

/** FinalPage(amount, quesAttempted, finalQues, finalOpt1..4, finalAns, isQuit, category), passed as router state. */
export interface FinalPageState {
  amount: number;
  quesAttempted: number | null;
  finalQues: string[];
  finalOpt1: string[];
  finalOpt2: string[];
  finalOpt3: string[];
  finalOpt4: string[];
  finalAns: string[];
  isQuit: number;
  category: string;
}

const GUEST_IMG = 'https://www.computerhope.com/jargon/g/guest-user.jpg';

// Material elevation 8 (kElevationToShadow[8]).
const elevation8 =
  'shadow-[0_5px_5px_-3px_rgba(0,0,0,0.2),0_8px_10px_1px_rgba(0,0,0,0.14),0_3px_14px_2px_rgba(0,0,0,0.12)]';

const pad2 = (n: number) => n.toString().padStart(2, '0');

// DateTime.now().toIso8601String().substring(0, 10): the local date.
const localDate = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

// The won amount is reduced to the last safe level when the game ended without quitting.
function finalAmount(amount: number, isQuit: number): number {
  if (isQuit == 0) {
    if (amount < 500000000 && amount > 320000) return 320000;
    else if (amount > 10000 && amount < 320000) return 10000;
    else if (amount < 10000) return 0;
  }
  return amount;
}

export default function FinalPage() {
  const state = useLocation().state as FinalPageState | null;
  // Only reachable from GameScreen; opened directly (reload / deep link) there is no game to show.
  if (!state) return <Navigate to="/HomePage" replace />;
  return <FinalPageView {...state} />;
}

function FinalPageView(props: FinalPageState) {
  const { quesAttempted, finalQues, finalOpt1, finalOpt2, finalOpt3, finalOpt4, finalAns, isQuit, category } = props;
  const [amount] = useState(() => finalAmount(props.amount, isQuit));
  const [user] = useState(() => auth.currentUser);
  const saved = useRef(false);

  // initState: getCurrentTime() + initUser(). Guarded so StrictMode does not save the result twice.
  useEffect(() => {
    if (saved.current) return;
    saved.current = true;

    const now = new Date();
    console.log(localDate(now));
    const currTime = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;
    const currDate = localDate(now);

    // FirebaseAuth.instance.currentUser! throws for a signed-out user, so nothing is saved then.
    if (!user) {
      console.error('Null check operator used on a null value');
      return;
    }
    console.log(user.displayName);
    void addDoc(collection(db, 'KBCResults'), {
      Name: user.displayName,
      Amount: amount,
      Time: currTime,
      Date: currDate,
      Email: user.email,
      PhotoURL: user.photoURL,
      Created: new Date(),
      Category: category,
    }).then((value) => console.log(value.id + ' Saved Succesfully to KBCResults'));
  }, [user, amount, category]);

  return (
    <div className="flex min-h-dvh flex-col bg-[#303030] text-white">
      <AppBar title="Brain Quiz" centerTitle />

      <ul className="flex flex-col py-2">
        {finalQues.map((ques, index) => (
          <li key={index} className="p-2">
            <div className="flex flex-col items-start rounded-[5px] bg-[#212121] p-2">
              <CustomButtonOpt
                borderColor="#00796B"
                color="#00796B"
                textColor="#FFFFFF"
                opt={(index + 1).toString() + '. ' + ques}
              />
              <CustomButtonOpt borderColor="#54BAAE" color="#54BAAE" textColor="#FFFFFF" opt={'A. ' + finalOpt1[index]} />
              <CustomButtonOpt borderColor="#54BAAE" color="#54BAAE" textColor="#FFFFFF" opt={'B. ' + finalOpt2[index]} />
              <CustomButtonOpt borderColor="#54BAAE" color="#54BAAE" textColor="#FFFFFF" opt={'C. ' + finalOpt3[index]} />
              <CustomButtonOpt borderColor="#54BAAE" color="#54BAAE" textColor="#FFFFFF" opt={'D. ' + finalOpt4[index]} />
              <CustomButtonOpt borderColor="#4CAF50" color="transparent" textColor="#4CAF50" opt={'Ans: ' + finalAns[index]} />
              {index == finalQues.length - 1 ? (
                <PlayAgain
                  amount={amount}
                  quesAttempted={quesAttempted}
                  imgPath={user != null ? String(user.photoURL) : GUEST_IMG}
                />
              ) : (
                <div className="text-[14px] leading-[normal]">{' '}</div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface PlayAgainProps {
  amount?: number;
  quesAttempted?: number | null;
  imgPath: string;
}

export function PlayAgain({ amount, quesAttempted, imgPath }: PlayAgainProps) {
  const navigate = useNavigate();

  return (
    <div className={`w-[92vw] rounded-[18px] bg-[#262626] p-2 ${elevation8}`}>
      <div className="flex flex-col items-center">
        <div
          role="img"
          aria-label="Profile photo"
          className="size-[30vw] rounded-full border-[3px] border-[#00EAD9] bg-size-[100%_100%] bg-center bg-no-repeat"
          style={{ backgroundImage: `url("${imgPath}")` }}
        />
        <div className="flex flex-col items-center text-center text-[19.6px] leading-[normal]">
          <p>Total Amount: ₹ {String(amount)}</p>
          <p>Questions Attempted: {String(quesAttempted)}</p>
          {/* Get.off(HomePage()) */}
          <CustomButton text="Play Again" callback={() => void navigate('/HomePage', { replace: true })} />
        </div>
      </div>
    </div>
  );
}
