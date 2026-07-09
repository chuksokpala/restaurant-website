'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CalendarDays } from 'lucide-react';
import { reservationService } from '@/services/reservationService';
import { formatDate } from '@/lib/utils';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';
import Badge from '@/components/ui/Badge';

const STATUS_OPTIONS = ['pending', 'confirmed', 'seated', 'completed', 'cancelled'];

const STATUS_VARIANT = {
  pending: 'warning',
  confirmed: 'info',
  seated: 'brand',
  completed: 'success',
  cancelled: 'danger',
};

export default function AdminReservationsPage() {
  const [reservations, setReservations] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [updating, setUpdating] = useState(null);

  const fetchData = async () => {
    try {
      const params = filter ? { status: filter } : {};
      const [listRes, statsRes] = await Promise.all([
        reservationService.getAll(params),
        reservationService.getStats(),
      ]);
      setReservations(listRes.data.data || []);
      setStats(statsRes.data.data);
    } catch {
      toast.error('Failed to load reservations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchData();
  }, [filter]);

  const handleStatus = async (id, status) => {
    setUpdating(id);
    try {
      await reservationService.updateStatus(id, status);
      setReservations((prev) =>
        prev.map((r) => (r._id === id ? { ...r, status } : r))
      );
      toast.success('Status updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setUpdating(null);
    }
  };

  if (loading) return <LoadingSpinner size="lg" className="min-h-[60vh]" />;

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-white">Reservations</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="input-field w-auto"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {stats && (
        <div className="mb-8 grid gap-4 sm:grid-cols-4">
          {[
            { label: 'Total', value: stats.total },
            { label: 'Pending', value: stats.pending },
            { label: 'Today', value: stats.todayCount },
            { label: 'Confirmed', value: stats.confirmed },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-dark-800 bg-dark-900 p-4 text-center">
              <p className="text-2xl font-bold text-white">{s.value}</p>
              <p className="text-sm text-dark-400">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {reservations.length === 0 ? (
        <EmptyState icon={CalendarDays} title="No reservations found" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-dark-800">
          <table className="w-full text-sm">
            <thead className="bg-dark-900 text-dark-400">
              <tr>
                <th className="px-4 py-3 text-left">Guest</th>
                <th className="px-4 py-3 text-left">Date & Time</th>
                <th className="px-4 py-3 text-left">Guests</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-800 bg-dark-900/50">
              {reservations.map((r) => (
                <tr key={r._id} className="text-dark-300">
                  <td className="px-4 py-3">
                    <p className="text-white">{r.name}</p>
                    <p className="text-xs text-dark-500">{r.email}</p>
                    <p className="text-xs text-dark-500">{r.phone}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p>{formatDate(r.date).split(',')[0]}</p>
                    <p className="text-xs text-dark-500">{r.time}</p>
                  </td>
                  <td className="px-4 py-3">{r.guests}</td>
                  <td className="px-4 py-3">
                    <Badge variant={STATUS_VARIANT[r.status] || 'default'}>{r.status}</Badge>
                    {r.specialRequests && (
                      <p className="mt-1 max-w-[180px] truncate text-xs text-dark-500" title={r.specialRequests}>
                        {r.specialRequests}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={r.status}
                      onChange={(e) => handleStatus(r._id, e.target.value)}
                      disabled={updating === r._id}
                      className="input-field w-32 text-xs"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
