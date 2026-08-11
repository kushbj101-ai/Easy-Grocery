import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';

export default function Home() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  // Persistent localStorage Cart
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('easy_grocery_cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orderStatus, setOrderStatus] = useState(null);

  // Check if user is logged in
  useEffect(() => {
    const loggedInUser = localStorage.getItem('user');
    if (!loggedInUser) {
      navigate('/login');
    } else {
      setUser(JSON.parse(loggedInUser));
    }
  }, [navigate]);

  // Sync with LocalStorage
  useEffect(() => {
    localStorage.setItem('easy_grocery_cart', JSON.stringify(cart));
  }, [cart]);

  // Fetch Inventory from Unified Server
  useEffect(() => {
    fetch('/api/products')
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('API Error:', err);
        setLoading(false);
      });
  }, []);

  const handleUpdateQuantity = (product, delta) => {
    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.id === product.id);

      if (existingIndex > -1) {
        const updatedCart = [...prevCart];
        const newQty = updatedCart[existingIndex].quantity + delta;

        if (newQty <= 0) {
          return updatedCart.filter((item) => item.id !== product.id);
        } else {
          updatedCart[existingIndex] = { ...updatedCart[existingIndex], quantity: newQty };
          return updatedCart;
        }
      } else if (delta > 0) {
        return [...prevCart, { ...product, quantity: 1 }];
      }
      return prevCart;
    });
  };

  const getItemQuantity = (id) => {
    const item = cart.find((i) => i.id === id);
    return item ? item.quantity : 0;
  };

  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2);

  const categories = ['All', ...new Set(products.map((p) => p.category))];

  const processedProducts = products
    .filter((p) => {
      const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'name-az') return a.name.localeCompare(b.name);
      return 0;
    });

  const handleProceedToPayment = () => {
    if (cart.length === 0) return;
    navigate('/payment', { state: { cart, total: totalPrice } });
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('easy_grocery_cart');
    navigate('/login');
  };

  if (!user) {
    return <div style={{ textAlign: 'center', padding: '3rem' }}>Loading...</div>;
  }

  return (
    <div className="app-container">
      {/* Navbar */}
      <header className="navbar">
        <div className="brand">
          <span className="brand-icon">🥬</span> EasyGrocery
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ fontSize: '0.9rem', color: '#64748b' }}>Welcome, {user.name}!</span>
          <button className="cart-button" onClick={() => setIsCartOpen(true)}>
            🛒 Cart <span className="badge">{totalItemsCount}</span>
          </button>
          <button 
            className="logout-btn" 
            onClick={handleLogout}
            style={{ 
              padding: '0.5rem 1rem', 
              background: '#ef4444', 
              color: 'white', 
              border: 'none', 
              borderRadius: '8px', 
              cursor: 'pointer' 
            }}
          >
            Logout
          </button>
        </div>
      </header>

      {/* Hero Headline */}
      <div className="hero-banner">
        <h1 className="hero-title">Fresh Essentials Delivered.</h1>
        <p className="hero-subtitle">Organic produce, farm-fresh dairy, and baked goods straight to your door.</p>
      </div>

      {/* Controls */}
      <div className="controls-bar">
        <div className="search-wrapper">
          <input
            type="text"
            className="search-input"
            placeholder="🔍 Search items (e.g. Milk, Apples)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <select
          className="sort-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="default">Sort: Featured</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="name-az">Name: A to Z</option>
        </select>
      </div>

      {/* Category Tabs */}
      <div className="category-tabs">
        {categories.map((cat) => (
          <button
            key={cat}
            className={`tab ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      <main>
        {loading ? (
          <p style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>Loading inventory...</p>
        ) : processedProducts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', background: 'white', borderRadius: '24px' }}>
            <h3>No items match your search</h3>
            <p style={{ color: '#64748b', marginTop: '0.5rem' }}>Try searching for a different keyword or category.</p>
          </div>
        ) : (
          <div className="product-grid">
            {processedProducts.map((p) => {
              const qty = getItemQuantity(p.id);
              return (
                <div key={p.id} className="product-card">
                  <div>
                    <div className="image-wrapper">{p.image}</div>
                    <div className="product-meta">
                      <span className="category-tag">{p.category}</span>
                      <span className="unit-tag">{p.unit}</span>
                    </div>
                    <h3 className="product-title">{p.name}</h3>
                  </div>

                  <div className="price-row">
                    <span className="price">${p.price.toFixed(2)}</span>
                    {qty === 0 ? (
                      <button className="add-btn" onClick={() => handleUpdateQuantity(p, 1)}>
                        + Add
                      </button>
                    ) : (
                      <div className="qty-controls">
                        <button className="qty-btn" onClick={() => handleUpdateQuantity(p, -1)}>
                          -
                        </button>
                        <span className="qty-count">{qty}</span>
                        <button className="qty-btn" onClick={() => handleUpdateQuantity(p, 1)}>
                          +
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}</div>
        )}
      </main>

      {/* Side-Drawer Cart Modal */}
      {isCartOpen && (
        <div className="modal-overlay" onClick={() => setIsCartOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Your Order 🛒</h2>
              <button className="close-btn" onClick={() => setIsCartOpen(false)}>✕</button>
            </div>

            {orderStatus ? (
              <div style={{ textAlign: 'center', padding: '3rem 0' }}>
                <span style={{ fontSize: '4rem' }}>🎉</span>
                <h3 style={{ marginTop: '1rem' }}>{orderStatus.message}</h3>
                <p style={{ color: '#64748b', margin: '0.5rem 0 1.5rem 0' }}>
                  Order Code: <strong>{orderStatus.orderId}</strong>
                </p>
                <button className="buy-btn" onClick={() => { setOrderStatus(null); setIsCartOpen(false); }}>
                  Continue Shopping
                </button>
              </div>
            ) : cart.length === 0 ? (
              <p style={{ textAlign: 'center', margin: 'auto', color: '#64748b' }}>
                Your cart is currently empty.
              </p>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <div key={item.id} className="cart-item">
                      <div className="cart-item-info">
                        <span className="cart-item-emoji">{item.image}</span>
                        <div>
                          <strong>{item.name}</strong>
                          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                            ${item.price.toFixed(2)} / {item.unit}
                          </div>
                        </div>
                      </div>
                      <div className="qty-controls">
                        <button className="qty-btn" onClick={() => handleUpdateQuantity(item, -1)}>-</button>
                        <span className="qty-count">{item.quantity}</span>
                        <button className="qty-btn" onClick={() => handleUpdateQuantity(item, 1)}>+</button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="checkout-footer">
                  <div className="total-row">
                    <span>Total:</span>
                    <span>${totalPrice}</span>
                  </div>
                  <button className="buy-btn" onClick={handleProceedToPayment}>
                    Proceed to Payment
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
