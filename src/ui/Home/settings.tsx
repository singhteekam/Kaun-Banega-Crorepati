import { Clock, Monitor, Moon, Music, Sparkles, Sun, type LucideIcon } from 'lucide-react';
import { NotificationSettings } from '@/components/settings/NotificationSettings';
import Switch from '@/components/Switch';
import { Card } from '@/components/ui/card';
import { PageHeader, Section } from '@/components/ui/page-header';
import { cn } from '@/lib/utils';
import { useAuthController } from '@/services/auth_controller';
import { useTheme, type ThemePreference } from '@/stores/theme';

const THEMES: { value: ThemePreference; label: string; icon: LucideIcon }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
];

function SoundRow({ id, icon: Icon, title, description, value, onChanged }: {
  id: string;
  icon: LucideIcon;
  title: string;
  description: string;
  value: boolean;
  onChanged: (value: boolean) => void;
}) {
  return (
    <li className="flex items-center gap-4 p-4 sm:px-6">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground [&_svg]:size-5">
        <Icon aria-hidden />
      </div>
      <div className="min-w-0 flex-1">
        <p id={id} className="font-medium">
          {title}
        </p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Switch aria-labelledby={id} value={value} onChanged={onChanged} />
    </li>
  );
}

export default function Settings() {
  const preference = useTheme((s) => s.preference);
  const setPreference = useTheme((s) => s.setPreference);
  const auth = useAuthController();

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Settings" description="Choose how Brain Quiz looks, sounds and keeps you in the loop." />

      <Section title="Notifications">
        <NotificationSettings />
      </Section>

      <Section title="Appearance" description="System follows your device’s light or dark mode.">
        <div role="radiogroup" aria-label="Theme" className="grid grid-cols-3 gap-2 rounded-2xl border border-border bg-card p-1.5 shadow-soft">
          {THEMES.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={preference === value}
              onClick={() => setPreference(value)}
              className={cn(
                'flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-medium transition-[background-color,color,box-shadow] duration-200 [&_svg]:size-4',
                preference === value
                  ? 'bg-primary-soft text-primary-soft-foreground shadow-soft'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <Icon aria-hidden />
              {label}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Sounds" description="Saved on this device.">
        <Card className="overflow-hidden">
          <ul className="divide-y divide-border">
            <SoundRow
              id="startup-sound"
              icon={Music}
              title="Game startup sound"
              description="The theme tune when a game begins."
              value={auth.isStartupSound}
              onChanged={auth.setStartupSoundValue}
            />
            <SoundRow
              id="timer-sound"
              icon={Clock}
              title="Timer sound"
              description="Ticking while the clock runs down."
              value={auth.isTimerSound}
              onChanged={auth.setTimerSoundValue}
            />
            <SoundRow
              id="new-question-sound"
              icon={Sparkles}
              title="New question sound"
              description="A chime each time a question appears."
              value={auth.isNewQuesSound}
              onChanged={auth.setNewQuesSoundValue}
            />
          </ul>
        </Card>
      </Section>
    </div>
  );
}
