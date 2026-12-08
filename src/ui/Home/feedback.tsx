import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MessageSquare, Send } from 'lucide-react';
import { useNavigate } from 'react-router';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { TextAreaField, TextField } from '@/components/ui/field';
import { PageHeader } from '@/components/ui/page-header';
import { sendFeedback } from '@/lib/api';
import { useAuthController } from '@/services/auth_controller';
import { describeError, showErrorToast, showSnackbar } from '@/stores/snackbar';

const feedbackSchema = z.object({
  feedback: z.string().trim().min(1, 'Please enter some text').max(2000, 'Keep it under 2,000 characters'),
  recomm: z.string().trim().max(500, 'Keep it under 500 characters'),
});
type FeedbackForm = z.infer<typeof feedbackSchema>;

export default function FeedBack() {
  const navigate = useNavigate();
  const user = useAuthController((s) => s.user);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FeedbackForm>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: { feedback: '', recomm: '' },
    reValidateMode: 'onSubmit',
  });

  const submit = async ({ feedback, recomm }: FeedbackForm) => {
    try {
      await sendFeedback(user, feedback, recomm);
      showSnackbar('Feedback sent', 'Thanks! We read every message.', { variant: 'success' });
      void navigate(-1);
    } catch (e) {
      showErrorToast('Feedback not sent', describeError(e), () => void handleSubmit(submit)());
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Feedback" description="Found a wrong answer or have an idea for a new category? Tell us." />
      <Card>
        <CardContent>
          <form noValidate onSubmit={handleSubmit(submit)} className="flex flex-col gap-5">
            <TextAreaField
              label="Feedback"
              placeholder="e.g. Question 7 in Sports and Games has two correct options."
              error={errors.feedback?.message}
              {...register('feedback')}
            />
            <TextField
              label="Any Recommendation?"
              placeholder="e.g. Add a Geography category"
              error={errors.recomm?.message}
              {...register('recomm')}
            />
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <MessageSquare aria-hidden className="size-4" />
                Sending as {user?.displayName ?? 'Guest user'}
              </p>
              <Button type="submit" loading={isSubmitting}>
                {!isSubmitting && <Send aria-hidden />}
                Submit
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
