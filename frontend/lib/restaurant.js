export const RESTAURANT = {
  name: 'Savory Kitchen',
  tagline: 'Delicious Food, Delivered Fast',
  phone: '+234 800 000 0000',
  whatsapp: '2348000000000',
  email: 'orders@savorykitchen.com',
  address: '12 Admiralty Way, Lekki Phase 1, Lagos, Nigeria',
  mapEmbed:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3964.729!2d3.470!3d6.447!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNsKwMjYnNDkuMiJOIDPCsDI4JzEyLjAiRQ!5e0!3m2!1sen!2sng!4v1',
  socials: {
    instagram: 'https://instagram.com',
    facebook: 'https://facebook.com',
    twitter: 'https://twitter.com',
  },
};

export const OPENING_HOURS = [
  { day: 'Monday', hours: '10:00 AM – 10:00 PM' },
  { day: 'Tuesday', hours: '10:00 AM – 10:00 PM' },
  { day: 'Wednesday', hours: '10:00 AM – 10:00 PM' },
  { day: 'Thursday', hours: '10:00 AM – 11:00 PM' },
  { day: 'Friday', hours: '10:00 AM – 11:00 PM' },
  { day: 'Saturday', hours: '9:00 AM – 11:00 PM' },
  { day: 'Sunday', hours: '9:00 AM – 9:00 PM' },
];

export const TESTIMONIALS = [
  {
    name: 'Adaobi Okonkwo',
    role: 'Food Blogger',
    rating: 5,
    comment:
      'The jollof rice is unmatched. Every visit feels like a celebration of Nigerian flavours done right.',
  },
  {
    name: 'Chinedu Eze',
    role: 'Regular Guest',
    rating: 5,
    comment:
      'Fast delivery, hot meals, and the online ordering experience is seamless. My go-to restaurant.',
  },
  {
    name: 'Fatima Bello',
    role: 'Event Planner',
    rating: 5,
    comment:
      'We reserved a table for a birthday dinner and the service was exceptional. Highly recommend.',
  },
];

export const RESERVATION_TIMES = [
  '10:00', '10:30', '11:00', '11:30', '12:00', '12:30',
  '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30', '18:00', '18:30',
  '19:00', '19:30', '20:00', '20:30', '21:00',
];

export const ORDER_TIMELINE_STEPS = [
  { key: 'pending', label: 'Order Received' },
  { key: 'paid', label: 'Payment Confirmed' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'ready', label: 'Ready' },
  { key: 'completed', label: 'Delivered' },
];
