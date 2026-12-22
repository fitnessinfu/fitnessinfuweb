import '@/styles/coach-studio.css';
import { Toaster } from 'sonner';
import CoachStudioSubnav from '@/components/admin/coach-studio/CoachStudioSubnav';

export const metadata = {
  title: 'Coach Studio | Fitnessinfu Admin Console',
  description: 'Plan, organize, save, and export Strength & Conditioning, Football, and Combined coaching sessions.',
};

export default function CoachStudioLayout({ children }) {
  return (
    <>
      <CoachStudioSubnav />
      {children}
      <Toaster position="bottom-right" richColors theme="dark" />
    </>
  );
}
