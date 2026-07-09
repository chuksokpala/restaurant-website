'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  DollarSign, ShoppingBag, Clock, CheckCircle, XCircle, Package,
} from 'lucide-react';
import { orderService } from '@/services/orderService';
import { menuService } from '@/services/menuService';
import { formatCurrency, formatDate } from '@/lib/utils';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

function StatCard({ icon: Icon, label, value, color, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="rounded-2xl border border-dark-800 bg-dark-900 p-5"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-sm text-dark-400">{label}</p>
        <div className={`shrink-0 rounded-xl p-2.5 ${color}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="break-words text-xl font-bold leading-tight text-white sm:text-2xl">
        {value}
      </p>
    </motion.div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [inventory, setInventory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, invRes] = await Promise.all([
          orderService.getDashboardStats(),
          menuService.getInventory(),
        ]);
        setStats(statsRes.data.data);
        setInventory(invRes.data.data);
      } catch {
        // handle error
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner size="lg" className="min-h-[60vh]" />;
  if (!stats) return <p className="text-dark-400">Failed to load dashboard</p>;

  return (
    <div>
      <h1 className="mb-8 font-display text-2xl font-bold text-white">Dashboard</h1>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard icon={DollarSign} label="Total Revenue" value={formatCurrency(stats.totalRevenue)} color="bg-green-500/20 text-green-400" index={0} />
        <StatCard icon={ShoppingBag} label="Today's Orders" value={stats.todayOrders} color="bg-blue-500/20 text-blue-400" index={1} />
        <StatCard icon={Clock} label="Pending" value={stats.pendingOrders} color="bg-yellow-500/20 text-yellow-400" index={2} />
        <StatCard icon={CheckCircle} label="Completed" value={stats.completedOrders} color="bg-green-500/20 text-green-400" index={3} />
        <StatCard icon={XCircle} label="Cancelled" value={stats.cancelledOrders} color="bg-red-500/20 text-red-400" index={4} />
        <StatCard icon={Package} label="Low Stock" value={inventory?.lowStock || 0} color="bg-orange-500/20 text-orange-400" index={5} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-dark-800 bg-dark-900 p-6">
          <h2 className="mb-4 text-lg font-semibold text-white">Recent Orders</h2>
          <div className="space-y-3">
            {stats.recentOrders?.length === 0 ? (
              <p className="text-dark-400">No orders yet</p>
            ) : (
              stats.recentOrders?.map((order) => (
                <div key={order._id} className="flex items-center justify-between rounded-xl bg-dark-800 p-3">
                  <div>
                    <p className="text-sm font-medium text-white">{order.user?.name}</p>
                    <p className="text-xs text-dark-400">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-brand-400">{formatCurrency(order.total)}</p>
                    <p className="text-xs capitalize text-dark-400">{order.orderStatus}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-dark-800 bg-dark-900 p-6">
          <h2 className="mb-4 text-lg font-semibold text-white">Recent Customers</h2>
          <div className="space-y-3">
            {stats.recentCustomers?.length === 0 ? (
              <p className="text-dark-400">No customers yet</p>
            ) : (
              stats.recentCustomers?.map((customer) => (
                <div key={customer._id} className="flex items-center gap-3 rounded-xl bg-dark-800 p-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
                    {customer.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{customer.name}</p>
                    <p className="text-xs text-dark-400">{customer.email}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {inventory && (
        <div className="mt-6 rounded-2xl border border-dark-800 bg-dark-900 p-6">
          <h2 className="mb-4 text-lg font-semibold text-white">Inventory Summary</h2>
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
  );
}
