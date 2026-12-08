import { MotionConfig } from 'motion/react';
import { Outlet } from 'react-router';
import DefaultDialog from '@/components/DefaultDialog';
import Toaster from '@/components/Toaster';

/** Root route: motion settings (honouring prefers-reduced-motion), dialogs and toasts shared by every page. */
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Outlet />
      <DefaultDialog />
      <Toaster />
    </MotionConfig>
  );
}
