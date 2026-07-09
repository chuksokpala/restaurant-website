'use client';

import { useEffect, useState } from 'react';
import { DollarSign, ShoppingBag, Users, TrendingUp } from 'lucide-react';
import { orderService } from '@/services/orderService';
import { menuService } from '@/services/menuService';
import { formatCurrency } from '@/lib/utils';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function AdminReportsPage() {
  const [stats, setStats] = useState(null);
  const [inventory, setInventory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, invRes] = await Promise.all([
          orderService.getDashboardStats(),
          menuService.getInventory(),
        ]);
        setStats(statsRes.data.data);
        setInventory(invRes.data.data);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <LoadingSpinner size="lg" className="min-h-[60vh]" />;
  if (!stats) return <p className="text-dark-400">Failed to load reports</p>;

  const maxRevenue = Math.max(...(stats.monthlyRevenue?.map((d) => d.revenue) || [1]), 1);

  return (
    <div>
      <h1 className="mb-8 font-display text-2xl font-bold text-white">Reports</h1>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: DollarSign, label: 'Total Revenue', value: formatCurrency(stats.totalRevenue), color: 'text-green-400' },
          { icon: ShoppingBag, label: "Today's Orders", value: stats.todayOrders, color: 'text-blue-400' },
          { icon: TrendingUp, label: 'Completed', value: stats.completedOrders, color: 'text-brand-400' },
          { icon: Users, label: 'Cancelled', value: stats.cancelledOrders, color: 'text-red-400' },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-dark-800 bg-dark-900 p-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm text-dark-400">{card.label}</p>
              <card.icon className={`h-5 w-5 ${card.color}`} />
            </div>
            <p className="text-2xl font-bold text-white">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-dark-800 bg-dark-900 p-6">
          <h2 className="mb-6 text-lg font-semibold text-white">Monthly Revenue (by day)</h2>
          {(!stats.monthlyRevenue || stats.monthlyRevenue.length === 0) ? (
            <p className="text-dark-400">No revenue data this month</p>
          ) : (
            <div className="flex h-48 items-end gap-1">
              {stats.monthlyRevenue.map((day) => (
                <div key={day._id} className="group relative flex flex-1 flex-col items-center justify-end">
                  <div
                    className="w-full rounded-t bg-brand-600 transition-all hover:bg-brand-500"
                    style={{ height: `${Math.max((day.revenue / maxRevenue) * 100, 4)}%` }}
                    title={`Day ${day._id}: ${formatCurrency(day.revenue)}`}
                  />
                  <span className="mt-1 text-[10px] text-dark-500">{day._id}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-dark-800 bg-dark-900 p-6">
          <h2 className="mb-6 text-lg font-semibold text-white">Order Status Breakdown</h2>
          <div className="space-y-3">
            {(stats.orderStatusBreakdown || []).map((row) => (
              <div key={row._id} className="flex items-center justify-between rounded-xl bg-dark-800 px-4 py-3">
                <span className="capitalize text-dark-300">{row._id}</span>
                <span className="font-bold text-white">{row.count}</span>
              </div>
            ))}
            {(!stats.orderStatusBreakdown || stats.orderStatusBreakdown.length === 0) && (
              <p className="text-dark-400">No order data yet</p>
            )}
          </div>
        </div>

        {inventory && (
          <div className="rounded-2xl border border-dark-800 bg-dark-900 p-6 lg:col-span-2">
            <h2 className="mb-4 text-lg font-semibold text-white">Inventory Snapshot</h2>
            <div className="grid gap-4 sm:grid-cols-4">
              <div className="rounded-xl bg-dark-800 p-4 text-center">
                <p className="text-2xl font-bold text-white">{inventory.total}</p>
                <p className="text-sm text-dark-400">Total Items</p>
              </div>
              <div className="rounded-xl bg-dark-800 p-4 text-center">
                <p className="text-2xl font-bold text-green-400">{inventory.available}</p>
                <p className="text-sm text-dark-400">Available</p>
              </div>
              <div className="rounded-xl bg-dark-800 p-4 text-center">
                <p className="text-2xl font-bold text-red-400">{inventory.outOfStock}</p>
                <p className="text-sm text-dark-400">Out of Stock</p>
              </div>
              <div className="rounded-xl bg-dark-800 p-4 text-center">
                <p className="text-2xl font-bold text-yellow-400">{inventory.lowStock}</p>
                <p className="text-sm text-dark-400">Low Stock</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
