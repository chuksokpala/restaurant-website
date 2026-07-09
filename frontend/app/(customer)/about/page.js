import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import GalleryPreview from '@/components/gallery/GalleryPreview';

export const metadata = {
  title: 'About Us | Savory Kitchen',
  description:
    'Learn about Savory Kitchen — our story, mission, vision, and the chefs behind every dish.',
  openGraph: {
    title: 'About Us | Savory Kitchen',
    description: 'Our story, mission, and culinary passion.',
  },
};

export default function AboutPage() {
  return (
    <div>
      <section className="relative overflow-hidden bg-dark-900 py-20">
        <div className="absolute inset-0 opacity-40">
          <Image
            src="https://images.unsplash.com/photo-1559339352-11d035aa65de?w=1600&q=80"
            alt="Savory Kitchen restaurant interior"
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-dark-950/70" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">About Savory Kitchen</h1>
          <p className="mx-auto mt-4 max-w-2xl text-dark-300">
            A modern Nigerian restaurant dedicated to bold flavours, warm hospitality, and memorable dining.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <h2 className="mb-4 font-display text-2xl font-bold">Our Story</h2>
              <p className="mb-4 leading-relaxed text-dark-600 dark:text-dark-300">
                Founded in Lagos, Savory Kitchen started as a small kitchen with a big dream —
                to bring restaurant-quality meals to every table, whether you dine in or order online.
              </p>
              <p className="leading-relaxed text-dark-600 dark:text-dark-300">
                Today we combine classic recipes with contemporary technique, sourcing fresh local
                ingredients and crafting dishes that celebrate Nigerian and international cuisine.
              </p>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
              <Image
                src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1000&q=80"
                alt="Guests dining at Savory Kitchen"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-dark-50 py-16 dark:bg-dark-900/50">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-2 sm:px-6 lg:px-8">
          <div className="card">
            <h3 className="mb-3 font-display text-xl font-bold text-brand-600">Mission</h3>
            <p className="text-dark-600 dark:text-dark-300">
              To serve exceptional food with speed, care, and consistency — making every meal
              feel special, from first bite to last.
            </p>
          </div>
          <div className="card">
            <h3 className="mb-3 font-display text-xl font-bold text-brand-600">Vision</h3>
            <p className="text-dark-600 dark:text-dark-300">
              To be Lagos&apos; most loved neighbourhood restaurant and the go-to platform for
              seamless online ordering and table reservations.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-8 text-center font-display text-2xl font-bold">Meet Our Chefs</h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                name: 'Chef Amara Nwosu',
                role: 'Executive Chef',
                image: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=600&q=80',
                bio: 'Leads our kitchen with 15 years of culinary experience across West Africa and Europe.',
              },
              {
                name: 'Chef Tunde Bakare',
                role: 'Pastry Chef',
                image: 'https://images.unsplash.com/photo-1583394293214-28ded15ee548?w=600&q=80',
                bio: 'Creates desserts that balance tradition and modern plating with seasonal ingredients.',
              },
              {
                name: 'Chef Ngozi Adeyemi',
                role: 'Sous Chef',
                image: 'https://images.unsplash.com/photo-1595273675315-9bfd4035b0d9?w=600&q=80',
                bio: 'Specializes in grilled dishes and ensures every plate leaves the pass perfect.',
              },
            ].map((chef) => (
              <div key={chef.name} className="card overflow-hidden p-0">
                <div className="relative h-56">
                  <Image src={chef.image} alt={chef.name} fill className="object-cover" sizes="33vw" />
                </div>
                <div className="p-5">
                  <h3 className="font-semibold text-dark-900 dark:text-white">{chef.name}</h3>
                  <p className="mb-2 text-sm text-brand-600">{chef.role}</p>
                  <p className="text-sm text-dark-500">{chef.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-dark-50 py-16 dark:bg-dark-900/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold">Gallery Preview</h2>
            <Link href="/gallery" className="text-sm font-medium text-brand-600 hover:text-brand-700">
              View full gallery →
            </Link>
          </div>
          <GalleryPreview limit={4} showLink={false} />
          <div className="mt-10 text-center">
            <Link href="/menu" className="btn-primary">
              Explore Our Menu <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
