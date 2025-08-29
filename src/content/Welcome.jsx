import React from 'react';
import GhostBean from '../assets/GhostBean.png';
import { useNavigate } from 'react-router-dom';
import './Welcome.css';

const Welcome = () => {
    const navigate = useNavigate();
    const handleCreateNewWallet = () => {
        console.log('Create New Wallet clicked');
        navigate('/create-wallet');
    };

    const handleImportExistingWallet = () => {
        console.log('Create New Wallet clicked'); 
        navigate('/import-wallet');
    };

    return (
        <div className="welcome-card-container">
            <div className="welcome-card">
                <img src={GhostBean} alt="GhostBean.png" className="ghost-bean-welcome" />
            </div>
            <div className="welcome-title">
                <h1 className="welcome-title">
                    LimaBean Wallet - GhostNet</h1>
            </div>
            <div className="welcome-sub-title">
                <h1 className="welcome-subtitle">
                    ⚠️ This app is in early development/testing. Use with caution - data may be reset or changed!</h1>
            </div>
            <div className="creat-new-wallet">
                <button className="create-new-wallet-button" onClick={handleCreateNewWallet}>
                    Create New Wallet
                </button>
            </div>
            <div className="import-existing-wallet" >
                <button className="import-existing-wallet-button" onClick={handleImportExistingWallet}>
                    Import Existing Wallet
                </button>
            </div>
        </div>
    );
};

export default Welcome;