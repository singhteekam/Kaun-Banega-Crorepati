import { MotionConfig } from 'motion/react';
import { Navigate, Outlet, useLocation } from 'react-router';
import DefaultDialog from '@/components/DefaultDialog';
import Toaster from '@/components/Toaster';

/** Root route: motion settings (honouring prefers-reduced-motion), dialogs and toasts shared by every page. */
export default function App() {
  const location = useLocation();
  const lowercasePath = location.pathname.toLowerCase();

  // Page URLs are always lowercase; a mixed-case link (e.g. /MyResults) is rewritten in place.
  if (location.pathname !== lowercasePath) {
    return <Navigate to={{ ...location, pathname: lowercasePath }} state={location.state} replace />;
  }

  return (
    <MotionConfig reducedMotion="user">
      <Outlet />
      <DefaultDialog />
      <Toaster />
    </MotionConfig>
  );
}
