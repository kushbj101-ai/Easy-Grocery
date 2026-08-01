const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

// Sample grocery inventory
const products = [
  { id: 1, name: 'Fresh Red Apples', category: 'Fruits', price: 2.99, image: '🍎', unit: 'per lb' },
  { id: 2, name: 'Organic Whole Milk', category: 'Dairy', price: 3.49, image: '🥛', unit: '1 gal' },
  { id: 3, name: 'Whole Wheat Bread', category: 'Bakery', price: 2.49, image: '🍞', unit: '1 loaf' },
  { id: 4, name: 'Fresh Hass Avocados', category: 'Produce', price: 4.99, image: '🥑', unit: '3 pack' },
  { id: 5, name: 'Ripe Bananas', category: 'Fruits', price: 1.29, image: '🍌', unit: 'bunch' },
  { id: 6, name: 'Cheddar Cheese Block', category: 'Dairy', price: 4.19, image: '🧀', unit: '8 oz' }
];

// 1. API Endpoints
app.get('/api/products', (req, res) => {
  res.json(products);
});

app.post('/api/checkout', (req, res) => {
  const { cart, total } = req.body;
  if (!cart || cart.length === 0) {
    return res.status(400).json({ success: false, message: 'Cart is empty' });
  }

  const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
  res.json({
    success: true,
    orderId,
    total,
    itemCount: cart.reduce((sum, i) => sum + i.quantity, 0),
    message: 'Order placed successfully!'
  });
});

// 2. Serve built React frontend files from frontend/dist
const frontendBuildPath = path.join(__dirname, '../frontend/dist');
app.use(express.static(frontendBuildPath));

// 3. Catch-all: Send index.html for any frontend React route
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendBuildPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`server running on port ${PORT}`);
});