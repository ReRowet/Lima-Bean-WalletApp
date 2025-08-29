import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BsFillKeyFill, BsArrowLeft } from 'react-icons/bs';
import { FaWallet, FaSignOutAlt } from 'react-icons/fa';
import { useSecureWallet } from '../hooks/useSecureWallet.js';
import './SettingsCard.css';

const SettingsCard = () => {
  const navigate = useNavigate();
  const { clearWallet } = useSecureWallet();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleChangePassword = () => {
    navigate('/dashboard/setting/change-password');
  };

  const handleBackup = () => {
    navigate('/dashboard/setting/backup-wallet');
  };

  const handleLogout = () => {
    if (showLogoutConfirm) {
      clearWallet();
      navigate('/loading');
      setShowLogoutConfirm(false);

    } else {
      setShowLogoutConfirm(true);
      setTimeout(() => setShowLogoutConfirm(false), 5000);
    };


  };

  const cancelLogout = () => {
    setShowLogoutConfirm(false);
  };

  return (
    <div className="settings-card-container">
      <div className="settings-header">
        <h2 className="settings-title">Settings</h2>
      </div>

      <div className="settings-options">
        <div className="settings-option" onClick={handleChangePassword}>
          <div className="option-icon">
            <BsFillKeyFill />
          </div>
          <div className="option-content">
            <h3>Change Password</h3>
            <p>Update your wallet password</p>
          </div>
          <div className="option-arrow">›</div>
        </div>

        <div className="settings-option" onClick={handleBackup}>
          <div className="option-icon">
            <FaWallet />
          </div>
          <div className="option-content">
            <h3>Backup Wallet</h3>
            <p>Save your recovery phrase</p>
          </div>
          <div className="option-arrow">›</div>
        </div>
      </div>

      <div className="logout-section">
        {showLogoutConfirm ? (
          <div className="logout-confirmation">
            <p>Are you sure you want to logout and clear wallet?</p>
            <div className="logout-buttons">
              <button className="confirm-button" onClick={handleLogout}>
                Yes, Logout
              </button>
              <button className="cancel-button" onClick={cancelLogout}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button className="logout-button" onClick={handleLogout}>
            <FaSignOutAlt className="logout-icon" />
            Logout & Clear Wallet
          </button>
        )}
      </div>

    </div>
  );
};

export default SettingsCard;