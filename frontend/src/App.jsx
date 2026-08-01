import { useEffect, useState } from 'react';
import './App.css';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orderStatus, setOrderStatus] = useState(null);

  // Fetch product inventory
  useEffect(() => {
    fetch(`${API_URL}/api/products`)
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

  // Quantity Management Logic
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

  // Filter Categories
  const categories = ['All', ...new Set(products.map((p) => p.category))];
  const filteredProducts =
    selectedCategory === 'All'
      ? products
      : products.filter((p) => p.category === selectedCategory);

  // Checkout API Call
  const handleCheckout = async () => {
    try {
      const res = await fetch(`${API_URL}/api/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cart, total: totalPrice })
      });
      const data = await res.json();

      if (data.success) {
        setOrderStatus(data);
        setCart([]);
      }
    } catch (err) {
      console.error('Checkout error:', err);
    }
  };

  return (
    <div className="app-container">
      {/* Header Bar */}
      <header className="navbar">
        <div className="brand">
          <span>🥬</span> EasyGrocery
        </div>
        <button className="cart-button" onClick={() => setIsCartOpen(true)}>
          🛒 Cart <span className="badge">{totalItemsCount}</span>
        </button>
      </header>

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

      {/* Product Display */}
      <main>
        {loading ? (
          <p style={{ textAlign: 'center', padding: '3rem' }}>Waking up store server...</p>
        ) : (
          <div className="product-grid">
            {filteredProducts.map((p) => {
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
            })}
          </div>
        )}
      </main>

      {/* Interactive Cart Modal */}
      {isCartOpen && (
        <div className="modal-overlay" onClick={() => setIsCartOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Your Shopping Cart 🛍️</h2>
              <button className="close-btn" onClick={() => setIsCartOpen(false)}>
                ✕
              </button>
            </div>

            {orderStatus ? (
              <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                <span style={{ fontSize: '4rem' }}>🎉</span>
                <h3>{orderStatus.message}</h3>
                <p style={{ margin: '0.5rem 0 1.5rem 0', color: '#64748b' }}>
                  Receipt ID: <strong>{orderStatus.orderId}</strong>
                </p>
                <button
                  className="buy-btn"
                  onClick={() => {
                    setOrderStatus(null);
                    setIsCartOpen(false);
                  }}
                >
                  Continue Shopping
                </button>
              </div>
            ) : cart.length === 0 ? (
              <p style={{ textAlign: 'center', padding: '3rem 0', color: '#64748b' }}>
                Your cart is empty.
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
                            ${item.price.toFixed(2)} each
                          </div>
                        </div>
                      </div>
                      <div className="qty-controls">
                        <button className="qty-btn" onClick={() => handleUpdateQuantity(item, -1)}>
                          -
                        </button>
                        <span className="qty-count">{item.quantity}</span>
                        <button className="qty-btn" onClick={() => handleUpdateQuantity(item, 1)}>
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="checkout-footer">
                  <div className="total-row">
                    <span>Total Amount:</span>
                    <span>${totalPrice}</span>
                  </div>
                  <button className="buy-btn" onClick={handleCheckout}>
                    Place Order Now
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