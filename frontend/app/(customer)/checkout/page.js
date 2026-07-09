'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import useCartStore from '@/store/cartStore';
import useAuthStore from '@/store/authStore';
import { orderService } from '@/services/orderService';
import { userService } from '@/services/userService';
import { formatCurrency, DELIVERY_FEE } from '@/lib/utils';
import Link from 'next/link';

const checkoutSchema = z.object({
  deliveryAddress: z.string().min(5, 'Delivery address is required'),
  phone: z.string().min(10, 'Valid phone number is required'),
  deliveryInstructions: z.string().max(500).optional(),
});

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getSubtotal, getTotal, clearCart } = useCartStore();
  const { user, isAuthenticated } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [addresses, setAddresses] = useState([]);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      phone: user?.phone || '',
      deliveryAddress: '',
      deliveryInstructions: '',
    },
  });

  useEffect(() => {
    if (!isAuthenticated) return;
    const load = async () => {
      try {
        const { data } = await userService.getAddresses();
        const list = data.data || [];
        setAddresses(list);
        const defaultAddr = list.find((a) => a.isDefault) || list[0];
        if (defaultAddr) setValue('deliveryAddress', defaultAddr.address);
        if (user?.phone) setValue('phone', user.phone);
      } catch {
        // ignore
      }
    };
    load();
  }, [isAuthenticated, user, setValue]);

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
        deliveryInstructions: data.deliveryInstructions || undefined,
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

        <div className="rounded-xl bg-dark-50 p-3 text-sm dark:bg-dark-800">
          <p><span className="text-dark-500">Name:</span> {user?.name}</p>
          <p><span className="text-dark-500">Email:</span> {user?.email}</p>
        </div>

        {addresses.length > 0 && (
          <div>
            <label className="mb-1 block text-sm font-medium">Saved Addresses</label>
            <select
              className="input-field"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) setValue('deliveryAddress', e.target.value);
              }}
              aria-label="Select a saved address"
            >
              <option value="">Select a saved address</option>
              {addresses.map((a) => (
                <option key={a._id} value={a.address}>
                  {a.label}: {a.address}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label htmlFor="checkout-address" className="mb-1 block text-sm font-medium">Delivery Address</label>
          <textarea
            id="checkout-address"
            {...register('deliveryAddress')}
            className="input-field min-h-[80px] resize-none"
            placeholder="Enter your full delivery address"
          />
          {errors.deliveryAddress && (
            <p className="mt-1 text-sm text-red-500">{errors.deliveryAddress.message}</p>
          )}
        </div>
        <div>
          <label htmlFor="checkout-phone" className="mb-1 block text-sm font-medium">Phone Number</label>
          <input
            id="checkout-phone"
            {...register('phone')}
            type="tel"
            className="input-field"
            placeholder="+234 800 000 0000"
          />
          {errors.phone && (
            <p className="mt-1 text-sm text-red-500">{errors.phone.message}</p>
          )}
        </div>
        <div>
          <label htmlFor="checkout-instructions" className="mb-1 block text-sm font-medium">Delivery Instructions (optional)</label>
          <textarea
            id="checkout-instructions"
            {...register('deliveryInstructions')}
            className="input-field min-h-[60px] resize-none"
            placeholder="Gate code, landmark, preferred drop-off..."
          />
        </div>

        <div className="rounded-xl border border-dark-100 p-3 text-sm dark:border-dark-800">
          <p className="font-medium">Payment Method</p>
          <p className="text-dark-500">Card payment via Paystack (secure redirect)</p>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Processing...' : `Pay ${formatCurrency(getTotal())}`}
        </button>
      </form>
    </div>
  );
}
