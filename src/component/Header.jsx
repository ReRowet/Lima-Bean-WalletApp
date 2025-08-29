import React from 'react';
import { LuBean } from 'react-icons/lu';
import { FaGlobe } from 'react-icons/fa';
import GhostBean from '../assets/GhostBean.png';
import WalletBean from '../assets/WalletBean.png';
import { useSecureWallet } from '../hooks/useSecureWallet.js';
import './Header.css';

const Header = () => {
    const { walletInfo, hasWallet, loading, error } = useSecureWallet();

    const formatAddress = (address) => {
        if (!address) return '';
        return `${address.substring(0, 10)}...${address.substring(address.length - 4)}`;
    };

    if (loading) {
        return (
            <header className="header" role="banner">
                <div className="icon">
                    <img src={GhostBean} className="ghost-bean" alt="LimaBean Wallet Logo" />
                    LimaBean Wallet
                </div>
                <div className="wallet-profile">
                    <div className="wallet-info" aria-live="polite">Loading...</div>
                    <img src={WalletBean} className="wallet-bean" alt="Wallet profile" />
                </div>
            </header>
        );
    };

    if (error) {
        return (
            <header className="header" role="banner">
                <div className="icon">
                    <img src={GhostBean} className="ghost-bean" alt="LimaBean Wallet Logo" />
                    LimaBean Wallet
                </div>
                <div className="wallet-profile">
                    <div className="wallet-info error" aria-live="polite">Error</div>
                    <img src={WalletBean} className="wallet-bean" alt="Wallet profile" />
                </div>
            </header>
        );
    };

    return (
        <header className="header" role="banner">
            <div className="icon">
                <img src={GhostBean} className="ghost-bean" alt="LimaBean Wallet Logo" />
                LimaBean Wallet
            </div>

            <nav className="nav-links" aria-label="Main navigation">
                <a href="https://ghostnet.example" className="link-item" target="_blank" rel="noopener noreferrer">
                    <FaGlobe className="globe-icon" aria-hidden="true" />
                    GhostScan
                </a>

                <a href="/faucet" className="link-item" target="_blank" rel="noopener noreferrer">
                    <LuBean className="bean-icon" aria-hidden="true" />
                    Faucet Drip
                </a>
            </nav>

            <div className="wallet-profile">
                <div className="wallet-info" aria-live="polite">
                    {hasWallet && walletInfo ? (
                        `${formatAddress(walletInfo.address)}`
                    ) : (
                        'Welcome to GhostNet'
                    )}
                </div>
                <img src={WalletBean} className="wallet-bean" alt="Wallet profile" />
            </div>
        </header>
    );
};

export default Header; 