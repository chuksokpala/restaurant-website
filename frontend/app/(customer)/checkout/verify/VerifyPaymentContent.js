'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { orderService } from '@/services/orderService';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function VerifyPaymentContent() {
  const searchParams = useSearchParams();
  const reference = searchParams.get('reference') || searchParams.get('trxref');
  const [status, setStatus] = useState('verifying');

  useEffect(() => {
    if (!reference) {
      setStatus('error');
      return;
    }
    const verify = async () => {
      try {
        await orderService.verifyPayment(reference);
        setStatus('success');
        toast.success('Payment successful!');
      } catch {
        setStatus('error');
        toast.error('Payment verification failed');
      }
    };
    verify();
  }, [reference]);

  if (status === 'verifying') {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <LoadingSpinner size="lg" />
        <p className="text-dark-500">Verifying your payment...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      {status === 'success' ? (
        <>
          <div className="mb-4 text-6xl">✅</div>
          <h1 className="mb-2 text-2xl font-bold text-green-600">Payment Successful!</h1>
          <p className="mb-6 text-dark-500">Your order has been placed and a receipt has been sent to your email.</p>
          <Link href="/orders" className="btn-primary">View My Orders</Link>
        </>
      ) : (
        <>
          <div className="mb-4 text-6xl">❌</div>
          <h1 className="mb-2 text-2xl font-bold text-red-600">Payment Failed</h1>
          <p className="mb-6 text-dark-500">Something went wrong with your payment. Please try again.</p>
          <Link href="/cart" className="btn-primary">Back to Cart</Link>
        </>
      )}
    </div>
  );
}
