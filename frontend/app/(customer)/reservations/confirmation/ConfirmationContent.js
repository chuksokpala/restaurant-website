'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle } from 'lucide-react';

export default function ConfirmationContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id');

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-4 rounded-full bg-green-100 p-4 dark:bg-green-900/30">
        <CheckCircle className="h-10 w-10 text-green-600" aria-hidden />
      </div>
      <h1 className="mb-2 font-display text-2xl font-bold text-dark-900 dark:text-white">
        Reservation Received
      </h1>
      <p className="mb-2 text-dark-500">
        Thank you! We&apos;ve received your booking request and will confirm shortly via email or phone.
      </p>
      {id && (
        <p className="mb-6 text-sm text-dark-400">
          Reference: <span className="font-mono font-medium text-dark-700 dark:text-dark-200">#{id.slice(-8).toUpperCase()}</span>
        </p>
      )}
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">Back to Home</Link>
        <Link href="/menu" className="btn-secondary">Browse Menu</Link>
      </div>
    </div>
  );
}
