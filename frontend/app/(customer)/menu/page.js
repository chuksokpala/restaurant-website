import { Suspense } from 'react';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import MenuPageContent from './MenuPageContent';

export default function MenuPage() {
  return (
    <Suspense fallback={<LoadingSpinner size="lg" className="min-h-[60vh]" />}>
      <MenuPageContent />
    </Suspense>
  );
}
