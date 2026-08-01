const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Sample grocery inventory
const products = [
  { id: 1, name: 'Fresh Apples', category: 'Fruits', price: 2.99, image: '🍎' },
  { id: 2, name: 'Organic Milk', category: 'Dairy', price: 3.49, image: '🥛' },
  { id: 3, name: 'Whole Wheat Bread', category: 'Bakery', price: 2.49, image: '🍞' },
  { id: 4, name: 'Avocados (3 Pack)', category: 'Produce', price: 4.99, image: '🥑' }
];

// GET: Fetch all products
app.get('/api/products', (req, res) => {
  res.json(products);
});

// Health check endpoint
app.get('/', (req, res) => {
  res.send('Grocery API is running');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});