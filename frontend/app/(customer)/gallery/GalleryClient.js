'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { galleryService } from '@/services/galleryService';
import { GALLERY_CATEGORIES, cn } from '@/lib/utils';
import { MenuCardSkeleton } from '@/components/ui/Skeleton';
import EmptyState from '@/components/ui/EmptyState';
import { Images } from 'lucide-react';

const FILTERS = [
  { value: 'all', label: 'All' },
  ...GALLERY_CATEGORIES,
];

export default function GalleryClient() {
  const [filter, setFilter] = useState('all');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = filter === 'all' ? {} : { category: filter };
        const { data } = await galleryService.getPublic(params);
        setItems(data.data || []);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [filter]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <h1 className="font-display text-3xl font-bold text-dark-900 dark:text-white sm:text-4xl">
          Gallery
        </h1>
        <p className="mt-2 text-dark-500">
          Food, interiors, kitchen moments, and celebrations at Savory Kitchen
        </p>
      </div>

      <div className="mb-8 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Gallery filters">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            role="tab"
            aria-selected={filter === f.value}
            onClick={() => setFilter(f.value)}
            className={cn(
              'rounded-xl px-4 py-2 text-sm font-medium transition-colors',
              filter === f.value
                ? 'bg-brand-600 text-white'
                : 'bg-dark-100 text-dark-600 hover:bg-dark-200 dark:bg-dark-800 dark:text-dark-300 dark:hover:bg-dark-700'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <MenuCardSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Images}
          title="No photos yet"
          description="Check back soon — our gallery is being updated"
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <figure
              key={item._id}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl"
            >
              <Image
                src={item.imageUrl}
                alt={item.title}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-sm font-medium text-white">
                {item.title}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}
