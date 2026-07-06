const { z } = require('zod');
const { MENU_CATEGORIES } = require('../utils/constants');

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
  featured: z.coerce.boolean().optional().default(false),
  bestSeller: z.coerce.boolean().optional().default(false),
  available: z.coerce.boolean().optional().default(true),
});

const updateMenuSchema = createMenuSchema.partial();

const stockUpdateSchema = z.object({
  stockQuantity: z.coerce.number().int().min(0),
});

const toggleSchema = z.object({
  value: z.coerce.boolean().optional(),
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
};
