import React from 'react';
import './AboutWallet.css';

const AboutWallet = () => {
    return (
        <div className='AboutWallet-container'>
            <div className="AboutWallet-card">
                <div className="AboutWallet-title">
                    About LimaBean Wallet
                </div>
                <div className="AboutWallet-content">
                    <div className="AboutWallet-description">
                        LimaBean Wallet is the official web wallet for the BeanChain network — a lightweight, secure, and playful way to manage your BEAN and tokens.
                    </div>
                    
                    <div className="AboutWallet-features-title">
                        Designed for simplicity and speed, LimaBean lets you:
                    </div>
                    
                    <ul className="AboutWallet-features-list">
                        <li className="AboutWallet-feature-item">Send and receive BEAN</li>
                        <li className="AboutWallet-feature-item">Mint and manage tokens</li>
                        <li className="AboutWallet-feature-item">View pending and confirmed transactions</li>
                        <li className="AboutWallet-feature-item">Connect to the testnet or mainnet with ease</li>
                    </ul>
                    
                    <div className="AboutWallet-conclusion">
                        Built entirely on custom infrastructure, LimaBean Wallet is non-custodial, privacy-friendly, and tailored for builders and everyday users alike. No browser extensions. No extra steps. Just BEAN.
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AboutWallet;