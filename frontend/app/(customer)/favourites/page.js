'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import useAuthStore from '@/store/authStore';
import { userService } from '@/services/userService';
import MenuCard from '@/components/menu/MenuCard';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';

export default function FavouritesPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }
    const load = async () => {
      try {
        const { data } = await userService.getFavourites();
        setItems(data.data || []);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [isAuthenticated, router]);

  if (loading) return <LoadingSpinner size="lg" className="min-h-[60vh]" />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-8 font-display text-3xl font-bold">Favourite Meals</h1>
      {items.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No favourites yet"
          description="Save meals you love for quick access later"
          action={<Link href="/menu" className="btn-primary">Browse Menu</Link>}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => (
            <MenuCard key={item._id} item={item} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
