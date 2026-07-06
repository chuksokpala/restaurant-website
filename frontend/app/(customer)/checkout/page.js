'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import useCartStore from '@/store/cartStore';
import useAuthStore from '@/store/authStore';
import { orderService } from '@/services/orderService';
import { formatCurrency, DELIVERY_FEE } from '@/lib/utils';
import Link from 'next/link';

const checkoutSchema = z.object({
  deliveryAddress: z.string().min(5, 'Delivery address is required'),
  phone: z.string().min(10, 'Valid phone number is required'),
});

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getSubtotal, getTotal, clearCart } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(checkoutSchema),
  });

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h2 className="mb-4 text-2xl font-bold">Login Required</h2>
        <p className="mb-6 text-dark-500">Please login to proceed with checkout</p>
        <Link href="/login" className="btn-primary">Login</Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h2 className="mb-4 text-2xl font-bold">Cart is Empty</h2>
        <Link href="/menu" className="btn-primary">Browse Menu</Link>
      </div>
    );
  }

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const orderData = {
        items: items.map((item) => ({ menu: item._id, quantity: item.quantity })),
        deliveryAddress: data.deliveryAddress,
        phone: data.phone,
      };
      const { data: res } = await orderService.create(orderData);
      clearCart();
      const paymentUrl = res.data.payment.authorizationUrl;
      if (paymentUrl) {
        window.location.href = paymentUrl;
      } else {
        toast.success('Order created successfully');
        router.push('/orders');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-8 font-display text-3xl font-bold">Checkout</h1>

      <div className="card mb-6">
        <h2 className="mb-4 font-semibold">Order Summary</h2>
        {items.map((item) => (
          <div key={item._id} className="flex justify-between py-2 text-sm">
            <span>{item.quantity}x {item.title}</span>
            <span>{formatCurrency(item.price * item.quantity)}</span>
          </div>
        ))}
        <div className="mt-4 space-y-2 border-t border-dark-100 pt-4 dark:border-dark-800">
          <div className="flex justify-between text-sm">
            <span>Subtotal</span>
            <span>{formatCurrency(getSubtotal())}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Delivery Fee</span>
            <span>{formatCurrency(DELIVERY_FEE)}</span>
          </div>
          <div className="flex justify-between font-bold">
            <span>Total</span>
            <span className="text-brand-600">{formatCurrency(getTotal())}</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4">
        <h2 className="font-semibold">Delivery Details</h2>
        <div>
          <label className="mb-1 block text-sm font-medium">Delivery Address</label>
          <textarea
            {...register('deliveryAddress')}
            className="input-field min-h-[80px] resize-none"
            placeholder="Enter your full delivery address"
          />
          {errors.deliveryAddress && (
            <p className="mt-1 text-sm text-red-500">{errors.deliveryAddress.message}</p>
          )}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Phone Number</label>
          <input
            {...register('phone')}
            type="tel"
            className="input-field"
            placeholder="+234 800 000 0000"
          />
          {errors.phone && (
            <p className="mt-1 text-sm text-red-500">{errors.phone.message}</p>
          )}
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Processing...' : `Pay ${formatCurrency(getTotal())}`}
        </button>
      </form>
    </div>
  );
}
