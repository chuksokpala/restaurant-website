'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { menuService } from '@/services/menuService';
import { formatCurrency } from '@/lib/utils';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Badge from '@/components/ui/Badge';

export default function AdminInventoryPage() {
  const [menus, setMenus] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [menuRes, invRes] = await Promise.all([
          menuService.getAll({ limit: 100 }),
          menuService.getInventory(),
        ]);
        setMenus(menuRes.data.data || []);
        setSummary(invRes.data.data);
      } catch {
        toast.error('Failed to load inventory');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleStockUpdate = async (id, stockQuantity) => {
    setUpdating(id);
    try {
      await menuService.updateStock(id, parseInt(stockQuantity, 10));
      const { data } = await menuService.getAll({ limit: 100 });
      setMenus(data.data || []);
      const invRes = await menuService.getInventory();
      setSummary(invRes.data.data);
      toast.success('Stock updated');
    } catch {
      toast.error('Update failed');
    } finally {
      setUpdating(null);
    }
  };

  if (loading) return <LoadingSpinner size="lg" className="min-h-[60vh]" />;

  return (
    <div>
      <h1 className="mb-8 font-display text-2xl font-bold text-white">Inventory</h1>

      {summary && (
        <div className="mb-8 grid gap-4 sm:grid-cols-4">
          {[
            { label: 'Total Items', value: summary.total, color: 'text-white' },
            { label: 'Available', value: summary.available, color: 'text-green-400' },
            { label: 'Out of Stock', value: summary.outOfStock, color: 'text-red-400' },
            { label: 'Low Stock (≤10)', value: summary.lowStock, color: 'text-yellow-400' },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-dark-800 bg-dark-900 p-4 text-center">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-sm text-dark-400">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-dark-800">
        <table className="w-full text-sm">
          <thead className="bg-dark-900 text-dark-400">
            <tr>
              <th className="px-4 py-3 text-left">Item</th>
              <th className="px-4 py-3 text-left">Price</th>
              <th className="px-4 py-3 text-left">Stock</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Update Stock</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dark-800 bg-dark-900/50">
            {menus.map((menu) => (
              <tr key={menu._id} className="text-dark-300">
                <td className="px-4 py-3 font-medium text-white">{menu.title}</td>
                <td className="px-4 py-3">{formatCurrency(menu.price)}</td>
                <td className="px-4 py-3">
                  <span className={menu.stockQuantity <= 10 ? 'text-yellow-400 font-bold' : ''}>
                    {menu.stockQuantity}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={menu.available && menu.stockQuantity > 0 ? 'success' : 'danger'}>
                    {menu.available && menu.stockQuantity > 0 ? 'In Stock' : 'Out of Stock'}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const qty = e.target.stock.value;
                      handleStockUpdate(menu._id, qty);
                    }}
                    className="flex gap-2"
                  >
                    <input
                      name="stock"
                      type="number"
                      defaultValue={menu.stockQuantity}
                      min="0"
                      className="input-field w-20 text-xs"
                    />
                    <button type="submit" disabled={updating === menu._id} className="btn-primary text-xs px-3 py-1">
                      {updating === menu._id ? '...' : 'Update'}
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
