import { Suspense } from 'react';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import VerifyPaymentContent from './VerifyPaymentContent';

export default function VerifyPaymentPage() {
  return (
    <Suspense fallback={<LoadingSpinner size="lg" className="min-h-[60vh]" />}>
      <VerifyPaymentContent />
    </Suspense>
  );
}
