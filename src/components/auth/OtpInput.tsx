import { useId, useState, type Ref } from 'react';
import { OTP_LENGTH } from '@/lib/signup';
import { cn } from '@/lib/utils';

interface OtpInputProps {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  inputRef: Ref<HTMLInputElement>;
  error?: string;
  disabled?: boolean;
}

/**
 * Six code boxes backed by one real input, so typing, backspace, paste and the phone's
 * "code from Messages / Mail" suggestion all work natively.
 */
export function OtpInput({ label, name, value, onChange, onBlur, inputRef, error, disabled }: OtpInputProps) {
  const id = useId();
  const [focused, setFocused] = useState(false);
  const active = Math.min(value.length, OTP_LENGTH - 1);

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          ref={inputRef}
          name={name}
          value={value}
          disabled={disabled}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={OTP_LENGTH}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-message` : undefined}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, OTP_LENGTH))}
          onFocus={(e) => {
            setFocused(true);
            e.target.setSelectionRange(e.target.value.length, e.target.value.length);
          }}
          onBlur={() => {
            setFocused(false);
            onBlur();
          }}
          className="absolute inset-0 z-10 w-full cursor-text text-base opacity-0 disabled:cursor-not-allowed"
        />
        <div aria-hidden className="grid grid-cols-6 gap-2 sm:gap-3">
          {Array.from({ length: OTP_LENGTH }, (_, i) => {
            const digit = value[i] ?? '';
            const current = focused && i === active && !disabled;
            return (
              <span
                key={i}
                className={cn(
                  'flex h-13 items-center justify-center rounded-xl border border-input bg-card text-2xl font-semibold tabular-nums text-foreground shadow-soft transition-[border-color,box-shadow,transform] duration-150 sm:h-14',
                  digit && 'border-primary/50',
                  current && 'border-ring ring-4 ring-ring/20 motion-safe:-translate-y-0.5',
                  error && 'border-danger',
                  disabled && 'opacity-60'
                )}
              >
                {digit || (current && <span className="h-6 w-0.5 rounded-full bg-primary motion-safe:animate-pulse" />)}
              </span>
            );
          })}
        </div>
      </div>
      {error && (
        <p id={`${id}-message`} role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
