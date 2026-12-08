import { CircleQuestionMark, Divide, Phone, SkipForward, Users } from 'lucide-react';
import { defaultDialog } from '@/stores/dialog';

export const LIFELINES = [
  { name: 'Audience Poll', text: 'See how the studio audience voted.', icon: Users },
  { name: '50:50', text: 'Two incorrect options are removed.', icon: Divide },
  { name: 'Phone Help', text: 'Call a friend who knows their stuff.', icon: Phone },
  { name: 'Flip the question', text: 'Skip to a fresh question at the same level.', icon: SkipForward },
] as const;

const RULES = [
  'There are 16 questions. The prize for each one is on the prize ladder.',
  'The first 4 questions have a 45-second timer.',
  'Safe stages are at ₹10,000 and ₹3,20,000: a wrong answer drops you to the last stage you cleared.',
  'Quit at any time to walk away with your current winnings.',
  'Each lifeline can be used only once.',
];

export const showInstruction = () =>
  defaultDialog({
    title: 'How to play',
    icon: <CircleQuestionMark aria-hidden />,
    size: 'md',
    middleText: 'Answer 16 questions to win ₹50 crore. This game is for entertainment only.',
    textConfirm: 'Let’s play',
    content: (
      <div className="flex flex-col gap-5">
        <ul className="flex list-disc flex-col gap-1.5 pl-5 text-muted-foreground marker:text-primary">
          {RULES.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
        <div>
          <h3 className="mb-3 font-semibold">Lifelines</h3>
          <ul className="grid gap-2 sm:grid-cols-2">
            {LIFELINES.map(({ name, text, icon: Icon }) => (
              <li key={name} className="flex items-start gap-3 rounded-xl bg-muted p-3">
                <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  <span className="block font-medium">{name}</span>
                  <span className="text-muted-foreground">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    ),
  });
