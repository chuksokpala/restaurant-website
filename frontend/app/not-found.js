import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="mb-2 font-display text-6xl font-bold text-brand-600">404</h1>
      <h2 className="mb-4 text-2xl font-semibold">Page Not Found</h2>
      <p className="mb-8 text-dark-500">The page you&apos;re looking for doesn&apos;t exist.</p>
      <Link href="/" className="btn-primary">Go Home</Link>
    </div>
  );
}
