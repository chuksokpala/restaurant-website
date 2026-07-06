'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, Star, Truck } from 'lucide-react';
import MenuCard from '@/components/menu/MenuCard';
import { MenuCardSkeleton } from '@/components/ui/Skeleton';
import { menuService } from '@/services/menuService';

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featuredRes, bestRes] = await Promise.all([
          menuService.getFeatured(),
          menuService.getBestSellers(),
        ]);
        setFeatured(featuredRes.data.data || []);
        setBestSellers(bestRes.data.data || []);
      } catch {
        // handle silently
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-dark-900 via-dark-800 to-brand-900">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <span className="mb-4 inline-block rounded-full bg-brand-500/20 px-4 py-1.5 text-sm font-medium text-brand-300">
              Welcome to Savory Kitchen
            </span>
            <h1 className="mb-6 font-display text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
              Delicious Food,{' '}
              <span className="text-brand-400">Delivered Fast</span>
            </h1>
            <p className="mb-8 text-lg text-dark-300">
              Explore our curated menu of chef-crafted dishes. Fresh ingredients,
              bold flavors, and seamless online ordering.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/menu" className="btn-primary bg-brand-500 hover:bg-brand-400">
                Browse Menu <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/register" className="btn-secondary border-dark-600 bg-transparent text-white hover:bg-dark-700">
                Create Account
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="border-b border-dark-100 bg-white py-12 dark:border-dark-800 dark:bg-dark-950">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-3 sm:px-6 lg:px-8">
          {[
            { icon: Clock, title: 'Fast Preparation', desc: 'Orders ready in 20-30 minutes' },
            { icon: Star, title: 'Top Rated', desc: '4.8 average customer rating' },
            { icon: Truck, title: 'Quick Delivery', desc: 'Delivered to your doorstep' },
          ].map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              className="flex items-center gap-4"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-600 dark:bg-brand-900/30">
                <item.icon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-dark-900 dark:text-white">{item.title}</h3>
                <p className="text-sm text-dark-500">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-dark-900 dark:text-white">Featured Meals</h2>
              <p className="text-dark-500">Handpicked favorites from our kitchen</p>
            </div>
            <Link href="/menu?featured=true" className="text-sm font-medium text-brand-600 hover:text-brand-700">
              View all →
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => <MenuCardSkeleton key={i} />)
              : featured.map((item, i) => <MenuCard key={item._id} item={item} index={i} />)}
          </div>
          {!loading && featured.length === 0 && (
            <p className="text-center text-dark-500">No featured meals yet. Check back soon!</p>
          )}
        </div>
      </section>

      <section className="bg-dark-50 py-16 dark:bg-dark-900/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-dark-900 dark:text-white">Best Sellers</h2>
              <p className="text-dark-500">Most loved dishes by our customers</p>
            </div>
            <Link href="/menu?bestSeller=true" className="text-sm font-medium text-brand-600 hover:text-brand-700">
              View all →
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => <MenuCardSkeleton key={i} />)
              : bestSellers.map((item, i) => <MenuCard key={item._id} item={item} index={i} />)}
          </div>
        </div>
      </section>
    </>
  );
}
