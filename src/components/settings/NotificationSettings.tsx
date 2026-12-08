import { useState } from 'react';
import { Bell, BellOff, BellRing, LogIn } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAsync } from '@/hooks/useAsync';
import { disablePush, enablePush, isPushEnabled, pushAvailability, type PushAvailability } from '@/lib/messaging';
import { ROUTES } from '@/lib/navigation';
import { useAuthController } from '@/services/auth_controller';
import { describeError, showErrorToast, showSnackbar } from '@/stores/snackbar';

const UNAVAILABLE: Record<Exclude<PushAvailability, 'ready'>, string> = {
  'not-configured': 'Push notifications are not set up for this site yet.',
  unsupported: 'This browser can’t receive web push. Try Chrome, Edge or Firefox, or add Brain Quiz to your home screen on iPhone.',
  blocked: 'Notifications are blocked for this site. Allow them in your browser’s site settings, then reload this page.',
};

/** The "Enable notifications" opt-in: asks for permission and stores this device's token (encrypted) for the user. */
export function NotificationSettings() {
  const user = useAuthController((s) => s.user);
  const [enabled, setEnabled] = useState(isPushEnabled);
  const [busy, setBusy] = useState(false);
  const availability = useAsync(pushAvailability, [], { errorTitle: 'Could not check notification support' });

  const toggle = async () => {
    if (!user?.email || busy) return;
    setBusy(true);
    try {
      if (enabled) {
        await disablePush(user.email);
        setEnabled(false);
        showSnackbar('Notifications turned off', 'This device will no longer get Brain Quiz notifications.');
      } else {
        await enablePush(user.email);
        setEnabled(true);
        showSnackbar('Notifications enabled', 'We’ll let you know about new quizzes and daily challenges.', { variant: 'success' });
      }
    } catch (e) {
      showErrorToast(enabled ? 'Could not turn off notifications' : 'Could not enable notifications', describeError(e), () => void toggle());
      availability.reload();
    } finally {
      setBusy(false);
    }
  };

  const status = availability.data;

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-soft-foreground [&_svg]:size-5">
            {enabled ? <BellRing aria-hidden /> : <Bell aria-hidden />}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold">Push notifications</h3>
              {enabled && <Badge tone="success">On for this device</Badge>}
            </div>
            {availability.loading ? (
              <Skeleton className="mt-2 h-4 w-60 max-w-full" />
            ) : (
              <p className="mt-1 max-w-prose text-sm text-muted-foreground">
                {!user
                  ? 'Sign in to get a nudge when the daily challenge resets or a new quiz goes live.'
                  : status && status !== 'ready'
                    ? UNAVAILABLE[status]
                    : 'Get a nudge when the daily challenge resets or a new quiz goes live. You can turn this off any time.'}
              </p>
            )}
          </div>
        </div>
        {!user ? (
          <ButtonLink to={ROUTES.signIn}variant="secondary">
            <LogIn aria-hidden />
            Sign in
          </ButtonLink>
        ) : (
          <Button
            variant={enabled ? 'outline' : 'primary'}
            loading={busy}
            disabled={availability.loading || (status !== 'ready' && !enabled)}
            onClick={() => void toggle()}
          >
            {!busy && (enabled ? <BellOff aria-hidden /> : <Bell aria-hidden />)}
            {enabled ? 'Turn off notifications' : 'Enable notifications'}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
