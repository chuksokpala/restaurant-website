'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Mail, Phone, MapPin, MessageCircle } from 'lucide-react';
import { contactService } from '@/services/contactService';
import { RESTAURANT } from '@/lib/restaurant';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email'),
  phone: z.string().optional(),
  subject: z.string().min(3, 'Subject is required'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

export default function ContactPage() {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await contactService.submit(data);
      toast.success('Message sent! We will reply soon.');
      reset();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <h1 className="font-display text-3xl font-bold text-dark-900 dark:text-white sm:text-4xl">
          Contact Us
        </h1>
        <p className="mt-2 text-dark-500">We&apos;d love to hear from you</p>
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="card space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 text-brand-600" aria-hidden />
              <div>
                <p className="font-medium">Address</p>
                <p className="text-sm text-dark-500">{RESTAURANT.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 text-brand-600" aria-hidden />
              <div>
                <p className="font-medium">Phone</p>
                <a href={`tel:${RESTAURANT.phone}`} className="text-sm text-dark-500 hover:text-brand-600">
                  {RESTAURANT.phone}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 text-brand-600" aria-hidden />
              <div>
                <p className="font-medium">Email</p>
                <a href={`mailto:${RESTAURANT.email}`} className="text-sm text-dark-500 hover:text-brand-600">
                  {RESTAURANT.email}
                </a>
              </div>
            </div>
            <a
              href={`https://wa.me/${RESTAURANT.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary w-full"
              aria-label="Chat on WhatsApp"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp Us
            </a>
          </div>

          <div className="overflow-hidden rounded-2xl border border-dark-100 dark:border-dark-800">
            <iframe
              title="Savory Kitchen location map"
              src={RESTAURANT.mapEmbed}
              width="100%"
              height="280"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <div className="flex gap-4">
            {Object.entries(RESTAURANT.socials).map(([name, url]) => (
              <a
                key={name}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-dark-100 px-4 py-2 text-sm font-medium capitalize text-dark-700 hover:bg-brand-50 hover:text-brand-600 dark:bg-dark-800 dark:text-dark-300"
              >
                {name}
              </a>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4">
          <h2 className="font-semibold text-lg">Send a Message</h2>
          <div>
            <label htmlFor="contact-name" className="mb-1 block text-sm font-medium">Name</label>
            <input id="contact-name" {...register('name')} className="input-field" />
            {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>}
          </div>
          <div>
            <label htmlFor="contact-email" className="mb-1 block text-sm font-medium">Email</label>
            <input id="contact-email" type="email" {...register('email')} className="input-field" />
            {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
          </div>
          <div>
            <label htmlFor="contact-phone" className="mb-1 block text-sm font-medium">Phone (optional)</label>
            <input id="contact-phone" type="tel" {...register('phone')} className="input-field" />
          </div>
          <div>
            <label htmlFor="contact-subject" className="mb-1 block text-sm font-medium">Subject</label>
            <input id="contact-subject" {...register('subject')} className="input-field" />
            {errors.subject && <p className="mt-1 text-sm text-red-500">{errors.subject.message}</p>}
          </div>
          <div>
            <label htmlFor="contact-message" className="mb-1 block text-sm font-medium">Message</label>
            <textarea id="contact-message" {...register('message')} className="input-field min-h-[120px] resize-none" />
            {errors.message && <p className="mt-1 text-sm text-red-500">{errors.message.message}</p>}
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}
