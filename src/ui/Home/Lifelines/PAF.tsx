import AlertDialog from '@/components/AlertDialog';
import ElevatedButton from '@/components/ElevatedButton';

interface PhoneAFriendProps {
  open: boolean;
  onClose: () => void;
  ques?: string;
  opt1?: string;
  opt2?: string;
  opt3?: string;
  opt4?: string;
  answ?: string;
}

// "Phone Help" lifeline dialog: the question, its options and the (probably) correct answer.
// Content: Container(width 100 -> stretched to the dialog, height 400) with a scrolling ListView.
export function PhoneAFriend({ open, onClose, ques, opt1, opt2, opt3, opt4, answ }: PhoneAFriendProps) {
  return (
    <AlertDialog
      open={open}
      onDismiss={onClose}
      backgroundColor="#001718"
      width={280}
      title="Phone Help"
      content={
        <div className="h-[400px] max-h-full w-full overflow-y-auto whitespace-pre-wrap">
          {/* Dart interpolates a null String? as "null". */}
          <div>{`Q : ${ques ?? null}`}</div>
          <div>{`\nA : ${opt1 ?? null}`}</div>
          <div>{`B : ${opt2 ?? null}`}</div>
          <div>{`C : ${opt3 ?? null}`}</div>
          <div>{`D : ${opt4 ?? null}`}</div>
          {/* Divider: 16px tall, 1px dark-theme divider line (white12). */}
          <div className="flex h-4 items-center" role="separator">
            <div className="h-px w-full bg-white/12" />
          </div>
          <div className="rounded-[5px] border-[2.5px] border-[#4CAF50]">
            <div className="p-[3px] text-[19.2px] font-bold text-[#4CAF50]">{'Correct Answer may be: ' + `${answ ?? null}`}</div>
          </div>
        </div>
      }
      actions={<ElevatedButton onClick={onClose}>Ok</ElevatedButton>}
    />
  );
}

export default PhoneAFriend;
