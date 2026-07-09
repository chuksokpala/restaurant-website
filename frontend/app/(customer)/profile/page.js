'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Heart, MapPin, Trash2 } from 'lucide-react';
import useAuthStore from '@/store/authStore';
import { userService } from '@/services/userService';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import MenuCard from '@/components/menu/MenuCard';
import EmptyState from '@/components/ui/EmptyState';

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, logout, setUser, fetchProfile } = useAuthStore();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const [favourites, setFavourites] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [addressForm, setAddressForm] = useState({ label: 'Home', address: '', isDefault: false });
  const [loadingExtra, setLoadingExtra] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }
    setForm({ name: user?.name || '', phone: user?.phone || '' });

    const load = async () => {
      try {
        const [favRes, addrRes] = await Promise.all([
          userService.getFavourites(),
          userService.getAddresses(),
        ]);
        setFavourites(favRes.data.data || []);
        setAddresses(addrRes.data.data || []);
      } catch {
        // ignore
      } finally {
        setLoadingExtra(false);
      }
    };
    load();
  }, [isAuthenticated, router, user]);

  if (!user) return <LoadingSpinner size="lg" className="min-h-[60vh]" />;

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await userService.updateProfile(form);
      setUser(data.data.user);
      await fetchProfile();
      toast.success('Profile updated');
      setEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await userService.addAddress(addressForm);
      setAddresses(data.data || []);
      setAddressForm({ label: 'Home', address: '', isDefault: false });
      toast.success('Address saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save address');
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      const { data } = await userService.deleteAddress(id);
      setAddresses(data.data || []);
      toast.success('Address removed');
    } catch {
      toast.error('Failed to remove address');
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-8 font-display text-3xl font-bold">My Profile</h1>

      <div className="card mb-6">
        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-2xl font-bold text-brand-600 dark:bg-brand-900/30">
            {user.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-semibold">{user.name}</h2>
            <p className="text-dark-500">{user.email}</p>
          </div>
        </div>

        {editing ? (
          <form onSubmit={handleSaveProfile} className="space-y-4 border-t border-dark-100 pt-6 dark:border-dark-800">
            <div>
              <label className="mb-1 block text-sm font-medium">Name</label>
              <input
                className="input-field"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Phone</label>
              <input
                className="input-field"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button type="button" onClick={() => setEditing(false)} className="btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4 border-t border-dark-100 pt-6 dark:border-dark-800">
            <div className="flex justify-between">
              <span className="text-dark-500">Phone</span>
              <span className="font-medium">{user.phone || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-500">Member Since</span>
              <span className="font-medium">
                {new Date(user.createdAt).toLocaleDateString()}
              </span>
            </div>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => setEditing(true)} className="btn-secondary">Edit Profile</button>
              <Link href="/orders" className="btn-secondary">My Orders</Link>
              <Link href="/favourites" className="btn-secondary">
                <Heart className="h-4 w-4" /> Favourites
              </Link>
              <button onClick={handleLogout} className="btn-danger">Logout</button>
            </div>
          </div>
        )}
      </div>

      <div className="card mb-6">
        <h3 className="mb-4 flex items-center gap-2 font-semibold">
          <MapPin className="h-4 w-4 text-brand-600" /> Saved Addresses
        </h3>
        {loadingExtra ? (
          <LoadingSpinner />
        ) : (
          <>
            <div className="mb-4 space-y-2">
              {addresses.length === 0 ? (
                <p className="text-sm text-dark-500">No saved addresses yet.</p>
              ) : (
                addresses.map((a) => (
                  <div key={a._id} className="flex items-start justify-between rounded-xl bg-dark-50 p-3 dark:bg-dark-800">
                    <div>
                      <p className="text-sm font-medium">{a.label}{a.isDefault ? ' (Default)' : ''}</p>
                      <p className="text-sm text-dark-500">{a.address}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteAddress(a._id)}
                      className="rounded-lg p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                      aria-label={`Delete ${a.label} address`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={handleAddAddress} className="space-y-3 border-t border-dark-100 pt-4 dark:border-dark-800">
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  className="input-field"
                  placeholder="Label (Home, Work)"
                  value={addressForm.label}
                  onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })}
                  required
                />
                <input
                  className="input-field sm:col-span-2"
                  placeholder="Full address"
                  value={addressForm.address}
                  onChange={(e) => setAddressForm({ ...addressForm, address: e.target.value })}
                  required
                />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={addressForm.isDefault}
                  onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                />
                Set as default
              </label>
              <button type="submit" className="btn-primary">Add Address</button>
            </form>
          </>
        )}
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold">Favourite Meals</h3>
          <Link href="/favourites" className="text-sm text-brand-600 hover:text-brand-700">View all →</Link>
        </div>
        {favourites.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="No favourites yet"
            description="Tap the heart on menu items to save them here"
            action={<Link href="/menu" className="btn-primary">Browse Menu</Link>}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {favourites.slice(0, 3).map((item, i) => (
              <MenuCard key={item._id} item={item} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
