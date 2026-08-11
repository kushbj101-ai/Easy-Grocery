import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Mock user database
const users = [
  { id: 1, name: 'Demo User', email: 'demo@example.com', password: 'password123' }
];

// Expanded Product Inventory
const products = [
  // Fruits & Produce
  { id: 1, name: 'Fresh Red Apples', price: 2.99, category: 'Fruits', image: '🍎', unit: 'per lb' },
  { id: 2, name: 'Fresh Hass Avocados', price: 4.99, category: 'Produce', image: '🥑', unit: '3 pack' },
  { id: 3, name: 'Organic Bananas', price: 1.29, category: 'Fruits', image: '🍌', unit: 'per bunch' },
  { id: 4, name: 'Fresh Strawberries', price: 3.99, category: 'Fruits', image: '🍓', unit: '1 lb box' },
  { id: 5, name: 'Ripe Tomatoes', price: 2.49, category: 'Produce', image: '🍅', unit: 'per lb' },

  // Dairy
  { id: 6, name: 'Organic Whole Milk', price: 3.49, category: 'Dairy', image: '🥛', unit: '1 gal' },
  { id: 7, name: 'Cheddar Cheese Block', price: 4.29, category: 'Dairy', image: '🧀', unit: '8 oz' },
  { id: 8, name: 'Greek Yogurt (Plain)', price: 1.89, category: 'Dairy', image: '🍦', unit: '5.3 oz' },

  // Bakery
  { id: 9, name: 'Whole Wheat Bread', price: 2.49, category: 'Bakery', image: '🍞', unit: '1 loaf' },
  { id: 10, name: 'Butter Croissants', price: 3.99, category: 'Bakery', image: '🥐', unit: '4 pack' },

  // Beverages
  { id: 11, name: 'Fresh Orange Juice', price: 4.49, category: 'Beverages', image: '🍊', unit: '52 fl oz' },
  { id: 12, name: 'Cold Brew Coffee', price: 4.99, category: 'Beverages', image: '☕', unit: '32 fl oz' },
  { id: 13, name: 'Sparkling Mineral Water', price: 1.99, category: 'Beverages', image: '🥤', unit: '1 L' },

  // Snacks & Pantry
  { id: 14, name: 'Crunchy Potato Chips', price: 3.29, category: 'Snacks', image: '🥔', unit: '8 oz bag' },
  { id: 15, name: 'Dark Chocolate Bar', price: 2.79, category: 'Snacks', image: '🍫', unit: '3.5 oz' },
  { id: 16, name: 'Olive Oil', price: 8.99, category: 'Pantry', image: '🫒', unit: '16.9 fl oz' }
];

// API Endpoints

// Authentication Routes
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password required' });
  }

  const user = users.find((u) => u.email === email && u.password === password);

  if (user) {
    res.json({
      success: true,
      message: 'Login successful',
      user: { id: user.id, name: user.name, email: user.email }
    });
  } else {
    res.status(401).json({ success: false, message: 'Invalid email or password' });
  }
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'All fields required' });
  }

  const existingUser = users.find((u) => u.email === email);

  if (existingUser) {
    return res.status(400).json({ success: false, message: 'Email already exists' });
  }

  const newUser = {
    id: users.length + 1,
    name,
    email,
    password
  };

  users.push(newUser);

  res.json({
    success: true,
    message: 'Account created successfully',
    user: { id: newUser.id, name: newUser.name, email: newUser.email }
  });
});

// Products Route
app.get('/api/products', (req, res) => {
  res.json(products);
});

// Payment Route
app.post('/api/payment', (req, res) => {
  const { cardName, cardNumber, amount, cart, address, phone } = req.body;

  if (!cardName || !cardNumber || !amount || !cart || !address || !phone) {
    return res.status(400).json({ success: false, message: 'Missing payment information' });
  }

  const transactionId = 'TXN-' + Math.floor(100000 + Math.random() * 900000);
  const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);

  console.log(`Payment processed! Transaction ID: ${transactionId}, Order ID: ${orderId}, Amount: $${amount}`);

  res.json({
    success: true,
    message: 'Payment successful! Your order has been placed.',
    transactionId,
    orderId,
    amount,
    address,
    cardLast4: cardNumber
  });
});

// Legacy Checkout Route (kept for compatibility)
app.post('/api/checkout', (req, res) => {
  const { cart, total } = req.body;
  
  if (!cart || cart.length === 0) {
    return res.status(400).json({ success: false, message: 'Cart is empty' });
  }

  const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
  console.log(`Order processed successfully! Order ID: ${orderId}, Total: $${total}`);

  res.json({
    success: true,
    message: 'Thank you! Your grocery order has been placed.',
    orderId,
    total
  });
});

// Serve Static Frontend Assets in Production
const frontendBuildPath = path.join(__dirname, '../frontend/dist');
app.use(express.static(frontendBuildPath));

app.get('*', (req, res) => {
  res.sendFile(path.join(frontendBuildPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Unified Full-Stack Grocery App running on port ${PORT}`);
});