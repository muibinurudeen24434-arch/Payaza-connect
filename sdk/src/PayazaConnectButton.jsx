import React, { useState } from 'react';
import PayazaModal from './PayazaModal';
import './payaza.css';

export const PayazaConnectButton = ({ 
  amount, 
  currency, 
  merchantId, 
  settlementCurrency = 'NGN',
  mode = 'sandbox',
  onSuccess,
  onError 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState('processing'); // processing, awaiting_otp, success, error
  const [transactionId, setTransactionId] = useState(null);
  const [otpError, setOtpError] = useState(null);

  const handlePay = async () => {
    setIsOpen(true);
    setStatus('processing');
    setOtpError(null);

    try {
      const response = await fetch('http://localhost:3001/api/v1/payments/initiate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer merch_key_001'
        },
        body: JSON.stringify({
          amount,
          currency,
          merchant_id: merchantId,
          settlement_currency: settlementCurrency,
          mode,
          idempotency_key: crypto.randomUUID()
        })
      });

      const data = await response.json();
      setTransactionId(data.transaction_id);

      if (data.status === 'success') {
        setStatus('success');
        if (onSuccess) onSuccess(data);
      } else {
        setStatus('error');
        if (onError) onError(data);
      }
    } catch (err) {
      console.error(err);
      setStatus('error');
      if (onError) onError(err);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <div style={{ position: 'relative' }}>
      {mode === 'sandbox' && (
        <div style={{
          position: 'absolute',
          top: '-10px',
          right: '-10px',
          background: '#fbbf24',
          color: '#78350f',
          fontSize: '10px',
          fontWeight: '800',
          padding: '2px 8px',
          borderRadius: '99px',
          textTransform: 'uppercase',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          zIndex: 1
        }}>
          Sandbox
        </div>
      )}
      <button className="payaza-connect-btn" style={{ width: '100%', justifyContent: 'center' }} onClick={handlePay}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="5" width="20" height="14" rx="2" ry="2"></rect>
          <line x1="2" y1="10" x2="22" y2="10"></line>
        </svg>
        Pay with Payaza
      </button>

      {isOpen && (
        <PayazaModal 
          status={status} 
          amount={amount} 
          currency={currency} 
          transactionId={transactionId}
          onClose={handleClose}
        />
      )}
    </div>
  );
};
