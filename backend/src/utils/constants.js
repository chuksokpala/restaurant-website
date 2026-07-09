const ORDER_STATUSES = {
  PENDING: 'pending',
  PAID: 'paid',
  PREPARING: 'preparing',
  READY: 'ready',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

const VALID_TRANSITIONS = {
  [ORDER_STATUSES.PENDING]: [ORDER_STATUSES.PAID, ORDER_STATUSES.CANCELLED],
  [ORDER_STATUSES.PAID]: [ORDER_STATUSES.PREPARING],
  [ORDER_STATUSES.PREPARING]: [ORDER_STATUSES.READY],
  [ORDER_STATUSES.READY]: [ORDER_STATUSES.COMPLETED],
  [ORDER_STATUSES.COMPLETED]: [],
  [ORDER_STATUSES.CANCELLED]: [],
};

const PAYMENT_STATUSES = {
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed',
  REFUNDED: 'refunded',
};

const ROLES = {
  ADMIN: 'admin',
  CUSTOMER: 'customer',
};

const MENU_CATEGORIES = [
  'appetizers',
  'main-course',
  'desserts',
  'beverages',
  'sides',
  'specials',
];

const DELIVERY_FEE = 500;

const RESERVATION_STATUSES = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  SEATED: 'seated',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

const OPENING_HOURS = [
  { day: 'Monday', hours: '10:00 AM – 10:00 PM' },
  { day: 'Tuesday', hours: '10:00 AM – 10:00 PM' },
  { day: 'Wednesday', hours: '10:00 AM – 10:00 PM' },
  { day: 'Thursday', hours: '10:00 AM – 11:00 PM' },
  { day: 'Friday', hours: '10:00 AM – 11:00 PM' },
  { day: 'Saturday', hours: '9:00 AM – 11:00 PM' },
  { day: 'Sunday', hours: '9:00 AM – 9:00 PM' },
];

const GALLERY_CATEGORIES = [
  'restaurant',
  'meals',
  'kitchen',
  'chefs',
  'customers',
  'events',
  'interior',
  'exterior',
  'promotions',
];

module.exports = {
  ORDER_STATUSES,
  VALID_TRANSITIONS,
  PAYMENT_STATUSES,
  ROLES,
  MENU_CATEGORIES,
  DELIVERY_FEE,
  RESERVATION_STATUSES,
  OPENING_HOURS,
  GALLERY_CATEGORIES,
};
