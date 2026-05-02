import React from 'react';
import './payaza.css';

const PayazaModal = ({ status, amount, currency, transactionId, onClose }) => {
  return (
    <div className="payaza-modal-overlay">
      <div className="payaza-modal">
        {status === 'processing' && (
          <>
            <div className="payaza-spinner"></div>
            <h2>Processing Payment</h2>
            <p>Please wait while we secure your transaction of <strong>{amount} {currency}</strong>...</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="payaza-status-icon payaza-success">✓</div>
            <h2>Payment Successful</h2>
            <p>Your transaction <strong>{transactionId}</strong> has been processed.</p>
            <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', margin: '16px 0', fontSize: '14px', textAlign: 'left' }}>
               <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                 <span style={{ color: '#64748b' }}>Amount Paid:</span>
                 <span style={{ fontWeight: '600' }}>{amount} {currency}</span>
               </div>
               <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                 <span style={{ color: '#64748b' }}>Settlement:</span>
                 <span style={{ fontWeight: '600', color: '#10b981' }}>Auto-Settling to NGN</span>
               </div>
            </div>
            <button className="payaza-close-btn" onClick={onClose}>Done</button>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="payaza-status-icon payaza-error">✕</div>
            <h2>Payment Failed</h2>
            <p>Something went wrong. Please try again or use a different payment method.</p>
            <button className="payaza-close-btn" onClick={onClose}>Try Again</button>
          </>
        )}
      </div>
    </div>
  );
};

export default PayazaModal;
