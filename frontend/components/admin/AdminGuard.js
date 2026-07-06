'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import useAuthStore from '@/store/authStore';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function AdminGuard({ children }) {
  const router = useRouter();
  const { user, isAuthenticated, fetchProfile } = useAuthStore();

  useEffect(() => {
    const check = async () => {
      const profile = user || (await fetchProfile());
      if (!profile) {
        router.replace('/admin/login');
      } else if (profile.role !== 'admin') {
        router.replace('/');
      }
    };
    check();
  }, [user, fetchProfile, router]);

  if (!isAuthenticated || user?.role !== 'admin') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-dark-950">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return children;
}
