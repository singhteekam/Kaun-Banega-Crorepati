import { Navigate, type RouteObject } from 'react-router';
import { ADMIN_SECTIONS, type AdminSection } from '@/features/admin/sections';
import { ROUTES } from '@/lib/navigation';

const lazyPage = (section: AdminSection) => async () => ({ Component: (await section.load()).default });

/** /admin and one child route per section. Firestore rules, not these routes, are what protect the data. */
export const adminRoute: RouteObject = {
  path: ROUTES.admin,
  lazy: async () => ({ Component: (await import('@/features/admin/pages/AdminLayout')).default }),
  children: [
    ...ADMIN_SECTIONS.map((section): RouteObject =>
      section.path === '' ? { index: true, lazy: lazyPage(section) } : { path: section.path, lazy: lazyPage(section) }
    ),
    { path: '*', element: <Navigate to={ROUTES.admin} replace /> },
  ],
};
