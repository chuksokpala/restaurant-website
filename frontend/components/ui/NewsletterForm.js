'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { contactService } from '@/services/contactService';

export default function NewsletterForm({ className = '' }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await contactService.subscribe(email);
      toast.success('Thanks for subscribing!');
      setEmail('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Subscription failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`flex flex-col gap-3 sm:flex-row ${className}`}>
      <label htmlFor="newsletter-email" className="sr-only">Email address</label>
      <input
        id="newsletter-email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        placeholder="Enter your email"
        className="input-field flex-1"
        aria-label="Email for newsletter"
      />
      <button type="submit" disabled={loading} className="btn-primary shrink-0">
        {loading ? 'Subscribing...' : 'Subscribe'}
      </button>
    </form>
  );
}
