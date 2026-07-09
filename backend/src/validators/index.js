const { z } = require('zod');
const { MENU_CATEGORIES, GALLERY_CATEGORIES } = require('../utils/constants');

const coerceBoolean = z.preprocess((val) => {
  if (val === 'true' || val === true || val === '1' || val === 1) return true;
  if (val === 'false' || val === false || val === '0' || val === 0) return false;
  return val;
}, z.boolean());

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(128, 'Password too long'),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

const createMenuSchema = z.object({
  title: z.string().min(2).max(150),
  description: z.string().min(10).max(1000),
  price: z.coerce.number().min(0),
  category: z.enum(MENU_CATEGORIES),
  stockQuantity: z.coerce.number().int().min(0).default(0),
  featured: coerceBoolean.optional().default(false),
  bestSeller: coerceBoolean.optional().default(false),
  available: coerceBoolean.optional().default(true),
});

const updateMenuSchema = createMenuSchema.partial();

const stockUpdateSchema = z.object({
  stockQuantity: z.coerce.number().int().min(0),
});

const toggleSchema = z.object({
  value: coerceBoolean.optional(),
});

const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        menu: z.string().min(1, 'Menu ID is required'),
        quantity: z.coerce.number().int().min(1),
      })
    )
    .min(1, 'Order must have at least one item'),
  deliveryAddress: z.string().min(5, 'Delivery address is required'),
  phone: z.string().min(10, 'Valid phone number is required'),
  deliveryInstructions: z.string().max(500).optional(),
});

const cancelOrderSchema = z.object({
  cancelReason: z.string().min(3, 'Cancel reason is required').max(500),
});

const updateOrderStatusSchema = z.object({
  orderStatus: z.enum(['pending', 'paid', 'preparing', 'ready', 'completed', 'cancelled']),
});

const createReviewSchema = z.object({
  menu: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().min(3).max(500),
});

const updateReviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5).optional(),
  comment: z.string().min(3).max(500).optional(),
});

const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  phone: z.string().optional(),
});

const createReservationSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().min(10),
  date: z.string().min(1, 'Date is required'),
  time: z.string().min(1, 'Time is required'),
  guests: z.coerce.number().int().min(1).max(20),
  specialRequests: z.string().max(500).optional(),
});

const updateReservationStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'seated', 'completed', 'cancelled']),
});

const contactSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().optional(),
  subject: z.string().min(3).max(200),
  message: z.string().min(10).max(2000),
});

const newsletterSchema = z.object({
  email: z.string().email('Invalid email address'),
});

const addressSchema = z.object({
  label: z.string().min(1).max(50).default('Home'),
  address: z.string().min(5).max(300),
  isDefault: coerceBoolean.optional().default(false),
});

const createGallerySchema = z.object({
  title: z.string().min(2).max(150).optional(),
  description: z.string().max(500).optional().default(''),
  category: z.enum(GALLERY_CATEGORIES).optional().default('restaurant'),
  isVisible: coerceBoolean.optional().default(true),
  displayOrder: z.coerce.number().int().min(0).optional(),
  items: z.string().optional(),
});

const updateGallerySchema = z.object({
  title: z.string().min(2).max(150).optional(),
  description: z.string().max(500).optional(),
  category: z.enum(GALLERY_CATEGORIES).optional(),
  isVisible: coerceBoolean.optional(),
  displayOrder: z.coerce.number().int().min(0).optional(),
});

const reorderGallerySchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});

const bulkGalleryIdsSchema = z.object({
  ids: z.array(z.string().min(1)).min(1),
});

const bulkVisibilitySchema = z.object({
  ids: z.array(z.string().min(1)).min(1),
  isVisible: coerceBoolean,
});

module.exports = {
  registerSchema,
  loginSchema,
  createMenuSchema,
  updateMenuSchema,
  stockUpdateSchema,
  toggleSchema,
  createOrderSchema,
  cancelOrderSchema,
  updateOrderStatusSchema,
  createReviewSchema,
  updateReviewSchema,
  updateProfileSchema,
  createReservationSchema,
  updateReservationStatusSchema,
  contactSchema,
  newsletterSchema,
  addressSchema,
  createGallerySchema,
  updateGallerySchema,
  reorderGallerySchema,
  bulkGalleryIdsSchema,
  bulkVisibilitySchema,
};
