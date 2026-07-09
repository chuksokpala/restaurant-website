'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { reservationService } from '@/services/reservationService';
import useAuthStore from '@/store/authStore';
import { RESERVATION_TIMES } from '@/lib/restaurant';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email'),
  phone: z.string().min(10, 'Valid phone is required'),
  date: z.string().min(1, 'Date is required'),
  time: z.string().min(1, 'Time is required'),
  guests: z.coerce.number().int().min(1).max(20),
  specialRequests: z.string().max(500).optional(),
});

export default function ReservationPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      guests: 2,
      time: '19:00',
    },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const { data: res } = await reservationService.create(data);
      toast.success('Reservation submitted!');
      router.push(`/reservations/confirmation?id=${res.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reservation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <h1 className="font-display text-3xl font-bold text-dark-900 dark:text-white">
          Reserve a Table
        </h1>
        <p className="mt-2 text-dark-500">
          Book your dining experience at Savory Kitchen
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="res-name" className="mb-1 block text-sm font-medium">Full Name</label>
            <input id="res-name" {...register('name')} className="input-field" />
            {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>}
          </div>
          <div>
            <label htmlFor="res-email" className="mb-1 block text-sm font-medium">Email</label>
            <input id="res-email" type="email" {...register('email')} className="input-field" />
            {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="res-phone" className="mb-1 block text-sm font-medium">Phone</label>
          <input id="res-phone" type="tel" {...register('phone')} className="input-field" />
          {errors.phone && <p className="mt-1 text-sm text-red-500">{errors.phone.message}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="res-date" className="mb-1 block text-sm font-medium">Date</label>
            <input id="res-date" type="date" min={today} {...register('date')} className="input-field" />
            {errors.date && <p className="mt-1 text-sm text-red-500">{errors.date.message}</p>}
          </div>
          <div>
            <label htmlFor="res-time" className="mb-1 block text-sm font-medium">Time</label>
            <select id="res-time" {...register('time')} className="input-field">
              {RESERVATION_TIMES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            {errors.time && <p className="mt-1 text-sm text-red-500">{errors.time.message}</p>}
          </div>
          <div>
            <label htmlFor="res-guests" className="mb-1 block text-sm font-medium">Guests</label>
            <input id="res-guests" type="number" min={1} max={20} {...register('guests')} className="input-field" />
            {errors.guests && <p className="mt-1 text-sm text-red-500">{errors.guests.message}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="res-requests" className="mb-1 block text-sm font-medium">Special Requests</label>
          <textarea
            id="res-requests"
            {...register('specialRequests')}
            className="input-field min-h-[80px] resize-none"
            placeholder="Allergies, occasion, seating preference..."
          />
        </div>

        {!isAuthenticated && (
          <p className="text-sm text-dark-500">
            Tip: <a href="/login" className="text-brand-600 hover:underline">Sign in</a> to manage your reservations later.
          </p>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Submitting...' : 'Confirm Reservation'}
        </button>
      </form>
    </div>
  );
}
