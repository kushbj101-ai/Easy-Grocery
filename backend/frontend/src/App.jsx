import { useEffect, useState } from 'react';

// Use environment variable for production URL; fallback to local for development
const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/api/products`)
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch((err) => console.error('Error fetching products:', err));
  }, []);

  const addToCart = (product) => {
    setCart((prev) => [...prev, product]);
  };

  const totalPrice = cart.reduce((sum, item) => sum + item.price, 0).toFixed(2);

  return (
    <div style={{ fontFamily: 'sans-serif', padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #eee', paddingBottom: '1rem' }}>
        <h1>🥬 Fresh Grocery Store</h1>
        <div>🛒 Cart ({cart.length} items - ${totalPrice})</div>
      </header>

      <main style={{ marginTop: '2rem' }}>
        <h2>Available Items</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
          {products.map((p) => (
            <div key={p.id} style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '1rem', textAlign: 'center' }}>
              <div style={{ fontSize: '3rem' }}>{p.image}</div>
              <h3>{p.name}</h3>
              <p style={{ color: '#666' }}>{p.category}</p>
              <p style={{ fontWeight: 'bold' }}>${p.price.toFixed(2)}</p>
              <button 
                onClick={() => addToCart(p)}
                style={{ background: '#2e7d32', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer' }}>
                Add to Cart
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}