import { useEffect } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck } from 'lucide-react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { ListSkeleton, Skeleton } from '@/components/ui/skeleton';
import { AdminSidebar } from '@/features/admin/components/AdminSidebar';
import { AdminSignIn } from '@/features/admin/components/AdminSignIn';
import { sectionForPath } from '@/features/admin/sections';
import { ROUTES } from '@/lib/navigation';
import { useAuthController } from '@/services/auth_controller';
import { showSnackbar } from '@/stores/snackbar';

const GRID = 'lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8';

/** Signed-in players without the admin role are sent home with a short explanation. */
function RedirectHome() {
  useEffect(() => {
    showSnackbar('Admins only', 'Your account doesn’t have the admin role. Ask an existing admin to give it to you.', { variant: 'error' });
  }, []);
  return <Navigate to={ROUTES.home} replace />;
}

function AdminSkeleton() {
  return (
    <div className={GRID}>
      <Card className="mb-6 p-3 lg:mb-0">
        <Skeleton className="h-11 lg:h-96" />
      </Card>
      <div>
        <Skeleton className="mb-3 h-9 w-48" />
        <Skeleton className="mb-8 h-5 w-72 max-w-full" />
        <ListSkeleton rows={5} label="Checking your access" />
      </div>
    </div>
  );
}

/** /admin: asks signed-out visitors to sign in, checks the admin claim, then renders the sidebar and the current section with its page header. */
export default function AdminLayout() {
  const user = useAuthController((s) => s.user);
  const isAdmin = useAuthController((s) => s.isAdmin);
  const authReady = useAuthController((s) => s.authReady);
  const { pathname } = useLocation();

  if (!authReady) return <AdminSkeleton />;
  if (!user) return <AdminSignIn />;
  if (!isAdmin) return <RedirectHome />;

  const section = sectionForPath(pathname);

  return (
    <div className={GRID}>
      <AdminSidebar />
      <motion.div
        key={section.path}
        className="min-w-0"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
      >
        <PageHeader
          title={section.label}
          description={section.description}
          action={
            <Badge tone="primary" className="max-w-full py-1">
              <ShieldCheck aria-hidden />
              <span className="truncate">{user.email}</span>
            </Badge>
          }
        />
        <Outlet />
      </motion.div>
    </div>
  );
}
