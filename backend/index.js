const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Enhanced sample grocery inventory
const products = [
  { id: 1, name: 'Fresh Red Apples', category: 'Fruits', price: 2.99, image: '🍎', unit: 'per lb' },
  { id: 2, name: 'Organic Whole Milk', category: 'Dairy', price: 3.49, image: '🥛', unit: '1 gal' },
  { id: 3, name: 'Whole Wheat Bread', category: 'Bakery', price: 2.49, image: '🍞', unit: '1 loaf' },
  { id: 4, name: 'Fresh Hass Avocados', category: 'Produce', price: 4.99, image: '🥑', unit: '3 pack' },
  { id: 5, name: 'Ripe Bananas', category: 'Fruits', price: 1.29, image: '🍌', unit: 'bunch' },
  { id: 6, name: 'Cheddar Cheese Block', category: 'Dairy', price: 4.19, image: '🧀', unit: '8 oz' }
];

// GET: Fetch all products
app.get('/api/products', (req, res) => {
  res.json(products);
});

// POST: Process mock order checkout
app.post('/api/checkout', (req, res) => {
  const { cart, total } = req.body;
  if (!cart || cart.length === 0) {
    return res.status(400).json({ success: false, message: 'Cart is empty' });
  }

  // Generate order receipt summary
  const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
  res.json({
    success: true,
    orderId,
    total,
    itemCount: cart.reduce((sum, i) => sum + i.quantity, 0),
    message: 'Order placed successfully!'
  });
});

// Health check endpoint
app.get('/', (req, res) => {
  res.send('Grocery API is running');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});