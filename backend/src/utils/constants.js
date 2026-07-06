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
  [ORDER_STATUSES.PAID]: [ORDER_STATUSES.PREPARING, ORDER_STATUSES.CANCELLED],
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

module.exports = {
  ORDER_STATUSES,
  VALID_TRANSITIONS,
  PAYMENT_STATUSES,
  ROLES,
  MENU_CATEGORIES,
  DELIVERY_FEE,
};
