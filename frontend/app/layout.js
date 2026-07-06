import './globals.css';
import Providers from '@/components/Providers';

export const metadata = {
  title: 'Savory Kitchen - Restaurant Menu & Online Ordering',
  description: 'Order delicious meals online from Savory Kitchen. Browse our menu, place orders, and enjoy fast delivery.',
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
