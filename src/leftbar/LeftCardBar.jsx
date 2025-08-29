import React, { useState, useEffect } from 'react';
import { fetchWalletBalance } from '../hooks/useApi.js';
import { useSecureWallet } from '../hooks/useSecureWallet.js';
import { GoCopy } from 'react-icons/go';
import './LeftCardBar.css';

const LeftCardBar = () => {
  const { wallet, hasWallet, loading, error } = useSecureWallet();
  const [balance, setBalance] = useState(null);
  const [balanceLoading, setBalanceLoading] = useState(false);
  const [balanceError, setBalanceError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const refreshBalance = async () => {
      if (!wallet?.address) return;

      setBalanceLoading(true);
      setBalanceError(null);

      try {
        const balanceData = await fetchWalletBalance(wallet.address);
        setBalance(balanceData);
      } catch (error) {
        console.error('Failed to refresh balance:', error);
        setBalanceError('Failed to fetch balance');
      } finally {
        setBalanceLoading(false);
      };
    };

    refreshBalance();

    const interval = setInterval(refreshBalance, 10000);

    return () => clearInterval(interval);
  }, [wallet?.address]); 

  const copyToClipboard = () => {
    navigator.clipboard.writeText(wallet.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="leftbar-container">
        <div className="profile-container">
          <div className="profile-title">PORTFOLIO OVERVIEW</div>
          <div className="loading">Loading wallet info...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="leftbar-container">
        <div className="profile-container">
          <div className="profile-title">PORTFOLIO OVERVIEW</div>
          <div className="error">Error: {error}</div>
        </div>
      </div>
    );
  }

  if (!wallet || !hasWallet) {
    return (
      <div className="leftbar-container">
        <div className="profile-container">
          <div className="profile-title">PORTFOLIO OVERVIEW</div>
          <div className="no-wallet">No wallet connected</div>
        </div>
      </div>
    );
  }

  return (
    <div className="leftbar-container">
      <div className="leftbar-boarder-bottom">
        <div className="profile-container">
          <div className="profile-title">
            PORTFOLIO OVERVIEW
          </div>
          <div className="profile-sub-title">
            Total Balance
          </div>
          <div className="profile-balance-card">
            <div className="profile-balance">
              {balanceLoading ? (
                <span className="loading">Loading balance...</span>
              ) : balanceError ? (
                <span className="error">Error</span>
              ) : balance !== null ? (
                <span>{balance} BEAN</span>
              ) : (
                <span className="no-balance">-</span>
              )}
            </div>
            <div className='address-key-display' onClick={copyToClipboard}>
              <div className='address-key-text'>
                {wallet.address && (
                  <div className="info-address">
                    {wallet.address.substring(0, 10)}...{wallet.address.substring(wallet.address.length - 4)}
                  </div>
                )}
              </div>
              <div className='copy-buttonn-profil'>
                <GoCopy className='copy-button-address' />
                <span className='copy-tooltip-address'>{copied ? 'Copied!' : 'Copy'}</span>
              </div>
            </div>
            {copied && <div className='copy-feedback-address'>Address key copied to clipboard!</div>}

          </div>

          {balanceError && (
            <div className="balance-error">
              ⚠️ {balanceError}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LeftCardBar;