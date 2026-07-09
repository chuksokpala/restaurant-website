'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { galleryService } from '@/services/galleryService';
import Skeleton from '@/components/ui/Skeleton';

export default function GalleryPreview({ limit = 4, showLink = true }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await galleryService.getPublic();
        setItems((data.data || []).slice(0, limit));
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [limit]);

  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: limit }).map((_, i) => (
          <Skeleton key={i} className="aspect-square w-full" />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <p className="text-sm text-dark-500">
        Gallery photos will appear here once uploaded by the restaurant.
        {showLink && (
          <>
            {' '}
            <Link href="/gallery" className="text-brand-600 hover:underline">
              Visit gallery
            </Link>
          </>
        )}
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {items.map((item) => (
        <div key={item._id} className="relative aspect-square overflow-hidden rounded-xl">
          <Image
            src={item.imageUrl}
            alt={item.title}
            fill
            className="object-cover"
            sizes="25vw"
          />
        </div>
      ))}
    </div>
  );
}
