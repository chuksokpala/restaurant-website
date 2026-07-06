import Link from 'next/link';
import { UtensilsCrossed, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-dark-100 bg-dark-900 text-dark-300 dark:border-dark-800">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
                <UtensilsCrossed className="h-5 w-5" />
              </div>
              <span className="font-display text-xl font-bold text-white">
                Savory<span className="text-brand-400">Kitchen</span>
              </span>
            </div>
            <p className="max-w-md text-sm leading-relaxed">
              Experience culinary excellence with our handcrafted dishes made from the finest ingredients.
              Order online and enjoy restaurant-quality meals delivered to your door.
            </p>
          </div>
          <div>
            <h4 className="mb-4 font-semibold text-white">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/menu" className="hover:text-brand-400">Menu</Link></li>
              <li><Link href="/orders" className="hover:text-brand-400">My Orders</Link></li>
              <li><Link href="/cart" className="hover:text-brand-400">Cart</Link></li>
              <li><Link href="/login" className="hover:text-brand-400">Login</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-4 font-semibold text-white">Contact</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-brand-400" /> Lagos, Nigeria
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-brand-400" /> +234 800 000 0000
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-brand-400" /> orders@savorykitchen.com
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-dark-800 pt-8 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} Savory Kitchen. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
