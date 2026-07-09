'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Heart, Minus, Plus, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';
import { menuService } from '@/services/menuService';
import { reviewService } from '@/services/reviewService';
import { userService } from '@/services/userService';
import useCartStore from '@/store/cartStore';
import useAuthStore from '@/store/authStore';
import { formatCurrency } from '@/lib/utils';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import StarRating from '@/components/ui/StarRating';
import Badge from '@/components/ui/Badge';
import { ErrorState } from '@/components/ui/EmptyState';

export default function MenuDetailPage() {
  const { id } = useParams();
  const [menu, setMenu] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [isFavourite, setIsFavourite] = useState(false);
  const [togglingFav, setTogglingFav] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const { isAuthenticated, isCustomer } = useAuthStore();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [menuRes, reviewRes] = await Promise.all([
          menuService.getById(id),
          reviewService.getByMenu(id),
        ]);
        setMenu(menuRes.data.data);
        setReviews(reviewRes.data.data || []);

        if (isAuthenticated && isCustomer()) {
          const favRes = await userService.getFavourites();
          const favs = favRes.data.data || [];
          setIsFavourite(favs.some((f) => f._id === id));
        }
      } catch {
        setError('Failed to load menu item');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, isAuthenticated, isCustomer]);

  const handleAddToCart = () => {
    if (!menu.available || menu.stockQuantity === 0) {
      toast.error('This item is unavailable');
      return;
    }
    addItem(menu, quantity);
    toast.success(`Added ${quantity} x ${menu.title} to cart`);
  };

  const handleToggleFavourite = async () => {
    if (!isAuthenticated || !isCustomer()) {
      toast.error('Please login as a customer to save favourites');
      return;
    }
    setTogglingFav(true);
    try {
      const { data } = await userService.toggleFavourite(id);
      setIsFavourite(data.data.favourited);
      toast.success(data.data.favourited ? 'Added to favourites' : 'Removed from favourites');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update favourites');
    } finally {
      setTogglingFav(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please login to leave a review');
      return;
    }
    setSubmittingReview(true);
    try {
      const { data } = await reviewService.create({
        menu: id,
        rating: reviewForm.rating,
        comment: reviewForm.comment,
      });
      setReviews([data.data, ...reviews]);
      setReviewForm({ rating: 5, comment: '' });
      toast.success('Review submitted!');
      const menuRes = await menuService.getById(id);
      setMenu(menuRes.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <LoadingSpinner size="lg" className="min-h-[60vh]" />;
  if (error) return <ErrorState message={error} />;
  if (!menu) return <ErrorState message="Menu item not found" />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative aspect-square overflow-hidden rounded-2xl bg-dark-100 dark:bg-dark-800"
        >
          {menu.image?.url ? (
            <Image src={menu.image.url} alt={menu.title} fill className="object-cover" priority />
          ) : (
            <div className="flex h-full items-center justify-center text-8xl">🍽️</div>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="mb-4 flex gap-2">
            {menu.featured && <Badge variant="brand">Featured</Badge>}
            {menu.bestSeller && <Badge variant="warning">Best Seller</Badge>}
            {!menu.available && <Badge variant="danger">Out of Stock</Badge>}
          </div>
          <h1 className="mb-2 font-display text-3xl font-bold text-dark-900 dark:text-white">
            {menu.title}
          </h1>
          <div className="mb-4 flex items-center gap-2">
            <StarRating rating={Math.round(menu.ratingAverage)} readonly />
            <span className="text-sm text-dark-500">
              {menu.ratingAverage?.toFixed(1)} ({menu.ratingCount} reviews)
            </span>
          </div>
          <p className="mb-6 leading-relaxed text-dark-600 dark:text-dark-300">{menu.description}</p>
          <p className="mb-6 text-3xl font-bold text-brand-600">{formatCurrency(menu.price)}</p>
          <p className="mb-6 text-sm text-dark-500">
            Category: <span className="capitalize">{menu.category?.replace('-', ' ')}</span>
            {' · '}
            Stock: {menu.stockQuantity} available
          </p>

          <div className="mb-6 flex items-center gap-4">
            <div className="flex items-center rounded-xl border border-dark-200 dark:border-dark-700">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 hover:bg-dark-50 dark:hover:bg-dark-800"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-12 text-center font-semibold">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(menu.stockQuantity, q + 1))}
                className="p-3 hover:bg-dark-50 dark:hover:bg-dark-800"
                disabled={quantity >= menu.stockQuantity}
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <button
              onClick={handleAddToCart}
              disabled={!menu.available || menu.stockQuantity === 0}
              className="btn-primary flex-1"
            >
              <ShoppingCart className="h-5 w-5" />
              Add to Cart
            </button>
            <button
              type="button"
              onClick={handleToggleFavourite}
              disabled={togglingFav}
              className="btn-secondary"
              aria-label={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
            >
              <Heart className={`h-5 w-5 ${isFavourite ? 'fill-red-500 text-red-500' : ''}`} />
            </button>
          </div>
        </motion.div>
      </div>

      <section className="mt-16">
        <h2 className="mb-6 font-display text-2xl font-bold">Reviews</h2>

        {isAuthenticated && (
          <form onSubmit={handleSubmitReview} className="card mb-8">
            <h3 className="mb-4 font-semibold">Write a Review</h3>
            <div className="mb-4">
              <StarRating
                rating={reviewForm.rating}
                onRate={(r) => setReviewForm({ ...reviewForm, rating: r })}
              />
            </div>
            <textarea
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              placeholder="Share your experience..."
              className="input-field mb-4 min-h-[100px] resize-none"
              required
            />
            <button type="submit" disabled={submittingReview} className="btn-primary">
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}

        <div className="space-y-4">
          {reviews.length === 0 ? (
            <p className="text-dark-500">No reviews yet. Be the first to review!</p>
          ) : (
            reviews.map((review) => (
              <div key={review._id} className="card">
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-600">
                      {review.user?.name?.[0]?.toUpperCase()}
                    </div>
                    <span className="font-medium">{review.user?.name}</span>
                  </div>
                  <StarRating rating={review.rating} readonly size="sm" />
                </div>
                <p className="text-dark-600 dark:text-dark-300">{review.comment}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
