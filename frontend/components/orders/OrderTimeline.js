'use client';

import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ORDER_TIMELINE_STEPS } from '@/lib/restaurant';

const STATUS_INDEX = {
  pending: 0,
  paid: 1,
  preparing: 2,
  ready: 3,
  completed: 4,
  cancelled: -1,
};

export default function OrderTimeline({ status }) {
  if (status === 'cancelled') {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-900/20 dark:text-red-400">
        This order was cancelled.
      </div>
    );
  }

  const currentIndex = STATUS_INDEX[status] ?? 0;

  return (
    <ol className="space-y-0" aria-label="Order status timeline">
      {ORDER_TIMELINE_STEPS.map((step, index) => {
        const isComplete = index <= currentIndex;
        const isCurrent = index === currentIndex;

        return (
          <li key={step.key} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold',
                  isComplete
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-dark-200 bg-white text-dark-400 dark:border-dark-700 dark:bg-dark-800'
                )}
                aria-current={isCurrent ? 'step' : undefined}
              >
                {isComplete ? <Check className="h-4 w-4" /> : index + 1}
              </div>
              {index < ORDER_TIMELINE_STEPS.length - 1 && (
                <div
                  className={cn(
                    'w-0.5 flex-1 min-h-[24px]',
                    index < currentIndex ? 'bg-brand-600' : 'bg-dark-200 dark:bg-dark-700'
                  )}
                />
              )}
            </div>
            <div className={cn('pb-6 pt-1', isCurrent && 'font-semibold text-brand-600')}>
              <p className={cn('text-sm', isComplete ? 'text-dark-900 dark:text-white' : 'text-dark-400')}>
                {step.label}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
