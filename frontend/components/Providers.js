'use client';

import { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';
import useThemeStore from '@/store/themeStore';
import useAuthStore from '@/store/authStore';

export default function Providers({ children }) {
  const initTheme = useThemeStore((s) => s.initTheme);
  const fetchProfile = useAuthStore((s) => s.fetchProfile);

  useEffect(() => {
    initTheme();
    fetchProfile();
  }, [initTheme, fetchProfile]);

  return (
    <>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          className: 'dark:bg-dark-800 dark:text-dark-100',
        }}
      />
    </>
  );
}
