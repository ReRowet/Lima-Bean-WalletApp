import React from 'react';
import './RightLogin.css';

const RightLogin = () => {
  return (
      <div className="RightLogin-card-container">
        <div className="RightLogin-header">
          <h2 className="RightLogin-title">Wallet is Locked</h2>
        </div>
        <div className="wallet-access-message">
            
          <p>Please unlock your wallet to access</p>
        </div>
      </div>
  );
};

export default RightLogin;