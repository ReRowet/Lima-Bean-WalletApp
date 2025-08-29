import React, { useState } from 'react';
import axios from 'axios';
import './FaucetDrip.css';

const FaucetDrip = () => {
    const [faucetData, setFaucetData] = useState('');
    const [status, setStatus] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        setFaucetData(e.target.value);
        if (status) setStatus(null);
    };

    const validateAddress = (address) => {
        const trimmedAddress = address.trim();
        if (!trimmedAddress.startsWith("BEANX:0x") || trimmedAddress.length !== 48) {
            return { valid: false, message: 'Invalid address! Must start with "BEANX:0x" and be 48 characters long.' };
        }
        return { valid: true };
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const validation = validateAddress(faucetData);
        if (!validation.valid) {
            setStatus({ type: 'error', message: validation.message });
            return;
        };

        setIsLoading(true);
        setStatus(null);

        try {
            const res = await axios.get(`https://gpn.beanchain.io/rn/faucet/drip/${faucetData.trim()}`);

            if (res.data?.status === 'success') {
                setStatus({ 
                    type: 'success', 
                    message: 'Faucet drip submitted successfully! You should receive test BEAN tokens shortly.' 
                });
                setFaucetData(''); 
            } else {
                setStatus({
                    type: 'error',
                    message: res.data?.message || 'Faucet request failed. Please try again.',
                });
            };
        } catch (err) {
            const message = err.response?.data?.message || 
                           err.message || 
                           'Unable to connect to faucet. Please check your connection and try again.';
            setStatus({ type: 'error', message });
        } finally {
            setIsLoading(false);
        };
    };

    return (
        <div className="faucet-drip-container">
            <div className="faucet-drip-card">
                <div className="faucet-header">
                    <h2 className="faucet-title">BEAN Faucet</h2>
                    <p className="faucet-subtitle">
                        Get test BEAN tokens for the GhostNet network
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="faucet-form">
                    <div className="input-group-faucet">
                        <label className="input-label-faucetData">Your Wallet Address</label>
                        <input
                            onChange={handleChange}
                            value={faucetData}
                            name="faucetData"
                            type="text"
                            className="faucetData"
                            placeholder='BEANX:0x...'
                            required
                            disabled={isLoading}
                        />
                        <div className="input-hint">
                            Must start with "BEANX:0x" and be 48 characters long
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        className="submit-button-faucet"
                        disabled={isLoading || !faucetData.trim()}
                    >
                        {isLoading ? (
                            <>
                                Processing
                                <span className="loading-dots">
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </span>
                            </>
                        ) : (
                            'Get Test BEAN'
                        )}
                    </button>
                </form>

                {status && (
                    <div className={`status-message status-${status.type}`}>
                        {status.message}
                    </div>
                )}

                <div className="faucet-info">
                    <h4>💡 Faucet Information</h4>
                    <ul>
                        <li>Receive test BEAN tokens for development</li>
                        <li>Works only on GhostNet testnet</li>
                        <li>Tokens have no real monetary value</li>
                        <li>Rate limited - use responsibly</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default FaucetDrip;