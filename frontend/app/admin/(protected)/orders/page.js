'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { orderService } from '@/services/orderService';
import { formatCurrency, formatDate, ORDER_STATUS_COLORS } from '@/lib/utils';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';
import { ShoppingBag } from 'lucide-react';

const STATUS_OPTIONS = ['pending', 'paid', 'preparing', 'ready', 'completed', 'cancelled'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [updating, setUpdating] = useState(null);

  const fetchOrders = async () => {
    try {
      const params = filter ? { orderStatus: filter } : {};
      const { data } = await orderService.getAll(params);
      setOrders(data.data || []);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, [filter]);

  const handleStatusUpdate = async (orderId, newStatus) => {
    setUpdating(orderId);
    try {
      await orderService.updateStatus(orderId, newStatus);
      setOrders(orders.map((o) => o._id === orderId ? { ...o, orderStatus: newStatus } : o));
      toast.success('Status updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdating(null);
    }
  };

  if (loading) return <LoadingSpinner size="lg" className="min-h-[60vh]" />;

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-white">Orders</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="input-field w-auto"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s} className="capitalize">{s}</option>
          ))}
        </select>
      </div>

      {orders.length === 0 ? (
        <EmptyState icon={ShoppingBag} title="No orders found" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-dark-800">
          <table className="w-full text-sm">
            <thead className="bg-dark-900 text-dark-400">
              <tr>
                <th className="px-4 py-3 text-left">Order ID</th>
                <th className="px-4 py-3 text-left">Customer</th>
                <th className="px-4 py-3 text-left">Items</th>
                <th className="px-4 py-3 text-left">Total</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-800 bg-dark-900/50">
              {orders.map((order) => (
                <tr key={order._id} className="text-dark-300">
                  <td className="px-4 py-3 font-mono text-xs">#{order._id.slice(-8)}</td>
                  <td className="px-4 py-3">
                    <p className="text-white">{order.user?.name}</p>
                    <p className="text-xs text-dark-500">{order.user?.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    {order.items?.map((item, i) => (
                      <span key={i} className="block text-xs">{item.quantity}x {item.title}</span>
                    ))}
                  </td>
                  <td className="px-4 py-3 font-medium text-brand-400">{formatCurrency(order.total)}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${ORDER_STATUS_COLORS[order.orderStatus]}`}>
                      {order.orderStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs">{formatDate(order.createdAt)}</td>
                  <td className="px-4 py-3">
                    <select
                      value={order.orderStatus}
                      onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                      disabled={updating === order._id}
                      className="input-field w-32 text-xs"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
