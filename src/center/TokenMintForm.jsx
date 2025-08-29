import React, { useState, useEffect } from 'react';
import { useSecureWallet } from '../hooks/useSecureWallet.js';
import { signTransaction } from '../hooks/useSigning.js';
import { fetchWalletNonce, fetchPendingTxs, submitTransaction } from '../hooks/useApi.js';
import './TokenMintForm.css';

const TokenMintForm = () => {
    const { wallet, getPrivateKey } = useSecureWallet();
    const [mintData, setMintData] = useState({
        tokenName: '',
        symbol: '',
        supply: '',
    });
    const [capped, setCapped] = useState(false);
    const [openMint, setOpenMint] = useState(false);
    const [status, setStatus] = useState(null);
    const [nonce, setNonce] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleCapSupply = () => {
        setCapped(!capped);
    };

    const handleAllowPublic = () => {
        setOpenMint(!openMint)
    };

    const handleChange = (e) => {
        setMintData({ ...mintData, [e.target.name]: e.target.value });
        if (status) setStatus(null);
    };

    useEffect(() => {
        const syncNonce = async () => {
            if (wallet?.address) {
                try {
                    const [confirmed, pending] = await Promise.all([
                        fetchWalletNonce(wallet.address),
                        fetchPendingTxs(wallet.address),
                    ]);

                    const pendingCount = Array.isArray(pending) ? pending.length : 0;
                    const effectiveNonce = confirmed + pendingCount;

                    setNonce(effectiveNonce);
                } catch (err) {
                    setStatus({ type: 'error', message: '⚠️ Failed to sync nonce.' });
                };
            };
        };

        syncNonce();
    }, [wallet]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const token = mintData.tokenName.trim();
        const amount = Number(mintData.supply);
        const symbol = mintData.symbol.trim().toUpperCase();

        if (!token || !symbol || isNaN(amount) || amount < 1) {
            setStatus({ type: 'error', message: 'Please fill out all fields correctly.' });
            return;
        };

        if (symbol.length > 4) {
            setStatus({ type: 'error', message: 'Symbol must be 4 characters or less.' });
            return;
        };

        if (nonce === null) {
            setStatus({ type: 'error', message: 'Nonce not loaded. Please wait...' });
            return;
        };

        setIsLoading(true);
        setStatus(null);

        try {
            const from = wallet.address;
            const publicKeyHex = wallet.publicKey;
            const privateKey = await getPrivateKey();
            const tokenHash = Array.from({length: 64}, () => 
                Math.floor(Math.random() * 16).toString(16)
            ).join('');

            const meta = JSON.stringify({
                mode: 'create',
                token,
                tokenHash,
                supply: amount,
                symbol,
                capped,
                openMint
            });

            const gasFee = amount * 1;

            const txData = {
                from,
                to: 'MINTSYS',
                amount,
                gasFee: Math.round(gasFee),
                publicKeyHex,
                timeStamp: Date.now(),
                type: 'mint',
                meta
            };

            const { txHash, signedTx } = await signTransaction(txData, privateKey, nonce);
            const response = await submitTransaction(txHash, signedTx);
            
            setStatus({ 
                type: 'success', 
                message: `Token "${token}" (${symbol}) minted successfully! Transaction submitted.` 
            });

            setMintData({ tokenName: '', symbol: '', supply: '' });
            setCapped(false);
            setOpenMint(false);

        } catch (err) {
            console.error('MintTX Error:', err);
            setStatus({ 
                type: 'error', 
                message: err.message || 'Failed to mint token. Please try again.' 
            });
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="token-mint-container">
            <div className="token-mint-card">
                <div className="mint-header">
                    <h2 className="mint-title">Create New Token</h2>
                    <p className="mint-subtitle">
                        Mint your own custom token on the BeanChain network
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="mint-form">
                    <div className="input-group-mint">
                        <label className="input-label-mint">
                            Token Name <span className="required">*</span>
                        </label>
                        <input
                            onChange={handleChange}
                            value={mintData.tokenName}
                            name="tokenName"
                            type="text"
                            className="mint-input"
                            placeholder='Green Bean'
                            required
                            disabled={isLoading}
                        />
                        <div className="input-hint">
                            The full name of your token (e.g., "Green Bean")
                        </div>
                    </div>

                    <div className="input-group-mint">
                        <label className="input-label-mint">
                            Symbol <span className="required">*</span>
                        </label>
                        <input
                            onChange={handleChange}
                            value={mintData.symbol}
                            name="symbol"
                            type="text"
                            className="mint-input"
                            placeholder='GBE'
                            maxLength={4}
                            required
                            disabled={isLoading}
                        />
                        <div className="input-hint">
                            2-4 character symbol (e.g., "GBE")
                        </div>
                    </div>

                    <div className="input-group-mint">
                        <label className="input-label-mint">
                            Initial Supply <span className="required">*</span>
                        </label>
                        <input
                            onChange={handleChange}
                            value={mintData.supply}
                            name="supply"
                            type="number"
                            className="mint-input"
                            placeholder='1000000'
                            min="1"
                            step="1"
                            required
                            disabled={isLoading}
                        />
                        <div className="input-hint">
                            Total number of tokens to mint
                        </div>
                    </div>

                    <div className="toggle-group">
                        <div className="toggle-item" onClick={handleCapSupply}>
                            <div className="toggle-label">
                                <span className="toggle-title">Capped Supply</span>
                                <span className="toggle-description">
                                    Prevent additional minting after initial creation
                                </span>
                            </div>
                            <label className="toggle-switch">
                                <input 
                                    type="checkbox" 
                                    checked={capped} 
                                    onChange={handleCapSupply}
                                    disabled={isLoading}
                                />
                                <span className="toggle-slider"></span>
                            </label>
                        </div>

                        <div className="toggle-item" onClick={handleAllowPublic}>
                            <div className="toggle-label">
                                <span className="toggle-title">Public Minting</span>
                                <span className="toggle-description">
                                    Allow anyone to mint additional tokens
                                </span>
                            </div>
                            <label className="toggle-switch">
                                <input 
                                    type="checkbox" 
                                    checked={openMint} 
                                    onChange={handleAllowPublic}
                                    disabled={isLoading}
                                />
                                <span className="toggle-slider"></span>
                            </label>
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        className="submit-button-mint"
                        disabled={isLoading || !mintData.tokenName || !mintData.symbol || !mintData.supply}
                    >
                        {isLoading ? (
                            <>
                                Minting Token
                                <span className="loading-dots">
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </span>
                            </>
                        ) : (
                            'Mint Token'
                        )}
                    </button>
                </form>

                {status && (
                    <div className={`status-message status-${status.type}`}>
                        {status.message}
                    </div>
                )}

                {(mintData.tokenName || mintData.symbol) && (
                    <div className="token-preview">
                        <h4>Token Preview</h4>
                        <div className="preview-details">
                            <div className="preview-item">
                                <span className="preview-label">Name</span>
                                <span className="preview-value">
                                    {mintData.tokenName || 'N/A'}
                                </span>
                            </div>
                            <div className="preview-item">
                                <span className="preview-label">Symbol</span>
                                <span className="preview-value">
                                    {mintData.symbol ? mintData.symbol.toUpperCase() : 'N/A'}
                                </span>
                            </div>
                            <div className="preview-item">
                                <span className="preview-label">Supply</span>
                                <span className="preview-value">
                                    {mintData.supply ? parseInt(mintData.supply).toLocaleString() : '0'}
                                </span>
                            </div>
                            <div className="preview-item">
                                <span className="preview-label">Type</span>
                                <span className="preview-value">
                                    {capped ? 'Capped' : 'Uncapped'}
                                </span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TokenMintForm;