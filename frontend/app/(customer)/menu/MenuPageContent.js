'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import MenuCard from '@/components/menu/MenuCard';
import { MenuCardSkeleton } from '@/components/ui/Skeleton';
import EmptyState from '@/components/ui/EmptyState';
import { menuService } from '@/services/menuService';
import { CATEGORIES } from '@/lib/utils';

export default function MenuPageContent() {
  const searchParams = useSearchParams();
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchMenus = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (category) params.category = category;
      if (searchParams.get('featured') === 'true') params.featured = 'true';
      if (searchParams.get('bestSeller') === 'true') params.bestSeller = 'true';

      let res;
      if (search) {
        res = await menuService.search(search, params);
      } else {
        res = await menuService.getAll(params);
      }
      setMenus(res.data.data || []);
      setTotalPages(res.data.meta?.pages || 1);
    } catch {
      setMenus([]);
    } finally {
      setLoading(false);
    }
  }, [page, category, search, searchParams]);

  useEffect(() => {
    fetchMenus();
  }, [fetchMenus]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchMenus();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-dark-900 dark:text-white">Our Menu</h1>
        <p className="mt-2 text-dark-500">Discover our delicious selection of dishes</p>
      </div>

      <div className="mb-8 flex flex-col gap-4 sm:flex-row">
        <form onSubmit={handleSearch} className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-dark-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search dishes..."
            className="input-field pl-10"
          />
        </form>
        <select
          value={category}
          onChange={(e) => { setCategory(e.target.value); setPage(1); }}
          className="input-field sm:w-48"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>{cat.label}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <MenuCardSkeleton key={i} />)}
        </div>
      ) : menus.length === 0 ? (
        <EmptyState title="No dishes found" description="Try adjusting your search or filters" />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {menus.map((item, i) => <MenuCard key={item._id} item={item} index={i} />)}
          </div>
          {totalPages > 1 && (
            <div className="mt-8 flex justify-center gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary">Previous</button>
              <span className="flex items-center px-4 text-sm text-dark-500">Page {page} of {totalPages}</span>
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary">Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
