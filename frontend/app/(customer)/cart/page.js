'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import useCartStore from '@/store/cartStore';
import { formatCurrency, DELIVERY_FEE } from '@/lib/utils';
import EmptyState from '@/components/ui/EmptyState';

export default function CartPage() {
  const { items, updateQuantity, removeItem, getSubtotal, getTotal } = useCartStore();
  const subtotal = getSubtotal();
  const total = getTotal();

  if (items.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Your cart is empty"
        description="Browse our menu and add some delicious items"
        action={<Link href="/menu" className="btn-primary">Browse Menu</Link>}
      />
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-8 font-display text-3xl font-bold">Shopping Cart</h1>

      <div className="space-y-4">
        {items.map((item) => (
          <div key={item._id} className="card flex items-center gap-4 p-4">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-dark-100">
              {item.image?.url ? (
                <Image src={item.image.url} alt={item.title} fill className="object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-2xl">🍽️</div>
              )}
            </div>
            <div className="flex-1">
              <h3 className="font-semibold">{item.title}</h3>
              <p className="text-brand-600">{formatCurrency(item.price)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => updateQuantity(item._id, item.quantity - 1)} className="rounded-lg p-1.5 hover:bg-dark-100 dark:hover:bg-dark-800">
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center font-medium">{item.quantity}</span>
              <button onClick={() => updateQuantity(item._id, item.quantity + 1)} className="rounded-lg p-1.5 hover:bg-dark-100 dark:hover:bg-dark-800">
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <p className="w-24 text-right font-semibold">
              {formatCurrency(item.price * item.quantity)}
            </p>
            <button onClick={() => removeItem(item._id)} className="rounded-lg p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="card mt-8">
        <div className="space-y-3">
          <div className="flex justify-between text-dark-600 dark:text-dark-300">
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-dark-600 dark:text-dark-300">
            <span>Delivery Fee</span>
            <span>{formatCurrency(DELIVERY_FEE)}</span>
          </div>
          <div className="border-t border-dark-100 pt-3 dark:border-dark-800">
            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span className="text-brand-600">{formatCurrency(total)}</span>
            </div>
          </div>
        </div>
        <Link href="/checkout" className="btn-primary mt-6 w-full">
          Proceed to Checkout
        </Link>
      </div>
    </div>
  );
}
