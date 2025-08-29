import React from 'react';
import './CenterLogin.css';

const CenterLogin = () => {
  return (
      <div className="CenterLogin-card-container">
        <div className="CenterLogin-header">
          <h2 className="CenterLogin-title">Wallet is Locked</h2>
        </div>
        <div className="wallet-access-message">
          <p>Please unlock your wallet to access</p>
        </div>
      </div>
  );
};

export default CenterLogin;