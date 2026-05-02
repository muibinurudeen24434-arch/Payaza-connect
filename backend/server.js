const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3001;

app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175']
}));
app.use(express.json());

// In-memory Store
let transactions = [];
let webhooks = [];
let merchantConfig = {
  merch_001: {
    store_name: 'LuxeAudio Global',
    settlement_currency: 'NGN'
  }
};

// Section 8: Mock FX Rates
const RATES = {
  base: "NGN",
  rates: {
    KES: 5.70,
    GHS: 95.00,
    NGN: 1.00
  }
};

function convert(amount, from, to) {
  const amountInBase = amount * RATES.rates[from];
  return Math.round(amountInBase / RATES.rates[to]);
}

// Mock Routing Engine
const ROUTING_TABLE = {
  KES: [
    { id: 'mpesa_direct', name: 'M-Pesa Direct', success_rate: 0.98, fee: '1.5%' },
    { id: 'safaricom_proxy', name: 'Safaricom Proxy', success_rate: 0.85, fee: '1.2%' }
  ],
  GHS: [
    { id: 'mtn_momo', name: 'MTN Direct', success_rate: 0.95, fee: '1.8%' },
    { id: 'gh_interbank', name: 'Gh-Link', success_rate: 0.90, fee: '1.5%' }
  ],
  NGN: [
    { id: 'access_direct', name: 'Access Bank', success_rate: 0.99, fee: '1.0%' },
    { id: 'providus_bridge', name: 'Providus Bridge', success_rate: 0.94, fee: '0.8%' }
  ]
};

async function mockPayazaCharge({ amount, currency, mode }) {
  await new Promise(r => setTimeout(r, 1200));
  
  const options = ROUTING_TABLE[currency] || [{ id: 'global_wire', name: 'Standard Wire', success_rate: 0.99, fee: '2.5%' }];
  
  // Smart Routing Logic: Choose highest success rate
  const bestOption = options.reduce((prev, current) => (prev.success_rate > current.success_rate) ? prev : current);
  
  const success = Math.random() < bestOption.success_rate;
  
  return {
    id: `pyz_${Date.now()}`,
    status: success ? "success" : "failed",
    provider: bestOption.name,
    routing_decision: `Optimized for ${bestOption.success_rate * 100}% Uptime`,
    fee_applied: bestOption.fee
  };
}

// Section 6: API Specification
app.post('/api/v1/payments/initiate', async (req, res) => {
  const { amount, currency, merchant_id, mode = 'sandbox' } = req.body;

  if (!amount || !currency || !merchant_id) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  
  try {
    const chargeResult = await mockPayazaCharge({ amount, currency, mode });
    const config = merchantConfig[merchant_id] || { settlement_currency: 'NGN' };
    
    const transaction = {
      transaction_id: `txn_${uuidv4().slice(0, 8)}`,
      status: chargeResult.status,
      provider: chargeResult.provider,
      routing_decision: chargeResult.routing_decision,
      original_amount: amount,
      original_currency: currency,
      settled_amount: convert(amount, currency, config.settlement_currency),
      settled_currency: config.settlement_currency,
      fx_rate: (RATES.rates[currency] / RATES.rates[config.settlement_currency]).toFixed(2),
      merchant_id,
      mode,
      created_at: new Date().toISOString()
    };

    transactions.push(transaction);

    // Simulate Webhook firing
    if (transaction.status === 'success') {
      webhooks.push({
        webhook_id: `wh_${uuidv4().slice(0, 6)}`,
        merchant_id,
        event: 'payment.success',
        payload: {
          transaction_id: transaction.transaction_id,
          amount: transaction.original_amount,
          currency: transaction.original_currency,
          status: 'verified'
        },
        status: 'delivered',
        timestamp: new Date().toISOString()
      });
    }

    res.json(transaction);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Payment initiation failed" });
  }
});

app.post('/api/v1/merchants/register', (req, res) => {
  const { store_name, settlement_currency = 'NGN' } = req.body;
  if (!store_name) return res.status(400).json({ error: "Store name required" });

  const merchant_id = `merch_${uuidv4().slice(0, 4)}`;
  const api_key = `pk_sandbox_${uuidv4().slice(0, 8)}`;

  merchantConfig[merchant_id] = {
    store_name,
    settlement_currency,
    api_key,
    created_at: new Date().toISOString()
  };

  res.json({
    merchant_id,
    api_key,
    store_name,
    settlement_currency
  });
});

app.post('/api/v1/merchants/:id/config', (req, res) => {
  const { settlement_currency } = req.body;
  if (!settlement_currency) return res.status(400).json({ error: "Missing currency" });
  
  if (!merchantConfig[req.params.id]) {
    merchantConfig[req.params.id] = { settlement_currency };
  } else {
    merchantConfig[req.params.id].settlement_currency = settlement_currency;
  }
  res.json({ message: "Config updated", config: merchantConfig[req.params.id] });
});

app.get('/api/v1/payments/:id', (req, res) => {
  const tx = transactions.find(t => t.transaction_id === req.params.id);
  if (!tx) return res.status(404).json({ error: "Transaction not found" });
  res.json(tx);
});

app.post('/api/v1/merchants/:id/test-webhook', (req, res) => {
  const merchant_id = req.params.id;
  const webhook = {
    webhook_id: `wh_test_${uuidv4().slice(0, 6)}`,
    merchant_id,
    event: 'system.test',
    payload: {
      message: "This is a simulated test event from Payaza Connect",
      integration: "verified",
      timestamp: new Date().toISOString()
    },
    status: 'delivered',
    timestamp: new Date().toISOString()
  };
  webhooks.push(webhook);
  res.json(webhook);
});

// Section 10: In-Memory Store & Dashboard
app.get('/api/v1/merchants/:id/dashboard', (req, res) => {
  const merchantId = req.params.id;
  const config = merchantConfig[merchantId] || { settlement_currency: 'NGN', store_name: 'Merchant' };
  const txs = transactions.filter(t => t.merchant_id === merchantId);
  const mWebhooks = webhooks.filter(w => w.merchant_id === merchantId);
  
  res.json({
    store_name: config.store_name,
    settlement_currency: config.settlement_currency,
    total_revenue: txs.reduce((sum, t) => sum + (t.status === 'success' ? t.settled_amount : 0), 0),
    total_transactions: txs.length,
    successful_transactions: txs.filter(t => t.status === 'success').length,
    transactions: txs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
    webhooks: mWebhooks.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)),
    provider_health: [
      { name: 'M-Pesa', status: 'operational', uptime: '99.9%' },
      { name: 'MTN MoMo', status: 'operational', uptime: '99.8%' },
      { name: 'Payaza Core', status: 'operational', uptime: '100%' }
    ]
  });
});

app.listen(PORT, () => {
  console.log(`Payaza Connect Backend running on http://localhost:${PORT}`);
});
