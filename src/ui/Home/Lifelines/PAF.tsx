import { Phone } from 'lucide-react';
import AlertDialog from '@/components/AlertDialog';
import { Button } from '@/components/ui/button';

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

/** "Phone Help" lifeline: a friend reads the question back and names the answer they think is right. */
export function PhoneAFriend({ open, onClose, ques, opt1, opt2, opt3, opt4, answ }: PhoneAFriendProps) {
  const options = [opt1, opt2, opt3, opt4];
  return (
    <AlertDialog
      open={open}
      onDismiss={onClose}
      icon={<Phone aria-hidden />}
      title="Phone Help"
      description="Your friend picked up on the first ring."
      content={
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl bg-muted p-4">
            <p className="font-medium">{ques}</p>
            <ul className="mt-3 grid gap-1 text-muted-foreground sm:grid-cols-2">
              {options.map((o, i) => (
                <li key={i}>
                  <span className="font-semibold text-foreground">{'ABCD'[i]}:</span> {o}
                </li>
              ))}
            </ul>
          </div>
          <p className="rounded-2xl border border-success/30 bg-success-soft p-4 font-semibold text-success">
            “I’m fairly sure it’s {answ}.”
          </p>
        </div>
      }
      actions={<Button onClick={onClose}>Ok</Button>}
    />
  );
}

export default PhoneAFriend;
