import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import '../App.css';

export default function Payment() {
  const navigate = useNavigate();
  const location = useLocation();
  const { cart = [], total = '0.00' } = location.state || {};

  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [orderInfo, setOrderInfo] = useState(null);

  if (cart.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <h2>No items in cart</h2>
        <button 
          className="buy-btn"
          onClick={() => navigate('/')}
          style={{ marginTop: '1rem' }}
        >
          Back to Shopping
        </button>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cardName,
          cardNumber: cardNumber.slice(-4), // Only send last 4 digits
          amount: parseFloat(total),
          cart,
          address,
          phone
        })
      });

      const data = await res.json();

      if (data.success) {
        setSuccess(true);
        setOrderInfo(data);
        localStorage.removeItem('easy_grocery_cart');
        localStorage.setItem('lastOrder', JSON.stringify(data));
      } else {
        setError(data.message || 'Payment failed');
      }
    } catch (err) {
      setError('Payment processing error. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatCardNumber = (value) => {
    const cleaned = value.replace(/\s/g, '');
    const matches = cleaned.match(/\d{1,4}/g);
    return matches ? matches.join(' ') : '';
  };

  if (success && orderInfo) {
    return (
      <div className="payment-container">
        <div className="payment-card success-card">
          <div style={{ textAlign: 'center', padding: '2rem 0' }}>
            <span style={{ fontSize: '4rem', display: 'block' }}>✅</span>
            <h1 style={{ fontSize: '1.8rem', marginTop: '1rem', color: '#059669' }}>Payment Successful!</h1>
            <p style={{ color: '#64748b', marginTop: '0.5rem', fontSize: '1.05rem' }}>
              Thank you for your order
            </p>
          </div>

          <div style={{ background: '#f0fdf4', padding: '1.5rem', borderRadius: '12px', marginTop: '2rem' }}>
            <div style={{ marginBottom: '1rem' }}>
              <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Order ID</p>
              <p style={{ fontSize: '1.2rem', fontWeight: 700, color: '#059669' }}>{orderInfo.orderId}</p>
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Total Amount Paid</p>
              <p style={{ fontSize: '1.5rem', fontWeight: 700 }}>${orderInfo.amount}</p>
            </div>
            <div>
              <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Delivery Address</p>
              <p style={{ fontSize: '0.95rem', color: '#1f2937' }}>{orderInfo.address}</p>
            </div>
          </div>

          <div style={{ marginTop: '2rem', padding: '1.5rem', background: '#eff6ff', borderRadius: '12px', borderLeft: '4px solid #3b82f6' }}>
            <p style={{ fontWeight: 600, color: '#1f2937', marginBottom: '0.5rem' }}>📦 What's Next?</p>
            <ul style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: '1.8', paddingLeft: '1.5rem' }}>
              <li>Your order has been confirmed</li>
              <li>You'll receive a confirmation email shortly</li>
              <li>Estimated delivery: 2-3 business days</li>
              <li>Track your order using the Order ID above</li>
            </ul>
          </div>

          <button 
            onClick={() => navigate('/')}
            className="buy-btn"
            style={{ width: '100%', marginTop: '2rem' }}
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-container">
      <div className="payment-card">
        <button 
          onClick={() => navigate('/')}
          style={{
            background: 'none',
            border: 'none',
            color: '#64748b',
            cursor: 'pointer',
            marginBottom: '1rem',
            fontSize: '0.9rem',
            textDecoration: 'underline'
          }}
        >
          ← Back to Home
        </button>

        <h1 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>💳 Payment Details</h1>
        <p style={{ color: '#64748b', marginBottom: '2rem' }}>Enter your payment information to complete checkout</p>

        {error && (
          <div style={{
            padding: '1rem',
            background: '#fee2e2',
            color: '#991b1b',
            borderRadius: '8px',
            marginBottom: '1.5rem',
            fontSize: '0.9rem'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '2rem', paddingBottom: '2rem', borderBottom: '2px solid #e5e7eb' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>Order Summary</h3>
            <div style={{ maxHeight: '150px', overflowY: 'auto', marginBottom: '1rem' }}>
              {cart.map((item) => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.9rem' }}>
                  <span>{item.image} {item.name} x{item.quantity}</span>
                  <span style={{ fontWeight: 600 }}>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', fontWeight: 700, paddingTop: '1rem', borderTop: '2px solid #e5e7eb' }}>
              <span>Total:</span>
              <span>${total}</span>
            </div>
          </div>

          <div className="form-group">
            <label>Cardholder Name</label>
            <input
              type="text"
              value={cardName}
              onChange={(e) => setCardName(e.target.value)}
              placeholder="John Doe"
              required
            />
          </div>

          <div className="form-group">
            <label>Card Number</label>
            <input
              type="text"
              value={formatCardNumber(cardNumber)}
              onChange={(e) => setCardNumber(e.target.value.replace(/\s/g, ''))}
              placeholder="1234 5678 9012 3456"
              maxLength="19"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Expiry Date</label>
              <input
                type="text"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                placeholder="MM/YY"
                maxLength="5"
                required
              />
            </div>
            <div className="form-group">
              <label>CVV</label>
              <input
                type="text"
                value={cvv}
                onChange={(e) => setCvv(e.target.value)}
                placeholder="123"
                maxLength="3"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Delivery Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="123 Main Street, City, State ZIP"
              required
            />
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(555) 123-4567"
              required
            />
          </div>

          <button 
            type="submit" 
            className="buy-btn"
            disabled={loading}
            style={{ width: '100%', marginTop: '2rem' }}
          >
            {loading ? 'Processing Payment...' : `Pay $${total}`}
          </button>
        </form>

        <p style={{ textAlign: 'center', color: '#64748b', fontSize: '0.85rem', marginTop: '1.5rem' }}>
          🔒 Your payment information is secure and encrypted
        </p>
      </div>

      <style>{`
        .payment-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%);
          padding: 2rem 1rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .payment-card {
          background: white;
          border-radius: 16px;
          padding: 2rem;
          box-shadow: 0 20px 25px rgba(0, 0, 0, 0.1);
          width: 100%;
          max-width: 500px;
        }

        .success-card {
          border: 2px solid #dcfce7;
          background: #f0fdf4;
        }

        .form-group {
          margin-bottom: 1.5rem;
        }

        .form-group label {
          display: block;
          margin-bottom: 0.5rem;
          font-weight: 600;
          color: #1f2937;
          font-size: 0.95rem;
        }

        .form-group input {
          width: 100%;
          padding: 0.75rem;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          font-size: 1rem;
          transition: all 0.2s;
          box-sizing: border-box;
        }

        .form-group input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .buy-btn {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .buy-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 15px rgba(16, 185, 129, 0.3);
        }

        .buy-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}
