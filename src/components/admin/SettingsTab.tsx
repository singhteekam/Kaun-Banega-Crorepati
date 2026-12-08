import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckboxField, TextAreaField, TextField } from '@/components/ui/field';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/state';
import { useAdminResource } from '@/hooks/useAdminResource';
import { saveAppSettings } from '@/lib/admin-api';
import { fetchAppSettings } from '@/lib/api';
import { DEFAULT_APP_SETTINGS } from '@/lib/types';

const settingsFormSchema = z
  .object({
    announcementActive: z.boolean(),
    announcementTitle: z.string().trim().max(40, 'Keep it under 40 characters'),
    announcementMessage: z.string().trim().max(200, 'Keep it under 200 characters'),
    dailyChallengeEnabled: z.boolean(),
  })
  .refine((s) => !s.announcementActive || s.announcementMessage.length > 0, {
    path: ['announcementMessage'],
    message: 'Write the announcement, or turn it off',
  });
type SettingsForm = z.infer<typeof settingsFormSchema>;

export function SettingsTab() {
  const settings = useAdminResource(fetchAppSettings, [], 'Could not load app settings');
  const { register, handleSubmit, formState: { errors, isSubmitting, isDirty } } = useForm<SettingsForm>({
    resolver: zodResolver(settingsFormSchema),
    values: settings.data ?? DEFAULT_APP_SETTINGS,
  });

  if (settings.loading && !settings.data) {
    return (
      <div role="status" aria-label="Loading settings" className="flex flex-col gap-4">
        <Skeleton className="h-56 rounded-2xl" />
        <Skeleton className="h-28 rounded-2xl" />
      </div>
    );
  }
  if (settings.error) return <ErrorState title="App settings didn’t load" message={settings.error} onRetry={settings.reload} />;

  return (
    <form noValidate onSubmit={handleSubmit((values) => settings.mutate(() => saveAppSettings(values), 'Settings saved', 'Could not save the settings'))} className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Announcement banner</CardTitle>
          <CardDescription>Shown at the top of the home page for every player.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <CheckboxField label="Show the announcement" {...register('announcementActive')} />
          <TextField label="Headline" placeholder="Diwali special:" error={errors.announcementTitle?.message} {...register('announcementTitle')} />
          <TextAreaField label="Message" rows={2} placeholder="Double the fun with the Religion, Culture and Mythology challenge all week." error={errors.announcementMessage?.message} {...register('announcementMessage')} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Daily challenge</CardTitle>
          <CardDescription>A different category every day, the same for every player.</CardDescription>
        </CardHeader>
        <CardContent>
          <CheckboxField label="Show the daily challenge on the home page" {...register('dailyChallengeEnabled')} />
        </CardContent>
      </Card>
      <div className="flex justify-end">
        <Button type="submit" loading={isSubmitting} disabled={!isDirty} className="w-full sm:w-auto">
          {!isSubmitting && <Save aria-hidden />}
          Save settings
        </Button>
      </div>
    </form>
  );
}
