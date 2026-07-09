import Link from 'next/link';
import { UtensilsCrossed, Mail, Phone, MapPin } from 'lucide-react';
import NewsletterForm from '@/components/ui/NewsletterForm';
import { RESTAURANT } from '@/lib/restaurant';

export default function Footer() {
  return (
    <footer className="border-t border-dark-100 bg-dark-900 text-dark-300 dark:border-dark-800">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
                <UtensilsCrossed className="h-5 w-5" aria-hidden />
              </div>
              <span className="font-display text-xl font-bold text-white">
                Savory<span className="text-brand-400">Kitchen</span>
              </span>
            </div>
            <p className="mb-6 max-w-md text-sm leading-relaxed">
              Experience culinary excellence with our handcrafted dishes made from the finest ingredients.
              Order online and enjoy restaurant-quality meals delivered to your door.
            </p>
            <NewsletterForm className="max-w-md" />
          </div>
          <div>
            <h4 className="mb-4 font-semibold text-white">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/menu" className="hover:text-brand-400">Menu</Link></li>
              <li><Link href="/reservations" className="hover:text-brand-400">Reservations</Link></li>
              <li><Link href="/about" className="hover:text-brand-400">About</Link></li>
              <li><Link href="/gallery" className="hover:text-brand-400">Gallery</Link></li>
              <li><Link href="/contact" className="hover:text-brand-400">Contact</Link></li>
              <li><Link href="/orders" className="hover:text-brand-400">My Orders</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-4 font-semibold text-white">Contact</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" aria-hidden />
                {RESTAURANT.address}
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-brand-400" aria-hidden />
                <a href={`tel:${RESTAURANT.phone}`} className="hover:text-brand-400">{RESTAURANT.phone}</a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-brand-400" aria-hidden />
                <a href={`mailto:${RESTAURANT.email}`} className="hover:text-brand-400">{RESTAURANT.email}</a>
              </li>
            </ul>
            <div className="mt-4 flex gap-3">
              {Object.entries(RESTAURANT.socials).map(([name, url]) => (
                <a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm capitalize hover:text-brand-400"
                >
                  {name}
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-8 border-t border-dark-800 pt-8 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} Savory Kitchen. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
