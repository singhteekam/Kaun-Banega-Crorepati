import { motion } from 'motion/react';
import { Users } from 'lucide-react';
import AlertDialog from '@/components/AlertDialog';
import { Button } from '@/components/ui/button';

interface AudiencePollProps {
  open: boolean;
  onClose: () => void;
  op1?: number;
  op2?: number;
  op3?: number;
  op4?: number;
}

/** "Audience Poll" lifeline: bar per option with the share of votes, the tallest highlighted. */
export function AudiencePoll({ open, onClose, op1, op2, op3, op4 }: AudiencePollProps) {
  const votes = [op1, op2, op3, op4].map((v) => Math.max(0, Math.round(v ?? 0)));
  const top = Math.max(...votes);
  const summary = votes.map((v, i) => `${'ABCD'[i]}: ${v}%`).join(', ');

  return (
    <AlertDialog
      open={open}
      onDismiss={onClose}
      icon={<Users aria-hidden />}
      title="Audience"
      description="Here is how the studio audience voted."
      content={
        <div role="img" aria-label={summary} className="flex h-56 items-end justify-around gap-3 rounded-2xl bg-muted px-4 pt-6 pb-3">
          {votes.map((v, i) => (
            <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
              <span className="text-sm font-semibold tabular-nums">{v}%</span>
              <motion.div
                className={v === top ? 'w-full max-w-12 rounded-t-xl bg-gradient-primary' : 'w-full max-w-12 rounded-t-xl bg-primary/30'}
                initial={{ height: 0 }}
                animate={{ height: `${Math.max(v, 2) * 0.8}%` }}
                transition={{ delay: 0.15 + i * 0.08, duration: 0.5, ease: 'easeOut' }}
              />
              <span className="text-sm font-bold text-muted-foreground">{'ABCD'[i]}</span>
            </div>
          ))}
        </div>
      }
      actions={<Button onClick={onClose}>Close</Button>}
    />
  );
}

export default AudiencePoll;
