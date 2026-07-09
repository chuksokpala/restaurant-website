'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { orderService } from '@/services/orderService';
import useAuthStore from '@/store/authStore';
import { formatCurrency, formatDate, ORDER_STATUS_COLORS } from '@/lib/utils';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';
import { ShoppingBag } from 'lucide-react';

export default function OrdersPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }
    const fetchOrders = async () => {
      try {
        const { data } = await orderService.getMyOrders();
        setOrders(data.data || []);
      } catch {
        toast.error('Failed to load orders');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [isAuthenticated, router]);

  const handleCancel = async (orderId) => {
    const reason = prompt('Please provide a reason for cancellation:');
    if (!reason) return;
    setCancelling(orderId);
    try {
      await orderService.cancel(orderId, reason);
      setOrders(orders.map((o) =>
        o._id === orderId ? { ...o, orderStatus: 'cancelled', cancelReason: reason } : o
      ));
      toast.success('Order cancelled');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel order');
    } finally {
      setCancelling(null);
    }
  };

  if (loading) return <LoadingSpinner size="lg" className="min-h-[60vh]" />;

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="No orders yet"
        description="Start ordering from our delicious menu"
        action={<Link href="/menu" className="btn-primary">Browse Menu</Link>}
      />
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-8 font-display text-3xl font-bold">Order History</h1>
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order._id} className="card">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm text-dark-500">Order #{order._id.slice(-8).toUpperCase()}</p>
                <p className="text-sm text-dark-400">{formatDate(order.createdAt)}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`badge ${ORDER_STATUS_COLORS[order.orderStatus]}`}>
                  {order.orderStatus}
                </span>
                <span className="font-bold text-brand-600">{formatCurrency(order.total)}</span>
              </div>
            </div>
            <div className="mb-4 space-y-1">
              {order.items?.map((item, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span>{item.quantity}x {item.title}</span>
                  <span>{formatCurrency(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href={`/orders/${order._id}`} className="btn-secondary text-sm">
                Track Order
              </Link>
              {order.orderStatus === 'pending' && (
                <button
                  onClick={() => handleCancel(order._id)}
                  disabled={cancelling === order._id}
                  className="btn-danger text-sm"
                >
                  {cancelling === order._id ? 'Cancelling...' : 'Cancel Order'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
