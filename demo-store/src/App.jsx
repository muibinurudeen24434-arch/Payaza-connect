import React, { useState } from 'react';
import { PayazaConnectButton } from '../../sdk/src/PayazaConnectButton';
import './index.css';

function App() {
  const merchantId = new URLSearchParams(window.location.search).get('merchant') || 'merch_001';
  const [currency, setCurrency] = useState('KES');
  const [amount, setAmount] = useState(5000);
  const [mode, setMode] = useState('sandbox');

  const handleCurrencyChange = (newCurrency) => {
    setCurrency(newCurrency);
    // Hardcoded amounts for demo
    if (newCurrency === 'KES') setAmount(5000);
    if (newCurrency === 'GHS') setAmount(350);
    if (newCurrency === 'NGN') setAmount(28500);
  };

  return (
    <div className="container">
      <header>
        <div className="logo">{merchantId === 'merch_001' ? 'LuxeAudio.' : 'Store Demo.'}</div>
        <nav>
          <a href={`http://localhost:5173/?merchant=${merchantId}`} target="_blank" style={{
            textDecoration: 'none',
            color: '#6366f1',
            fontWeight: '600',
            fontSize: '14px',
            border: '1px solid #6366f1',
            padding: '8px 16px',
            borderRadius: '8px'
          }}>Open Dashboard</a>
        </nav>
      </header>

      <main className="product-grid">
        <div className="product-image-container">
          <img src="/headphone.png" alt="Premium Headphone" />
        </div>

        <div className="product-info">
          <h1>Zenith Noise Cancelling Headphones</h1>
          <span className="price">{amount.toLocaleString()} {currency}</span>
          <p className="description">
            Experience pure sound with the Zenith ANC. Industry-leading noise cancellation, 
            40-hour battery life, and spatial audio that moves with you.
          </p>

          <div className="selector">
            <label>Select Your Local Currency</label>
            <div className="currency-toggle">
              {['KES', 'GHS', 'NGN'].map((cur) => (
                <button 
                  key={cur}
                  className={`currency-btn ${currency === cur ? 'active' : ''}`}
                  onClick={() => handleCurrencyChange(cur)}
                >
                  {cur}
                </button>
              ))}
            </div>
          </div>

          <div className="selector">
            <label>Mode</label>
            <div className="currency-toggle">
              <button 
                className={`currency-btn ${mode === 'sandbox' ? 'active' : ''}`}
                onClick={() => setMode('sandbox')}
              >
                Sandbox
              </button>
              <button 
                className={`currency-btn ${mode === 'live' ? 'active' : ''}`}
                onClick={() => setMode('live')}
              >
                Live
              </button>
            </div>
          </div>

          <div className="checkout-area">
            <PayazaConnectButton 
              amount={amount}
              currency={currency}
              merchantId={merchantId}
              mode={mode}
              onSuccess={(tx) => console.log('Payment success:', tx)}
              onError={(err) => console.error('Payment failed:', err)}
            />
            <div style={{ 
              marginTop: '16px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              gap: '8px', 
              fontSize: '11px', 
              color: '#94a3b8', 
              fontWeight: 600,
              letterSpacing: '0.5px'
            }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              </svg>
              SECURED BY PAYAZA CONNECT
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
