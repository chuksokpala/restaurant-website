import { Suspense } from 'react';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import ConfirmationContent from './ConfirmationContent';

export const metadata = {
  title: 'Reservation Confirmed | Savory Kitchen',
  description: 'Your table reservation at Savory Kitchen has been received.',
};

export default function ReservationConfirmationPage() {
  return (
    <Suspense fallback={<LoadingSpinner size="lg" className="min-h-[60vh]" />}>
      <ConfirmationContent />
    </Suspense>
  );
}
