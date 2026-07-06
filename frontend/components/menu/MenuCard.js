'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Star, ShoppingCart } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import Badge from '../ui/Badge';
import useCartStore from '@/store/cartStore';
import toast from 'react-hot-toast';

export default function MenuCard({ item, index = 0 }) {
  const addItem = useCartStore((s) => s.addItem);

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (!item.available || item.stockQuantity === 0) {
      toast.error('This item is currently unavailable');
      return;
    }
    addItem(item);
    toast.success(`${item.title} added to cart`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Link href={`/menu/${item._id}`} className="group block">
        <div className="card overflow-hidden p-0 transition-shadow hover:shadow-lg">
          <div className="relative h-48 overflow-hidden bg-dark-100 dark:bg-dark-800">
            {item.image?.url ? (
              <Image
                src={item.image.url}
                alt={item.title}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-4xl">🍽️</div>
            )}
            <div className="absolute left-3 top-3 flex gap-2">
              {item.featured && <Badge variant="brand">Featured</Badge>}
              {item.bestSeller && <Badge variant="warning">Best Seller</Badge>}
            </div>
            {(!item.available || item.stockQuantity === 0) && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                <Badge variant="danger">Out of Stock</Badge>
              </div>
            )}
          </div>
          <div className="p-4">
            <div className="mb-1 flex items-start justify-between gap-2">
              <h3 className="font-semibold text-dark-900 group-hover:text-brand-600 dark:text-dark-100">
                {item.title}
              </h3>
              <span className="shrink-0 font-bold text-brand-600">
                {formatCurrency(item.price)}
              </span>
            </div>
            <p className="mb-3 line-clamp-2 text-sm text-dark-500 dark:text-dark-400">
              {item.description}
            </p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 text-sm text-dark-500">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span>{item.ratingAverage?.toFixed(1) || '0.0'}</span>
                <span className="text-dark-400">({item.ratingCount || 0})</span>
              </div>
              <button
                onClick={handleAddToCart}
                disabled={!item.available || item.stockQuantity === 0}
                className="flex items-center gap-1 rounded-lg bg-brand-50 px-3 py-1.5 text-sm font-medium text-brand-600 transition-colors hover:bg-brand-100 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-brand-900/20 dark:hover:bg-brand-900/40"
              >
                <ShoppingCart className="h-4 w-4" />
                Add
              </button>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
