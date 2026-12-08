import { useState } from 'react';
import AppBar from '@/components/AppBar';
import Switch from '@/components/Switch';
import { AuthController } from '@/services/auth_controller';

// Card (dark theme): grey[800], margin 4, radius 4, elevation 1.
const card =
  'm-1 flex items-center justify-between rounded-[4px] bg-[#424242] shadow-[0_2px_1px_-1px_rgba(0,0,0,0.2),0_1px_1px_0_rgba(0,0,0,0.14),0_1px_3px_0_rgba(0,0,0,0.12)]';
// Padding.fromLTRB(14, 8, 10, 0); textScaleFactor 1.3 on 14px; Colors.teal, bold.
const label = 'pt-2 pr-[10px] pl-[14px] text-[18.2px] leading-[normal] font-bold text-[#009688]';

export default function SoundSettings() {
  const [authController] = useState(() => AuthController.to);
  const [isStartupsound, setIsStartupsound] = useState(() => authController.isStartupSound);
  const [isTimersound, setIsTimersound] = useState(() => authController.isTimerSound);
  const [isNewQuessound, setIsNewQuessound] = useState(() => authController.isNewQuesSound);

  return (
    <div className="flex min-h-dvh flex-col bg-[#303030] text-white">
      <AppBar title="Sound Settings" />

      <div className="flex flex-col items-start">
        <div className={`${card} self-stretch`}>
          <p id="startup-sound" className={label}>
            Game startup sound
          </p>
          <Switch
            aria-labelledby="startup-sound"
            value={isStartupsound}
            onChanged={(value) => {
              setIsStartupsound(value);
              authController.setStartupSoundValue(value);
              console.log(value);
            }}
            activeTrackColor="#009688"
            activeColor="#00695C"
          />
        </div>

        <div className={`${card} self-stretch`}>
          <p id="timer-sound" className={label}>
            Timer sound
          </p>
          <Switch
            aria-labelledby="timer-sound"
            value={isTimersound}
            onChanged={(value) => {
              setIsTimersound(value);
              authController.setTimerSoundValue(value);
              console.log(value);
            }}
            activeTrackColor="#009688"
            activeColor="#00695C"
          />
        </div>

        <div className={`${card} self-stretch`}>
          <p id="new-question-sound" className={label}>
            New question sound
          </p>
          <Switch
            aria-labelledby="new-question-sound"
            value={isNewQuessound}
            onChanged={(value) => {
              setIsNewQuessound(value);
              authController.setNewQuesSoundValue(value);
              console.log(value);
            }}
            activeTrackColor="#009688"
            activeColor="#00695C"
          />
        </div>
      </div>
    </div>
  );
}
