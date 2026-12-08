import type { LegalContent } from '@/lib/types';

// Privacy Policy and Terms shown on /privacy and /terms until an admin saves their own in Admin → Content.
// Lines starting with "## " are headings; blank lines separate paragraphs.

export const LEGAL_CONTACT_EMAIL = 'singhteekam.in@gmail.com';

const PRIVACY_POLICY = `Brain Quiz is a free general-knowledge game. This policy explains what we collect when you play and how we use it.

## What we collect
When you sign in with Google we store your name, e-mail address and profile photo so your scores appear on the leaderboard. For every finished game we store the amount won, the category, the date and the coins you earned.

## How we use it
Your data powers the leaderboard, your results page, your coin balance and your daily streak. We never sell it and never use it for advertising profiles.

## Notifications
If you turn on notifications, your device token is stored encrypted and is used only to send Brain Quiz announcements. You can turn them off at any time in Settings.

## Deleting your data
Write to us from the e-mail address you play with and we will delete your account, coins and scores within 30 days.`;

const TERMS = `By playing Brain Quiz you agree to these terms.

## Fair play
Play with one account and answer on your own. Accounts that cheat, share answers automatically or abuse other players can be banned.

## Coins and rewards
Coins are earned by playing and have no cash value outside Brain Quiz. Redemption requests are reviewed by our team and can be rejected if a balance was earned unfairly. Coin values and the redeem threshold may change.

## Content
Questions are written for entertainment and education. We work hard to keep them accurate; if you spot a mistake, tell us through the Feedback page.

## Changes
We may update these terms. The date at the top of this page shows when they last changed.`;

export const DEFAULT_LEGAL_CONTENT: LegalContent = {
  privacyPolicy: PRIVACY_POLICY,
  terms: TERMS,
  contactEmail: LEGAL_CONTACT_EMAIL,
};

export type LegalBlock = { kind: 'heading' | 'paragraph'; text: string };

/** Splits stored plain text into headings and paragraphs, so admins never write HTML. */
export function toLegalBlocks(text: string): LegalBlock[] {
  const blocks: LegalBlock[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length > 0) blocks.push({ kind: 'paragraph', text: paragraph.join(' ') });
    paragraph = [];
  };
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (line.startsWith('## ')) {
      flush();
      blocks.push({ kind: 'heading', text: line.slice(3).trim() });
    } else if (line === '') {
      flush();
    } else {
      paragraph.push(line);
    }
  }
  flush();
  return blocks;
}
