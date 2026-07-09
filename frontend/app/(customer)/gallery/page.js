import GalleryClient from './GalleryClient';

export const metadata = {
  title: 'Gallery',
  description: 'Browse food, interior, kitchen, and event photos from Savory Kitchen.',
  openGraph: {
    title: 'Gallery | Savory Kitchen',
    description: 'A visual tour of our cuisine and restaurant.',
  },
};

export default function GalleryPage() {
  return <GalleryClient />;
}
