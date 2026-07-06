'use client';

import { useState } from 'react';
import { Star } from 'lucide-react';

export default function StarRating({ rating, onRate, size = 'md', readonly = false }) {
  const [hover, setHover] = useState(0);
  const sizes = { sm: 'h-4 w-4', md: 'h-5 w-5', lg: 'h-6 w-6' };

  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          onClick={() => !readonly && onRate?.(star)}
          onMouseEnter={() => !readonly && setHover(star)}
          onMouseLeave={() => !readonly && setHover(0)}
          className={readonly ? 'cursor-default' : 'cursor-pointer'}
        >
          <Star
            className={`${sizes[size]} transition-colors ${
              star <= (hover || rating)
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-dark-300 dark:text-dark-600'
            }`}
          />
        </button>
      ))}
    </div>
  );
}
