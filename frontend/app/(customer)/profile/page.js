'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import useAuthStore from '@/store/authStore';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) router.replace('/login');
  }, [isAuthenticated, router]);

  if (!user) return <LoadingSpinner size="lg" className="min-h-[60vh]" />;

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-8 font-display text-3xl font-bold">My Profile</h1>
      <div className="card">
        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-2xl font-bold text-brand-600 dark:bg-brand-900/30">
            {user.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-semibold">{user.name}</h2>
            <p className="text-dark-500">{user.email}</p>
          </div>
        </div>
        <div className="space-y-4 border-t border-dark-100 pt-6 dark:border-dark-800">
          <div className="flex justify-between">
            <span className="text-dark-500">Role</span>
            <span className="capitalize font-medium">{user.role}</span>
          </div>
          {user.phone && (
            <div className="flex justify-between">
              <span className="text-dark-500">Phone</span>
              <span className="font-medium">{user.phone}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-dark-500">Member Since</span>
            <span className="font-medium">
              {new Date(user.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
        <button onClick={handleLogout} className="btn-danger mt-6 w-full">
          Logout
        </button>
      </div>
    </div>
  );
}
