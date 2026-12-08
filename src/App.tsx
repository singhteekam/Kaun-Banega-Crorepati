import { Outlet } from 'react-router';
import DefaultDialog from '@/components/DefaultDialog';

// MyApp (GetMaterialApp): layout route shared by every page.
export default function App() {
  return (
    <>
      <Outlet />
      <DefaultDialog />
    </>
  );
}
