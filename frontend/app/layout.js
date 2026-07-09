import './globals.css';
import Providers from '@/components/Providers';

export const metadata = {
  title: {
    default: 'Savory Kitchen - Restaurant Menu & Online Ordering',
    template: '%s | Savory Kitchen',
  },
  description:
    'Order delicious meals online from Savory Kitchen. Browse our menu, reserve a table, and enjoy fast delivery in Lagos.',
  openGraph: {
    title: 'Savory Kitchen - Restaurant Menu & Online Ordering',
    description:
      'Chef-crafted dishes, online ordering, table reservations, and fast delivery.',
    type: 'website',
    locale: 'en_NG',
    siteName: 'Savory Kitchen',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Savory Kitchen',
    description: 'Delicious food, delivered fast.',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
