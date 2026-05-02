import React, { useState, useEffect } from 'react';
import './index.css';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [merchantId, setMerchantId] = useState(new URLSearchParams(window.location.search).get('merchant'));
  const [data, setData] = useState({
    total_revenue: 0,
    total_transactions: 0,
    successful_transactions: 0,
    transactions: [],
    webhooks: [],
    provider_health: []
  });
  const [loading, setLoading] = useState(!!merchantId);
  const [isRegistering, setIsRegistering] = useState(false);
  const [storeName, setStoreName] = useState('');

  const fetchDashboardData = async () => {
    if (!merchantId) return;
    try {
      const response = await fetch(`http://localhost:3001/api/v1/merchants/${merchantId}/dashboard`);
      const result = await response.json();
      setData(result);
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsRegistering(true);
    try {
      const response = await fetch('http://localhost:3001/api/v1/merchants/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ store_name: storeName })
      });
      const result = await response.json();
      window.location.search = `?merchant=${result.merchant_id}`;
    } catch (err) {
      console.error('Registration failed:', err);
      setIsRegistering(false);
    }
  };

  const updateSettlementCurrency = async (curr) => {
    try {
      await fetch(`http://localhost:3001/api/v1/merchants/${merchantId}/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settlement_currency: curr })
      });
      fetchDashboardData();
    } catch (err) {
      console.error('Failed to update config:', err);
    }
  };

  const triggerTestWebhook = async () => {
    try {
      await fetch(`http://localhost:3001/api/v1/merchants/${merchantId}/test-webhook`, { method: 'POST' });
      fetchDashboardData();
    } catch (err) {
      console.error('Failed to trigger webhook:', err);
    }
  };

  useEffect(() => {
    if (merchantId) {
      fetchDashboardData();
      const interval = setInterval(fetchDashboardData, 3000);
      return () => clearInterval(interval);
    }
  }, [merchantId]);

  if (!merchantId) {
    return (
      <div className="onboarding-container" style={{ display: 'block', overflowY: 'auto', background: '#0B0F1A', scrollBehavior: 'smooth' }}>
        <nav style={{ position: 'sticky', top: 0, width: '100%', background: 'rgba(11, 15, 26, 0.8)', backdropFilter: 'blur(10px)', borderBottom: '1px solid rgba(255,255,255,0.08)', zIndex: 100, padding: '24px 60px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '24px', fontWeight: 900, color: 'white', fontFamily: 'Outfit' }}>PAYAZA <span style={{ color: '#6366f1' }}>CONNECT</span></div>
          <div style={{ display: 'flex', gap: '40px', fontSize: '14px', fontWeight: 600, color: '#94A3B8' }}>
            <a href="#features" style={{ textDecoration: 'none', color: 'inherit' }}>Solution</a>
            <a href="#docs" style={{ textDecoration: 'none', color: 'inherit' }}>Developers</a>
            <a href="#api" style={{ textDecoration: 'none', color: 'inherit' }}>API</a>
          </div>
          <button onClick={() => document.getElementById('register').scrollIntoView({ behavior: 'smooth' })} className="payaza-connect-btn" style={{ padding: '12px 24px', fontSize: '14px' }}>Get Started</button>
        </nav>
        <section className="animate-in" style={{ padding: '160px 20px 100px', textAlign: 'center', position: 'relative' }}>
          <div style={{ position: 'absolute', top: '10%', left: '50%', transform: 'translateX(-50%)', width: '800px', height: '400px', background: 'radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 70%)', zIndex: 0 }}></div>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <h1 style={{ fontSize: '92px', fontWeight: 900, letterSpacing: '-4px', lineHeight: 0.85, color: 'white', marginBottom: '32px' }}>Bridge the Gap. <br/><span style={{ color: '#6366f1' }}>Scale Africa.</span></h1>
            <p style={{ fontSize: '24px', color: '#94A3B8', maxWidth: '800px', margin: '0 auto', lineHeight: 1.5 }}>The unified API for cross-border e-commerce. Accept payments anywhere, settle in your local currency, and never worry about FX again.</p>
            <img src="/hero.png" className="hero-image" alt="Global Payment Bridge" />
          </div>
        </section>
        <section id="features" style={{ padding: '120px 60px' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div className="main-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '40px' }}>
              <div className="glass-card"><h3>Instant Settlement</h3><p style={{ color: '#94A3B8' }}>Receive funds in NGN, KES, or GHS instantly.</p></div>
              <div className="glass-card"><h3>Smart Fraud Shield</h3><p style={{ color: '#94A3B8' }}>Vetted by AI-driven risk engines.</p></div>
              <div className="glass-card"><h3>Unified Dashboard</h3><p style={{ color: '#94A3B8' }}>One place to manage your African expansion.</p></div>
            </div>
          </div>
        </section>
        <section id="register" style={{ padding: '100px 60px', textAlign: 'center' }}>
           <div className="glass-card" style={{ maxWidth: '500px', margin: '0 auto' }}>
              <h3>Get Started</h3>
              <form onSubmit={handleRegister}>
                <input type="text" placeholder="Store Name" value={storeName} onChange={(e) => setStoreName(e.target.value)} required style={{ width: '100%', padding: '15px', borderRadius: '10px', marginBottom: '15px', background: '#161B22', color: 'white', border: '1px solid #30363D' }} />
                <button type="submit" className="payaza-connect-btn" style={{ width: '100%' }}>Create My Account</button>
              </form>
           </div>
        </section>
      </div>
    );
  }

  if (loading) return <div className="loading" style={{ background: '#0B0F1A', color: '#6366f1' }}>Initializing Secure Bridge...</div>;

  return (
    <div className="dashboard-container" style={{ background: '#0B0F1A', minHeight: '100vh' }}>
      <header>
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <div onClick={() => window.location.search = ''} style={{ cursor: 'pointer' }}>
            <h1 style={{ margin: 0, fontSize: '20px', color: 'white', textTransform: 'uppercase' }}>{data.store_name} <span style={{ color: '#6366f1', fontSize: '12px', fontWeight: 400 }}>via CONNECT</span></h1>
            <p style={{ color: '#94A3B8', margin: '4px 0 0', fontSize: '11px', letterSpacing: '1px' }}>MERCHANT ID: {merchantId}</p>
          </div>
          <nav className="tab-nav">
            <button className={activeTab === 'dashboard' ? 'active' : ''} onClick={() => setActiveTab('dashboard')}>DASHBOARD</button>
            <button className={activeTab === 'webhooks' ? 'active' : ''} onClick={() => setActiveTab('webhooks')}>WEBHOOKS</button>
            <button className={activeTab === 'docs' ? 'active' : ''} onClick={() => setActiveTab('docs')}>API DOCS</button>
          </nav>
        </div>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <select value={data.settlement_currency} onChange={(e) => updateSettlementCurrency(e.target.value)} style={{ padding: '10px', borderRadius: '10px', background: '#161B22', color: 'white', border: '1px solid var(--border)' }}>
             <option value="NGN">NGN Settlement</option>
             <option value="KES">KES Settlement</option>
             <option value="GHS">GHS Settlement</option>
          </select>
        </div>
      </header>

      {activeTab === 'dashboard' ? (
        <div className="animate-in">
          {data.total_transactions === 0 ? (
            <div className="glass-card" style={{ textAlign: 'center', padding: '100px 60px', margin: '40px' }}>
              <h2>Ready to Receive.</h2>
              <button onClick={() => window.open(`http://localhost:5174/?merchant=${merchantId}`, '_blank')} className="payaza-connect-btn">🚀 Test My Store Now</button>
            </div>
          ) : (
            <>
              <div className="stats-grid">
                <div className="stat-card"><label>Gross Revenue</label><div className="value">{data.settlement_currency} {data.total_revenue.toLocaleString()}</div></div>
                <div className="stat-card"><label>Transactions</label><div className="value">{data.total_transactions}</div></div>
                <div className="stat-card"><label>Success Rate</label><div className="value" style={{ color: '#10B981' }}>{Math.round((data.successful_transactions/data.total_transactions)*100)}%</div></div>
              </div>
              <div className="main-grid">
                <div className="glass-card">
                  <h3>Recent Transactions</h3>
                  <table>
                    <thead><tr><th>ID</th><th>ORIGIN</th><th>SETTLED</th><th>STATUS</th></tr></thead>
                    <tbody>
                      {data.transactions.map(tx => (
                        <tr key={tx.transaction_id}>
                          <td>{tx.transaction_id}</td>
                          <td>{tx.original_currency}</td>
                          <td>{tx.settled_amount}</td>
                          <td><span className={`status-tag status-${tx.status}`}>{tx.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      ) : activeTab === 'webhooks' ? (
        <div className="animate-in" style={{ padding: '40px' }}>
           <div className="glass-card" style={{ maxWidth: '1200px', margin: '0 auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h2 style={{ margin: 0 }}>Webhook Delivery Logs</h2>
                <button 
                  onClick={triggerTestWebhook}
                  className="payaza-connect-btn"
                  style={{ padding: '8px 16px', fontSize: '12px' }}
                >
                  📡 Send Test Webhook
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {data.webhooks.map(wh => (
                  <div key={wh.webhook_id} style={{ background: '#010409', border: '1px solid var(--border)', borderRadius: '12px' }}>
                    <div style={{ padding: '10px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#10B981' }}>{wh.event}</span>
                      <span style={{ color: '#94A3B8' }}>{new Date(wh.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <pre style={{ padding: '20px', margin: 0, fontSize: '12px' }}>{JSON.stringify(wh.payload, null, 2)}</pre>
                  </div>
                ))}
              </div>
           </div>
        </div>
      ) : (
        <div className="animate-in" style={{ padding: '40px' }}>
           <div className="glass-card">
              <h2>API Documentation</h2>
              <pre className="code-block">{`POST /api/v1/payments/initiate\n{\n  "amount": 5000,\n  "currency": "KES",\n  "merchant_id": "${merchantId}"\n}`}</pre>
           </div>
        </div>
      )}
    </div>
  );
}

export default App;
