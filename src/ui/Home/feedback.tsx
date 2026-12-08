import { useId, type InputHTMLAttributes } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router';
import { addDoc, collection } from 'firebase/firestore';
import { z } from 'zod';
import AppBar from '@/components/AppBar';
import { auth, db } from '@/lib/firebase';
import { showSnackbar } from '@/stores/snackbar';

// TextFormField validator: value.isEmpty -> 'Please enter some text'. The recommendation field has no validator.
const feedbackSchema = z.object({
  feedback: z.string().min(1, 'Please enter some text'),
  recomm: z.string(),
});
type FeedbackForm = z.infer<typeof feedbackSchema>;

// Dart's DateTime.now().toString(): "yyyy-MM-dd HH:mm:ss.SSS" (local time).
const dartDateTimeString = (d: Date): string => {
  const p = (n: number, w = 2) => String(n).padStart(w, '0');
  return `${p(d.getFullYear(), 4)}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}.${p(d.getMilliseconds(), 3)}`;
};

// Material 2 TextFormField with OutlineInputBorder (dark theme): teal text and label,
// border white 38% (focused tealAccent 2px, error red[700]), label floats onto the border.
function OutlinedTextField({
  label,
  error,
  ...input
}: { label: string; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const errorId = `${id}-error`;
  const borderColor = error
    ? 'border-[#d32f2f] peer-focus:border-[#d32f2f]'
    : 'border-white/38 peer-hover:border-white/50 peer-focus:border-[var(--color-md-teal-accent)]';

  return (
    <div>
      <div className="relative">
        <input
          id={id}
          type="text"
          placeholder=" "
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="peer block h-14 w-full bg-transparent px-3 text-[16px] leading-[normal] tracking-[0.15px] text-[var(--color-md-teal)] caret-[var(--color-md-teal)] outline-none"
          {...input}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-[4px] border transition-colors duration-200 peer-focus:border-2 ${borderColor}`}
        />
        <label
          htmlFor={id}
          className="pointer-events-none absolute top-1/2 left-2 origin-left -translate-y-1/2 bg-[#303030] px-1 text-[16px] leading-[normal] tracking-[0.15px] text-[var(--color-md-teal)] transition-all duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] peer-focus:top-0 peer-focus:text-[12px] peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-[12px]"
        >
          {label}
        </label>
      </div>
      {error && (
        <p id={errorId} className="px-3 pt-2 text-[12px] leading-[normal] tracking-[0.4px] text-[#d32f2f]">
          {error}
        </p>
      )}
    </div>
  );
}

export default function FeedBack() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<FeedbackForm>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: { feedback: '', recomm: '' },
    // Flutter only re-validates when Submit is pressed again.
    reValidateMode: 'onSubmit',
  });

  const sendFeedback = () => {
    const user = auth.currentUser;
    const { feedback, recomm } = getValues();
    void addDoc(collection(db, 'Feedback'), {
      Feedback: feedback,
      'Any Recommendation': recomm,
      Created: dartDateTimeString(new Date()),
      Name: user == null ? 'Guest user' : user.displayName,
      Email: user == null ? 'Guest user' : user.email,
    }).then(() => {
      console.log('Feedback Sent Succesfully');
      void navigate(-1);
      showSnackbar('Feedback sent', '');
    });
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[#303030] text-white">
      <AppBar title="Feedback" />

      <div className="flex-1 overflow-y-auto">
        <form noValidate onSubmit={handleSubmit(sendFeedback)} className="flex flex-col items-stretch p-2">
          <div className="p-2">
            <OutlinedTextField label="Feedback" error={errors.feedback?.message} {...register('feedback')} />
          </div>
          <div className="p-2">
            <OutlinedTextField label="Any Recommendation?" {...register('recomm')} />
          </div>

          <div className="self-center p-2">
            <div className="rounded-[5px] border-[2.5px] border-[var(--color-md-teal)]">
              <div className="bg-[var(--color-md-teal)]">
                <button
                  type="submit"
                  className="group flex min-h-12 min-w-[120px] cursor-pointer items-center justify-center focus-visible:outline-none"
                >
                  <span className="flex min-h-[30px] w-full items-center justify-center rounded-[2px] px-4 text-[23.8px] leading-[normal] font-medium tracking-[1.25px] text-white transition-colors duration-200 group-hover:bg-white/4 group-focus-visible:bg-white/12 group-active:bg-[#cccccc]/25">
                    Submit
                  </span>
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
