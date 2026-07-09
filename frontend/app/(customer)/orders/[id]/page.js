'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { orderService } from '@/services/orderService';
import useAuthStore from '@/store/authStore';
import { formatCurrency, formatDate, ORDER_STATUS_COLORS } from '@/lib/utils';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/EmptyState';
import OrderTimeline from '@/components/orders/OrderTimeline';

export default function OrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }
    const fetchOrder = async () => {
      try {
        const { data } = await orderService.getById(id);
        setOrder(data.data);
      } catch {
        setError('Failed to load order');
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id, isAuthenticated, router]);

  const handleCancel = async () => {
    const reason = prompt('Please provide a reason for cancellation:');
    if (!reason) return;
    setCancelling(true);
    try {
      const { data } = await orderService.cancel(id, reason);
      setOrder(data.data);
      toast.success('Order cancelled');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel order');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <LoadingSpinner size="lg" className="min-h-[60vh]" />;
  if (error || !order) return <ErrorState message={error || 'Order not found'} />;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/orders" className="mb-6 inline-flex items-center gap-2 text-sm text-dark-500 hover:text-brand-600">
        <ArrowLeft className="h-4 w-4" /> Back to orders
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">
            Order #{order._id.slice(-8).toUpperCase()}
          </h1>
          <p className="text-sm text-dark-500">{formatDate(order.createdAt)}</p>
        </div>
        <div className="text-right">
          <span className={`badge ${ORDER_STATUS_COLORS[order.orderStatus]}`}>
            {order.orderStatus}
          </span>
          <p className="mt-2 text-xl font-bold text-brand-600">{formatCurrency(order.total)}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-4 font-semibold">Order Tracking</h2>
          <OrderTimeline status={order.orderStatus} />
        </div>

        <div className="space-y-6">
          <div className="card">
            <h2 className="mb-4 font-semibold">Items</h2>
            <div className="space-y-2">
              {order.items?.map((item, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span>{item.quantity}x {item.title}</span>
                  <span>{formatCurrency(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-1 border-t border-dark-100 pt-4 text-sm dark:border-dark-800">
              <div className="flex justify-between">
                <span className="text-dark-500">Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-500">Delivery Fee</span>
                <span>{formatCurrency(order.deliveryFee)}</span>
              </div>
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span className="text-brand-600">{formatCurrency(order.total)}</span>
              </div>
            </div>
          </div>

          <div className="card space-y-2 text-sm">
            <h2 className="mb-2 font-semibold">Delivery Details</h2>
            <p><span className="text-dark-500">Address:</span> {order.deliveryAddress || '—'}</p>
            <p><span className="text-dark-500">Phone:</span> {order.phone || '—'}</p>
            {order.deliveryInstructions && (
              <p><span className="text-dark-500">Instructions:</span> {order.deliveryInstructions}</p>
            )}
            {order.paymentReference && (
              <p><span className="text-dark-500">Payment Ref:</span> {order.paymentReference}</p>
            )}
          </div>

          {order.orderStatus === 'pending' && (
            <button onClick={handleCancel} disabled={cancelling} className="btn-danger w-full">
              {cancelling ? 'Cancelling...' : 'Cancel Order'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
