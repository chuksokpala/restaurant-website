'use client';

import useAuthStore from '@/store/authStore';
import useThemeStore from '@/store/themeStore';
import { Sun, Moon } from 'lucide-react';

export default function AdminSettingsPage() {
  const { user } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();

  return (
    <div>
      <h1 className="mb-8 font-display text-2xl font-bold text-white">Settings</h1>
      <div className="max-w-lg space-y-6">
        <div className="rounded-2xl border border-dark-800 bg-dark-900 p-6">
          <h2 className="mb-4 text-lg font-semibold text-white">Account</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-dark-400">Name</span>
              <span className="text-white">{user?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-400">Email</span>
              <span className="text-white">{user?.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-400">Role</span>
              <span className="capitalize text-white">{user?.role}</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-dark-800 bg-dark-900 p-6">
          <h2 className="mb-4 text-lg font-semibold text-white">Appearance</h2>
          <button onClick={toggleTheme} className="btn-secondary">
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            Switch to {theme === 'dark' ? 'Light' : 'Dark'} Mode
          </button>
        </div>

        <div className="rounded-2xl border border-dark-800 bg-dark-900 p-6">
          <h2 className="mb-4 text-lg font-semibold text-white">Restaurant Info</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-dark-400">Restaurant Name</span>
              <span className="text-white">Savory Kitchen</span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-400">Delivery Fee</span>
              <span className="text-white">₦500</span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-400">Payment Gateway</span>
              <span className="text-white">Paystack</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
