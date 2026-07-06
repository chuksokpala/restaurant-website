'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { reviewService } from '@/services/reviewService';
import { formatDate } from '@/lib/utils';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import StarRating from '@/components/ui/StarRating';
import EmptyState from '@/components/ui/EmptyState';
import { Star } from 'lucide-react';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await reviewService.getAll();
        setReviews(data.data || []);
      } catch {
        toast.error('Failed to load reviews');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this review?')) return;
    try {
      await reviewService.delete(id);
      setReviews(reviews.filter((r) => r._id !== id));
      toast.success('Review deleted');
    } catch {
      toast.error('Delete failed');
    }
  };

  if (loading) return <LoadingSpinner size="lg" className="min-h-[60vh]" />;

  return (
    <div>
      <h1 className="mb-8 font-display text-2xl font-bold text-white">Reviews</h1>
      {reviews.length === 0 ? (
        <EmptyState icon={Star} title="No reviews yet" />
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review._id} className="rounded-2xl border border-dark-800 bg-dark-900 p-4">
              <div className="mb-2 flex items-center justify-between">
                <div>
                  <p className="font-medium text-white">{review.user?.name}</p>
                  <p className="text-xs text-dark-400">
                    on {review.menu?.title} · {formatDate(review.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StarRating rating={review.rating} readonly size="sm" />
                  <button onClick={() => handleDelete(review._id)} className="text-sm text-red-400 hover:text-red-300">
                    Delete
                  </button>
                </div>
              </div>
              <p className="text-dark-300">{review.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
