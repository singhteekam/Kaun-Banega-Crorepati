import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ExternalLink, FileText, Save, ShieldCheck } from 'lucide-react';
import { z } from 'zod';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TextAreaField, TextField } from '@/components/ui/field';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/state';
import { useAdminResource } from '@/hooks/useAdminResource';
import { saveLegalContent } from '@/lib/admin-api';
import { fetchLegalContent } from '@/lib/api';
import { DEFAULT_LEGAL_CONTENT } from '@/lib/legal';
import { ROUTES } from '@/lib/navigation';

const legalText = (name: string) =>
  z.string().trim().min(200, `The ${name} looks too short. Write at least a few paragraphs.`).max(20_000, 'Keep it under 20,000 characters');

const contentFormSchema = z.object({
  privacyPolicy: legalText('Privacy Policy'),
  terms: legalText('Terms'),
  contactEmail: z.string().trim().toLowerCase().pipe(z.email('Enter a valid e-mail address')),
});
type ContentForm = z.infer<typeof contentFormSchema>;

const FORMAT_HINT = 'Start a line with “## ” for a heading. Leave an empty line between paragraphs.';

export default function ContentPage() {
  const content = useAdminResource(fetchLegalContent, [], 'Could not load the Privacy Policy and Terms');
  const { register, handleSubmit, formState: { errors, isSubmitting, isDirty } } = useForm<ContentForm>({
    resolver: zodResolver(contentFormSchema),
    values: content.data ?? DEFAULT_LEGAL_CONTENT,
  });

  if (content.loading && !content.data) {
    return (
      <div role="status" aria-label="Loading content" className="flex flex-col gap-4">
        <Skeleton className="h-36 rounded-2xl" />
        <Skeleton className="h-96 rounded-2xl" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }
  if (content.error) return <ErrorState title="Content didn’t load" message={content.error} onRetry={content.reload} />;

  const updated = content.data?.updatedAt?.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={handleSubmit((values) => content.mutate(() => saveLegalContent(values), 'Privacy Policy and Terms saved', 'Could not save the content', `Contact ${values.contactEmail}`))}
    >
      <Card>
        <CardHeader>
          <CardTitle>Contact</CardTitle>
          <CardDescription>{updated ? `Last saved ${updated}.` : 'Players see the built-in text until you save your own.'}</CardDescription>
        </CardHeader>
        <CardContent>
          <TextField label="Contact e-mail" type="email" className="sm:max-w-sm" hint="Shown at the end of both pages." error={errors.contactEmail?.message} {...register('contactEmail')} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2"><ShieldCheck aria-hidden className="size-5 text-primary" />Privacy Policy</CardTitle>
            <CardDescription>What Brain Quiz collects and why.</CardDescription>
          </div>
          <ButtonLink to={ROUTES.privacy} target="_blank" variant="outline" size="sm">View in app<ExternalLink aria-hidden /></ButtonLink>
        </CardHeader>
        <CardContent>
          <TextAreaField label="Privacy Policy text" rows={14} hint={FORMAT_HINT} error={errors.privacyPolicy?.message} {...register('privacyPolicy')} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2"><FileText aria-hidden className="size-5 text-primary" />Terms and Conditions</CardTitle>
            <CardDescription>The rules for playing, coins and rewards.</CardDescription>
          </div>
          <ButtonLink to={ROUTES.terms} target="_blank" variant="outline" size="sm">View in app<ExternalLink aria-hidden /></ButtonLink>
        </CardHeader>
        <CardContent>
          <TextAreaField label="Terms text" rows={14} hint={FORMAT_HINT} error={errors.terms?.message} {...register('terms')} />
        </CardContent>
      </Card>
      <div className="sticky bottom-24 z-10 flex justify-end lg:bottom-6">
        <Button type="submit" loading={isSubmitting} disabled={!isDirty} className="w-full shadow-lift sm:w-auto">
          {!isSubmitting && <Save aria-hidden />}
          Save content
        </Button>
      </div>
    </form>
  );
}
