import { defaultDialog } from '@/stores/dialog';

export const privacyPolicy = () =>
  defaultDialog({
    title: 'Privacy Policy',
    content: 'Content',
    onCancel: () => null,
  });

export const termsAndConditions = () =>
  defaultDialog({
    title: 'Terms and Conditions',
    content: 'Content',
    onCancel: () => null,
  });
