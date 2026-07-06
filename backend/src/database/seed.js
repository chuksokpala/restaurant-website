const mongoose = require('mongoose');
const connectDB = require('./database/connection');
const { Menu } = require('./models');

const sampleMenus = [
  {
    title: 'Grilled Chicken Caesar Salad',
    description: 'Fresh romaine lettuce topped with grilled chicken breast, parmesan cheese, croutons, and our signature Caesar dressing.',
    price: 4500,
    category: 'main-course',
    stockQuantity: 25,
    featured: true,
    bestSeller: true,
    available: true,
  },
  {
    title: 'Spicy Jollof Rice & Chicken',
    description: 'Authentic Nigerian jollof rice cooked with aromatic spices, served with perfectly seasoned grilled chicken.',
    price: 3500,
    category: 'main-course',
    stockQuantity: 30,
    featured: true,
    bestSeller: true,
    available: true,
  },
  {
    title: 'Crispy Spring Rolls',
    description: 'Golden fried vegetable spring rolls served with sweet chili dipping sauce. Perfect appetizer to start your meal.',
    price: 2000,
    category: 'appetizers',
    stockQuantity: 40,
    featured: false,
    bestSeller: false,
    available: true,
  },
  {
    title: 'Chocolate Lava Cake',
    description: 'Warm chocolate cake with a molten center, served with vanilla ice cream and fresh berries.',
    price: 2800,
    category: 'desserts',
    stockQuantity: 15,
    featured: true,
    bestSeller: false,
    available: true,
  },
  {
    title: 'Fresh Mango Smoothie',
    description: 'Blended fresh mangoes with yogurt and honey. Refreshing and naturally sweet.',
    price: 1500,
    category: 'beverages',
    stockQuantity: 50,
    featured: false,
    bestSeller: true,
    available: true,
  },
  {
    title: 'Garlic Butter Fries',
    description: 'Crispy golden fries tossed in garlic butter and fresh herbs. The perfect side dish.',
    price: 1800,
    category: 'sides',
    stockQuantity: 35,
    featured: false,
    bestSeller: false,
    available: true,
  },
  {
    title: 'Chef Special Seafood Platter',
    description: 'A luxurious assortment of grilled prawns, calamari, and fish fillet with lemon butter sauce.',
    price: 8500,
    category: 'specials',
    stockQuantity: 10,
    featured: true,
    bestSeller: true,
    available: true,
  },
  {
    title: 'Vegetable Stir Fry',
    description: 'Colorful mix of seasonal vegetables wok-tossed in a savory soy-ginger sauce. Vegan friendly.',
    price: 3200,
    category: 'main-course',
    stockQuantity: 20,
    featured: false,
    bestSeller: false,
    available: true,
  },
];

const seed = async () => {
  await connectDB();
  const count = await Menu.countDocuments();
  if (count > 0) {
    console.log('Menu already seeded, skipping...');
    process.exit(0);
  }
  await Menu.insertMany(sampleMenus);
  console.log(`Seeded ${sampleMenus.length} menu items`);
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
